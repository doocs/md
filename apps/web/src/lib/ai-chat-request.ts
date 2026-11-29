/** max_tokens of 1 is rejected by some current models, including 302.AI gpt-5.4. */
export const MIN_CHAT_MAX_TOKENS = 16

export function clampChatMaxTokens(value: number): number {
  if (!Number.isFinite(value) || value < MIN_CHAT_MAX_TOKENS)
    return MIN_CHAT_MAX_TOKENS
  return Math.trunc(value)
}
