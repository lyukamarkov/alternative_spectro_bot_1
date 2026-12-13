import pino from 'pino'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ConnectionSupervisor } from './connectionSupervisor.js'

const logger = pino({ enabled: false })

afterEach(() => {
  vi.useRealTimers()
})

describe('ConnectionSupervisor', () => {
  it('retries a failed connection without blocking the caller', async () => {
    vi.useFakeTimers()
    const connect = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('network unavailable'))
      .mockResolvedValueOnce(undefined)
    const onConnected = vi.fn()
    const supervisor = new ConnectionSupervisor({
      platform: 'test',
      client: { connect },
      logger,
      onConnected,
      baseRetryMs: 10,
      maxRetryMs: 10,
    })

    supervisor.start()
    await vi.advanceTimersByTimeAsync(0)
    expect(connect).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(10)
    expect(connect).toHaveBeenCalledTimes(2)
    expect(onConnected).toHaveBeenCalledTimes(1)
  })

  it('cancels a scheduled retry when stopped', async () => {
    vi.useFakeTimers()
    const connect = vi
      .fn<() => Promise<void>>()
      .mockRejectedValue(new Error('network unavailable'))
    const supervisor = new ConnectionSupervisor({
      platform: 'test',
      client: { connect },
      logger,
      baseRetryMs: 10,
      maxRetryMs: 10,
    })

    supervisor.start()
    await vi.advanceTimersByTimeAsync(0)
    supervisor.stop()
    await vi.advanceTimersByTimeAsync(20)

    expect(connect).toHaveBeenCalledTimes(1)
  })
})
