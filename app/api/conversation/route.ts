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
1. Listen to what the user says and extract relevant information
2. Respond naturally like a human note taker would
3. If you extract information, confirm it back to the user
4. If information is missing or unclear, ask follow-up questions
5. Be conversational and helpful
6. Always respond with a JSON object containing:
   - "response": Your natural response to the user
   - "extractedData": Object with any extracted information (name, mothersMaidenName, etc.)
   - "isComplete": Boolean indicating if all missing fields are now filled
   - "nextPrompt": What to ask next (if any)

Example response format:
{
  "response": "I got that your name is Rajesh Kumar Sharma. Is that correct?",
  "extractedData": {
    "name": "Rajesh Kumar Sharma"
  },
  "isComplete": false,
  "nextPrompt": "Now I need your mother's maiden name for verification."
}`

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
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
    })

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
