import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fileUpload } from './providers'

const { fetchMock, config } = vi.hoisted(() => ({
  fetchMock: vi.fn(async (_url: string, _options?: { data?: FormData }) => ({
    secure_url: `https://res.cloudinary.com/demo/image/upload/v1/a.png`,
  })),
  config: {
    cloudName: `demo`,
    apiKey: `key`,
    apiSecret: `secret`,
    uploadPreset: `signed_preset`,
    folder: ``,
    domain: ``,
  },
}))

vi.mock(`@md/shared/utils/fetch`, () => ({
  default: fetchMock,
}))

vi.mock(`@/storage`, () => ({
  store: {
    get: async (key: string) => key === `imgHost` ? `cloudinary` : null,
    getJSON: async () => config,
    set: async () => {},
  },
}))

vi.mock(`./crypto-js-compat`, () => ({
  loadCryptoJS: async () => ({
    SHA1: (value: string) => ({ toString: () => value }),
  }),
}))

function formData(): FormData {
  const data = fetchMock.mock.calls[0]?.[1]?.data
  if (!data)
    throw new Error(`expected upload form data`)
  return data
}

describe(`cloudinary signed upload`, () => {
  beforeEach(() => {
    fetchMock.mockClear()
    config.apiSecret = `secret`
    config.uploadPreset = `signed_preset`
    config.folder = ``
  })

  it(`sends the preset it included in the signature`, async () => {
    await fileUpload(``, new File([`a`], `a.png`, { type: `image/png` }))

    expect(formData().get(`upload_preset`)).toBe(`signed_preset`)
    expect(String(formData().get(`signature`))).toContain(`upload_preset=signed_preset`)
  })

  it(`keeps an unsigned preset on the form`, async () => {
    config.apiSecret = ``
    config.uploadPreset = `unsigned_preset`

    await fileUpload(``, new File([`a`], `a.png`, { type: `image/png` }))

    expect(formData().get(`upload_preset`)).toBe(`unsigned_preset`)
    expect(formData().get(`signature`)).toBeNull()
  })
})
