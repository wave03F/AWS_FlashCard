import { describe, expect, it } from 'vitest'
import { CLUES, cluesInText, highlightSegments } from './keywords'
import { readStudyList, recordAnswer, studyListKey, writeStudyList } from './studyStore'

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  }
}

describe('keyword highlighting', () => {
  it('marks general clues and keeps the text intact', () => {
    const text = 'Which solution meets these requirements with the LEAST operational overhead? (Choose two.)'
    const segments = highlightSegments(text)
    expect(segments.map((s) => s.text).join('')).toBe(text)
    expect(segments.filter((s) => s.clue !== undefined).map((s) => s.text)).toEqual([
      'LEAST operational overhead',
      'Choose two',
    ])
  })

  it('lets question keywords win over overlapping clues', () => {
    const text = 'The server must stay active at all times for the next 12 months.'
    const segments = highlightSegments(text, ['stay active at all times'])
    const keyword = segments.find((s) => s.keyword)
    expect(keyword?.text).toBe('stay active at all times')
    expect(keyword?.clue?.id).toBe('steady')
    expect(segments.filter((s) => s.clue?.id === 'steady').map((s) => s.text)).toEqual([
      'stay active at all times',
      '12 months',
    ])
    expect(segments.map((s) => s.text).join('')).toBe(text)
  })

  it('only treats NOT and EXCEPT as clues in capitals', () => {
    expect(cluesInText('Which is NOT a benefit?').map((c) => c.id)).toEqual(['negative'])
    expect(cluesInText('It is not a problem.')).toEqual([])
  })

  it('has a unique id and both languages for every clue', () => {
    expect(new Set(CLUES.map((c) => c.id)).size).toBe(CLUES.length)
    for (const c of CLUES) {
      expect(c.en.length, c.id).toBeGreaterThan(10)
      expect(/[\u0E00-\u0E7F]/.test(c.th), c.id).toBe(true)
    }
  })
})

describe('study lists', () => {
  it('reads defensively and de-duplicates', () => {
    const storage = memoryStorage({ [studyListKey('clf', 'wrong')]: '["a","a",3,"b"]' })
    expect(readStudyList(storage, 'clf', 'wrong')).toEqual(['a', 'b'])
    expect(readStudyList(memoryStorage({ [studyListKey('clf', 'wrong')]: '{bad' }), 'clf', 'wrong')).toEqual([])
    expect(readStudyList(storage, 'aif', 'wrong')).toEqual([])
  })

  it('adds wrong answers and removes them once answered right', () => {
    const storage = memoryStorage()
    recordAnswer(storage, 'aif', 'aif-001', false)
    recordAnswer(storage, 'aif', 'aif-002', false)
    recordAnswer(storage, 'aif', 'aif-001', false)
    expect(readStudyList(storage, 'aif', 'wrong')).toEqual(['aif-001', 'aif-002'])
    recordAnswer(storage, 'aif', 'aif-001', true)
    expect(readStudyList(storage, 'aif', 'wrong')).toEqual(['aif-002'])
  })

  it('writes bookmark lists per course', () => {
    const storage = memoryStorage()
    writeStudyList(storage, 'clf', 'bookmarks', ['clf-010', 'clf-010'])
    expect(readStudyList(storage, 'clf', 'bookmarks')).toEqual(['clf-010'])
    expect(readStudyList(storage, 'aif', 'bookmarks')).toEqual([])
  })
})
