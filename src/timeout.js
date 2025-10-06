/**
 * Timeout middleware for Hoa.
 *
 * Rejects the request with a 504 Gateway Timeout if downstream middleware does not
 * finish within the specified duration.
 *
 * @param {number} duration - Timeout duration in milliseconds.
 * @returns {(ctx: import('hoa').HoaContext, next: () => Promise<void>) => Promise<void>} Hoa middleware.
 */
export function timeout (duration) {
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new TypeError('timeout(duration) requires a positive number')
  }

  return async function hoaTimeout (ctx, next) {
    let timer

    const timeoutPromise = new Promise((resolve, reject) => {
      timer = setTimeout(() => {
        try {
          ctx.throw(504, 'Gateway Timeout')
        } catch (err) {
          reject(err)
        }
      }, duration)
    })

    try {
      await Promise.race([next(), timeoutPromise])
    } finally {
      clearTimeout(timer)
    }
  }
}

export default timeout
