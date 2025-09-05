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

    const formData = await request.formData()
    const audioFile = formData.get("audio") as File

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 })
    }

    const whisperFormData = new FormData()
    whisperFormData.append("file", audioFile)
    whisperFormData.append("model", "whisper-1")
    whisperFormData.append("response_format", "json")
    whisperFormData.append("language", "en")

    // Add retry logic for API calls
    let response
    let retryCount = 0
    const maxRetries = 3
    
    while (retryCount < maxRetries) {
      try {
        response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
          body: whisperFormData,
          // Increase timeout to 30 seconds
          signal: AbortSignal.timeout(30000),
        })
        break // Success, exit retry loop
      } catch (error) {
        retryCount++
        console.error(`[v0] Whisper API attempt ${retryCount} failed:`, error)
        
        if (retryCount >= maxRetries) {
          throw error // Re-throw if all retries exhausted
        }
        
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * retryCount))
      }
    }

    if (!response.ok) {
      const error = await response.text()
      console.error("[v0] Whisper API error:", error)
      return NextResponse.json({ error: "Transcription failed" }, { status: 500 })
    }

    const result = await response.json()
    return NextResponse.json({ text: result.text })
  } catch (error) {
    console.error("[v0] Whisper transcription error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
