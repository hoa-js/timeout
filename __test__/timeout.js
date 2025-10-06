import Hoa from 'hoa'
import { timeout } from '../src/timeout.js'

function createApp (duration) {
  const app = new Hoa()
  app.use(timeout(duration))

  app.use(async (ctx, next) => {
    const pathname = ctx.req.pathname

    if (pathname === '/slow') {
      // Simulate slow downstream processing exceeding the timeout
      await new Promise((resolve) => setTimeout(resolve, 100))
      ctx.res.body = 'late'
      return
    }

    if (pathname === '/fast') {
      // Simulate fast processing completing within timeout
      await new Promise((resolve) => setTimeout(resolve, 10))
      ctx.res.body = 'fast'
      return
    }

    if (pathname === '/error') {
      // Downstream throws before timeout
      ctx.throw(400, 'Bad Request')
      return
    }

    await next()
  })

  return app
}

describe('Timeout Middleware for Hoa', () => {
  it('should respond with 504 Gateway Timeout when downstream exceeds duration', async () => {
    const app = createApp(50)
    const res = await app.fetch(new Request('http://localhost/slow'))
    expect(res.status).toBe(504)
    const ct = res.headers.get('content-type') || ''
    expect(ct.toLowerCase()).toContain('text/plain')
    expect(await res.text()).toBe('Gateway Timeout')
  })

  it('should timeout with minimal positive duration', async () => {
    const app = createApp(1)
    const res = await app.fetch(new Request('http://localhost/slow'))
    expect(res.status).toBe(504)
    const ct = res.headers.get('content-type') || ''
    expect(ct.toLowerCase()).toContain('text/plain')
    expect(await res.text()).toBe('Gateway Timeout')
  })

  it('should pass through when downstream completes within duration', async () => {
    const app = createApp(50)
    const res = await app.fetch(new Request('http://localhost/fast'))
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('fast')
  })

  it('should propagate downstream error thrown before timeout', async () => {
    const app = createApp(50)
    const res = await app.fetch(new Request('http://localhost/error'))
    expect(res.status).toBe(400)
    expect(await res.text()).toBe('Bad Request')
  })

  it('should reject invalid duration values', () => {
    expect(() => timeout(-1)).toThrow(TypeError)
    expect(() => timeout(Number.NaN)).toThrow(TypeError)
  })
})
