import { createGoogleGenerativeAI } from '@ai-sdk/google'

// Direct Gemini API — no AI Gateway. Requires GEMINI_API_KEY in the environment.
const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY ?? '',
})

export const MATCH_MODEL = google('gemini-3.5-flash-lite')
