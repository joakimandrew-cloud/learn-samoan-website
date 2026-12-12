import { describe, expect, it } from 'vitest'
import {
  HOME_COLOUR_STORAGE_KEY, HOME_COLOURS, readHomeColour, saveHomeColour,
} from '../src/premium/lib/home-colours.js'

describe('Sāmoan homepage colours', () => {
  it('uses the book blue for a first visit or an unknown saved colour', () => {
    expect(readHomeColour({ getItem: () => null })).toBe('navy')
    expect(readHomeColour({ getItem: () => 'unknown' })).toBe('navy')
  })

  it('persists each labelled choice independently of chapter progress', () => {
    const data = new Map([['ls-progress-v2', 'progress']])
    const storage = { getItem: key => data.get(key), setItem: (key, val) => data.set(key, val) }
    expect(HOME_COLOURS.map(item => item.id)).toEqual(['navy', 'black', 'blue', 'white'])
    for (const { id, label } of HOME_COLOURS) {
      expect(label).toBeTruthy()
      expect(saveHomeColour(id, storage)).toBe(true)
      expect(readHomeColour(storage)).toBe(id)
    }
    expect(saveHomeColour('unknown', storage)).toBe(false)
    expect([...data]).toEqual([['ls-progress-v2', 'progress'], [HOME_COLOUR_STORAGE_KEY, 'white']])
  })

  it('keeps the homepage usable when browser storage is unavailable', () => {
    const denied = () => { throw new Error('Blocked') }
    expect(readHomeColour({ getItem: denied })).toBe('navy')
    expect(saveHomeColour('blue', { setItem: denied })).toBe(false)
  })
})
