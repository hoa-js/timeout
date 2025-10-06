import type { HoaContext } from 'hoa'

export type TimeoutMiddleware = (ctx: HoaContext, next: () => Promise<void>) => Promise<void>

export function timeout(duration: number): TimeoutMiddleware

export default timeout
