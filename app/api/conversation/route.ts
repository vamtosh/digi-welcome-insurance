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

    const { transcript, currentProfile, missingFields } = await request.json()

    // Create a system prompt that acts like a human note taker
    const systemPrompt = `You are a helpful human note taker helping a user fill out a form. You need to extract specific information from their speech and respond naturally.

Current profile information:
- Name: ${currentProfile.name || "Not provided"}
- Date of Birth: ${currentProfile.dob || "Not provided"}
- Mother's Maiden Name: ${currentProfile.mothersMaidenName || "Not provided"}
- PAN: ${currentProfile.pan || "Not provided"}

Missing fields that need to be filled: ${missingFields.join(", ")}

Instructions:
1. Listen to what the user says and extract ALL relevant information in one go
2. The user might provide multiple pieces of information in a single statement
3. Extract everything you can identify from their speech
4. Respond naturally like a human note taker would
5. If you extract information, confirm it back to the user
6. If information is missing or unclear, ask follow-up questions
7. Be conversational and helpful
8. IMPORTANT: After all fields are filled, wait for user confirmation before proceeding
9. Look for confirmation phrases like "ok let us move forward", "details are correct", "proceed", "continue", "that's right", "correct", "yes", "okay"
10. Always respond with a JSON object containing:
   - "response": Your natural response to the user
   - "extractedData": Object with ALL extracted information (name, mothersMaidenName, etc.)
   - "isComplete": Boolean indicating if all missing fields are now filled
   - "userConfirmed": Boolean indicating if user has confirmed the details are correct
   - "nextPrompt": What to ask next (if any)

Example scenarios:
User: "Alright, my full name is Rajesh Kumar and my mother's maiden name is Devika. Fill accordingly"
Response: {
  "response": "Perfect! I've got your full name as Rajesh Kumar and your mother's maiden name as Devika. Let me fill that in for you. Please review the details and let me know if everything looks correct.",
  "extractedData": {
    "name": "Rajesh Kumar",
    "mothersMaidenName": "Devika"
  },
  "isComplete": true,
  "userConfirmed": false,
  "nextPrompt": "Please confirm if the details are correct by saying 'ok let us move forward' or 'details are correct'."
}

User: "ok let us move forward, the details are correct"
Response: {
  "response": "Excellent! All details confirmed. Let's proceed to the background checks.",
  "extractedData": {},
  "isComplete": true,
  "userConfirmed": true,
  "nextPrompt": null
}

User: "My name is John Doe"
Response: {
  "response": "I got your name as John Doe. I still need your mother's maiden name for verification.",
  "extractedData": {
    "name": "John Doe"
  },
  "isComplete": false,
  "userConfirmed": false,
  "nextPrompt": "What was your mother's maiden name?"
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
