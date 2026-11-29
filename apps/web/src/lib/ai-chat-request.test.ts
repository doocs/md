import { describe, expect, it } from 'vitest'
import { clampChatMaxTokens, MIN_CHAT_MAX_TOKENS } from './ai-chat-request'

describe(`clampChatMaxTokens`, () => {
  it(`raises a value some current models reject`, () => {
    expect(clampChatMaxTokens(1)).toBe(MIN_CHAT_MAX_TOKENS)
    expect(clampChatMaxTokens(Number.NaN)).toBe(MIN_CHAT_MAX_TOKENS)
  })

  it(`keeps a normal completion budget`, () => {
    expect(clampChatMaxTokens(1024)).toBe(1024)
  })
})
