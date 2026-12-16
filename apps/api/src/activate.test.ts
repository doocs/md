import type { AfdianOrder } from './afdian'
import type { Env, UserRow } from './types'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { issueToken } from './auth'
import app from './index'

const user: UserRow = {
  id: `u1`,
  github_id: 1,
  login: `octocat`,
  name: null,
  avatar: null,
  created_at: 1,
  plan: `free`,
  plan_expires_at: null,
}

function order(remark: string): AfdianOrder {
  return {
    out_trade_no: `order-1`,
    user_id: `afdian-user`,
    plan_id: `plan-pro`,
    month: 1,
    total_amount: `10.00`,
    show_amount: `10.00`,
    status: 2,
    remark,
    product_type: 0,
  }
}

function stubDb() {
  return {
    prepare(sql: string) {
      const stmt = {
        bind: () => stmt,
        first: async () => {
          if (sql.includes(`afdian_orders`))
            return null
          if (sql.includes(`FROM users`))
            return user
          return null
        },
        all: async () => ({ results: [] }),
        run: async () => ({ meta: { changes: 1 } }),
      }
      return stmt
    },
    batch: async () => [],
  } as unknown as D1Database
}

function stubOrderFetch(remark: string) {
  vi.stubGlobal(`fetch`, vi.fn(async () => ({
    json: async () => ({
      ec: 200,
      em: ``,
      data: { list: [order(remark)] },
    }),
  })))
}

describe(`activateHandler`, () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  async function activate(remark: string) {
    stubOrderFetch(remark)
    const env = {
      JWT_SECRET: `test-secret`,
      AFDIAN_USER_ID: `afdian-user`,
      AFDIAN_API_TOKEN: `token`,
      DB: stubDb(),
    } as Env
    const token = await issueToken(env, { sub: user.id, login: user.login })
    return app.request(`https://api.example/sync/activate`, {
      method: `POST`,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': `application/json`,
      },
      body: JSON.stringify({ orderNo: `order-1` }),
    }, env)
  }

  it(`rejects a paid order whose remark does not name the caller`, async () => {
    const response = await activate(``)
    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toEqual({ error: `remark_mismatch` })
  })

  it(`rejects a remark that names someone else`, async () => {
    const response = await activate(`other-user`)
    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toEqual({ error: `remark_mismatch` })
  })

  it(`activates when the remark matches the caller`, async () => {
    const response = await activate(`github:OctoCat`)
    expect(response.status).toBe(200)
    const body = await response.json() as { plan: string, planExpiresAt: number }
    expect(body.plan).toBe(`pro`)
    expect(body.planExpiresAt).toBeGreaterThan(Date.now())
  })
})
