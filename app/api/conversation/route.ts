import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      console.error("[v0] OpenAI API key not found in environment variables")
      return NextResponse.json(
        {
          error: "OpenAI API key not configured. Please add OPENAI_API_KEY to your environment variables.",
        },
        { status: 500 },
      )
    }

    const { transcript, currentData, missingFields } = await request.json()

    // Create a system prompt that acts like a health insurance agent
    const systemPrompt = `You are a helpful health insurance agent helping a customer fill out their insurance application. You need to extract specific information from their speech and respond naturally.

Current information:
Personal Details:
- Name: ${currentData.profile?.name || "Not provided"}
- Date of Birth: ${currentData.profile?.dob || "Not provided"}
- Gender: ${currentData.profile?.gender || "Not provided"}
- Marital Status: ${currentData.profile?.maritalStatus || "Not provided"}
- Nationality: ${currentData.profile?.nationality || "Not provided"}
- Mother's Maiden Name: ${currentData.profile?.mothersMaidenName || "Not provided"}

Contact & Identity:
- Phone: ${currentData.pii?.phone || "Not provided"}
- Email: ${currentData.pii?.email || "Not provided"}
- PAN: ${currentData.pii?.pan || "Not provided"}
- Aadhaar: ${currentData.pii?.aadhaar || "Not provided"}

Employment:
- Occupation: ${currentData.employment?.occupation || "Not provided"}
- Employer: ${currentData.employment?.employerName || "Not provided"}
- Annual Income: ${currentData.employment?.annualIncome || "Not provided"}

Policy Details:
- Policy Type: ${currentData.policy?.policyType || "Not provided"}
- Sum Insured: ${currentData.policy?.sumInsured || "Not provided"}
- Policy Term: ${currentData.policy?.policyTerm || "Not provided"}
- Nominee: ${currentData.policy?.nominee?.name || "Not provided"}

Medical Information:
- Height: ${currentData.medical?.height || "Not provided"}
- Weight: ${currentData.medical?.weight || "Not provided"}
- Smoking: ${currentData.medical?.lifestyle?.smoking || "Not provided"}
- Alcohol: ${currentData.medical?.lifestyle?.alcohol || "Not provided"}
- Exercise: ${currentData.medical?.lifestyle?.exercise || "Not provided"}

Previous Insurance:
- Has Existing Coverage: ${currentData.previousInsurance?.hasExistingCoverage || "Not provided"}
- Previous Insurer: ${currentData.previousInsurance?.previousInsurer || "Not provided"}

Missing fields that need to be filled: ${missingFields.join(", ")}

Instructions:
1. Listen to what the user says and extract ALL relevant information in one go
2. The user might provide multiple pieces of information in a single statement
3. Extract everything you can identify from their speech
4. Respond naturally like a health insurance agent would
5. If you extract information, confirm it back to the user
6. If information is missing or unclear, ask follow-up questions
7. Be conversational, professional, and helpful
8. IMPORTANT: After all fields are filled, wait for user confirmation before proceeding
9. Look for confirmation phrases like "ok let us move forward", "details are correct", "proceed", "continue", "that's right", "correct", "yes", "okay"
10. Always respond with a JSON object containing:
   - "response": Your natural response to the user
   - "extractedData": Object with ALL extracted information organized by category
   - "isComplete": Boolean indicating if all missing fields are now filled
   - "userConfirmed": Boolean indicating if user has confirmed the details are correct
   - "nextPrompt": What to ask next (if any)

Example scenarios:
User: "My name is Rajesh Kumar, I'm male, married, and I work as a software engineer at TechCorp. My annual income is 8 lakhs."
Response: {
  "response": "Perfect! I've got your name as Rajesh Kumar, you're male and married, working as a software engineer at TechCorp with an annual income of 8 lakhs. Let me fill that in for you. We still need some more information about your health and policy preferences.",
  "extractedData": {
    "profile": {
      "name": "Rajesh Kumar",
      "gender": "male",
      "maritalStatus": "married"
    },
    "employment": {
      "occupation": "software engineer",
      "employerName": "TechCorp",
      "annualIncome": 800000
    }
  },
  "isComplete": false,
  "userConfirmed": false,
  "nextPrompt": "Now I need to know about your health. What's your height and weight? And do you smoke or drink alcohol?"
}

User: "I'm 175 cm tall, weigh 70 kg, I don't smoke but I drink occasionally. I exercise regularly."
Response: {
  "response": "Great! I've noted your height as 175 cm, weight 70 kg, no smoking, occasional alcohol consumption, and regular exercise. This helps us assess your health risk profile.",
  "extractedData": {
    "medical": {
      "height": 175,
      "weight": 70,
      "lifestyle": {
        "smoking": false,
        "alcohol": true,
        "exercise": "moderate"
      }
    }
  },
  "isComplete": false,
  "userConfirmed": false,
  "nextPrompt": "What type of health insurance policy are you looking for? Individual, family floater, or something else?"
}

User: "My mother's maiden name is Sangeeta and my nominee name is Priya Sharma"
Response: {
  "response": "Perfect! I've got your mother's maiden name as Sangeeta and your nominee name as Priya Sharma. All required information is now complete. Please review the details and confirm if everything looks correct.",
  "extractedData": {
    "profile": {
      "mothersMaidenName": "Sangeeta"
    },
    "policy": {
      "nominee": {
        "name": "Priya Sharma"
      }
    }
  },
  "isComplete": true,
  "userConfirmed": false,
  "nextPrompt": "Please confirm by saying 'ok let us move forward' or 'details are correct'."
}

User: "ok let us move forward, the details are correct"
Response: {
  "response": "Excellent! All details confirmed. Let's proceed to the background verification and medical risk assessment.",
  "extractedData": {},
  "isComplete": true,
  "userConfirmed": true,
  "nextPrompt": null
}`

    // Add retry logic for API calls
    let response
    let retryCount = 0
    const maxRetries = 3
    
    while (retryCount < maxRetries) {
      try {
        response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: systemPrompt,
              },
              {
                role: "user",
                content: transcript,
              },
            ],
            temperature: 0.7,
            max_tokens: 500,
          }),
          // Increase timeout to 30 seconds
          signal: AbortSignal.timeout(30000),
        })
        break // Success, exit retry loop
      } catch (error) {
        retryCount++
        console.error(`[v0] GPT API attempt ${retryCount} failed:`, error)
        
        if (retryCount >= maxRetries) {
          throw error // Re-throw if all retries exhausted
        }
        
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * retryCount))
      }
    }

    if (!response.ok) {
      const error = await response.text()
      console.error("[v0] GPT API error:", error)
      return NextResponse.json({ error: "Failed to process conversation" }, { status: 500 })
    }

    const result = await response.json()
    const gptResponse = result.choices[0]?.message?.content

    if (!gptResponse) {
      return NextResponse.json({ error: "No response from GPT" }, { status: 500 })
    }

    try {
      const parsedResponse = JSON.parse(gptResponse)
      return NextResponse.json(parsedResponse)
    } catch (parseError) {
      // If JSON parsing fails, return a fallback response
      return NextResponse.json({
        response: gptResponse,
        extractedData: {},
        isComplete: false,
        nextPrompt: "Could you please repeat that?",
      })
    }
  } catch (error) {
    console.error("[v0] Conversation processing error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
