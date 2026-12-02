import { describe, expect, it } from 'vitest'
import { chunkDocumentIds, D1_IN_ID_CHUNK, UPSERT_DOCUMENT_SQL, UPSERT_SETTING_SQL } from './db'

describe(`sync upsert`, () => {
  it(`lets a newer document win and ignores an older or equal clock`, () => {
    expect(UPSERT_DOCUMENT_SQL).toContain(`ON CONFLICT(user_id, id) DO UPDATE SET`)
    expect(UPSERT_DOCUMENT_SQL).toContain(`WHERE documents.update_datetime < excluded.update_datetime`)
  })

  it(`lets a newer setting win and ignores an older or equal clock`, () => {
    expect(UPSERT_SETTING_SQL).toContain(`ON CONFLICT(user_id, key) DO UPDATE SET`)
    expect(UPSERT_SETTING_SQL).toContain(`WHERE settings.updated_at < excluded.updated_at`)
  })
})

describe(`chunkDocumentIds`, () => {
  it(`keeps each IN chunk within D1's bound-parameter budget`, () => {
    const ids = Array.from({ length: 250 }, (_, i) => `id-${i}`)
    const chunks = chunkDocumentIds(ids)
    expect(D1_IN_ID_CHUNK).toBe(99)
    expect(chunks.every(chunk => chunk.length <= D1_IN_ID_CHUNK)).toBe(true)
    expect(chunks[0]?.length).toBe(99)
    expect(chunks.flat()).toHaveLength(250)
  })

  it(`dedupes ids before chunking`, () => {
    expect(chunkDocumentIds([`a`, `a`, `b`])).toEqual([[`a`, `b`]])
  })
})
