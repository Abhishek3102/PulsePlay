import { NextResponse } from 'next/server'
import { generateText } from 'ai'
import { MATCH_MODEL } from '@/lib/ai'
import { retrieveRules } from '@/lib/rulebook'

export const maxDuration = 30

export async function POST(req: Request) {
  const body = (await req.json()) as { question?: string }
  const question = (body.question ?? '').trim().slice(0, 500)
  if (!question) {
    return NextResponse.json({ error: 'A question is required' }, { status: 400 })
  }

  const rules = retrieveRules(question)
  if (rules.length === 0) {
    return NextResponse.json({
      answer:
        'I could not find a matching rule in the cricket rulebook knowledge base. Try asking about no-balls, LBW, wides, DRS, run outs, boundaries, free hits, or powerplay field restrictions.',
      citations: [],
    })
  }

  const ruleContext = rules
    .map((r) => `[${r.law}]\n${r.text}`)
    .join('\n\n')

  try {
    const { text } = await generateText({
      model: MATCH_MODEL,
      system: `You are RuleCheck, an AI that explains controversial cricket decisions. Use ONLY the retrieved rule excerpts below. Explain the decision in simple language, present both sides of the debate where relevant, and cite the law names you used. Never claim to independently verify an on-field call — you interpret rules, not video evidence. Max 150 words.`,
      prompt: `Fan question: ${question}\n\nRetrieved rules:\n${ruleContext}`,
    })

    return NextResponse.json({
      answer: text,
      citations: rules.map((r) => r.law),
    })
  } catch {
    // AI Gateway unavailable (e.g. team billing not verified) — fall back to the raw retrieved rules.
    return NextResponse.json({
      answer: `AI generation is unavailable right now, but here are the rulebook passages retrieved for your question:\n\n${rules
        .map((r) => `${r.law}: ${r.text}`)
        .join('\n\n')}`,
      citations: rules.map((r) => r.law),
    })
  }
}
