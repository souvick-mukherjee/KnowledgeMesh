export function presentAnswer(answer: string): string {
  const withoutReasoning = answer.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()
  const visible = (withoutReasoning.length > 0 ? withoutReasoning : answer)
    .replace(/<\/?think>/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return visible
}
