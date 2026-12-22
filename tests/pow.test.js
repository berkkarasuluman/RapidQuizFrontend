import { describe, expect, it } from 'vitest'
import { sha256HexSync, solvePowChallenge } from '../src/utils/pow.js'

describe('PoW SHA-256 solver', () => {
  it('matches known SHA-256 test vector', () => {
    expect(sha256HexSync('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
    expect(sha256HexSync('')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    )
  })

  it('solves a difficulty-3 Proof-of-Work challenge', async () => {
    const token = 'sample-challenge-token'
    const result = await solvePowChallenge(token, 3)

    expect(typeof result.powNonce).toBe('string')
    expect(result.attempts).toBeGreaterThanOrEqual(1)
    expect(sha256HexSync(`${token}:${result.powNonce}`).startsWith('000')).toBe(true)
  })
})
