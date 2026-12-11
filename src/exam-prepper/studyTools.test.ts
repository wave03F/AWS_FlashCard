import { describe, expect, it } from 'vitest'
import { CLUES, cluesInText, highlightSegments } from './keywords'
import { readStudyList, recordAnswer, studyListKey, writeStudyList } from './studyStore'
import { PRACTICE_KEY, addPractice, practiceStats, readPractice } from './practiceStore'
import { reportIssueUrl } from './report'

describe('report a problem link', () => {
  it('pre-fills a GitHub issue with the question id, answer and page', () => {
    const url = new URL(
      reportIssueUrl(
        { id: 'clf-042', question: 'Which service stores objects?\nSecond line', choices: ['S3', 'EC2', 'RDS'], correct: [0, 2] },
        'CLF-C02',
        'https://example.com/clf/exam-prepper?view=study',
      ),
    )
    expect(url.origin + url.pathname).toBe('https://github.com/wave03F/AWS_FlashCard/issues/new')
    expect(url.searchParams.get('title')).toBe('[Exam Prepper] clf-042: ')
    const body = url.searchParams.get('body') ?? ''
    expect(body).toContain('clf-042 (CLF-C02)')
    expect(body).toContain('**Current answer:** A, C')
    expect(body).toContain('Which service stores objects?')
    expect(body).not.toContain('Second line')
    expect(body).toContain('https://example.com/clf/exam-prepper?view=study')
  })
})

describe('daily practice', () => {
  it('counts a streak that ends today or yesterday', () => {
    const days = { '2026-03-01': 4, '2026-03-02': 12, '2026-03-03': 1 }
    expect(practiceStats(days, '2026-03-03')).toEqual({ today: 1, goal: 10, goalMet: false, streak: 3 })
    // Nothing yet today: yesterday's streak is still alive.
    expect(practiceStats(days, '2026-03-04').streak).toBe(3)
    // A missed day breaks it.
    expect(practiceStats(days, '2026-03-05').streak).toBe(0)
    expect(practiceStats({ '2026-03-02': 12 }, '2026-03-02').goalMet).toBe(true)
  })

  it('handles month boundaries and adds answers', () => {
    let days = addPractice({}, '2026-02-28')
    days = addPractice(days, '2026-03-01')
    days = addPractice(days, '2026-03-01')
    expect(days).toEqual({ '2026-02-28': 1, '2026-03-01': 2 })
    expect(practiceStats(days, '2026-03-01').streak).toBe(2)
  })

  it('ignores malformed storage', () => {
    const storage = memoryStorage({ [PRACTICE_KEY]: '{"2026-01-01":3,"bad":5,"2026-01-02":-1,"2026-01-03":"x"}' })
    expect(readPractice(storage)).toEqual({ '2026-01-01': 3 })
    expect(readPractice(memoryStorage({ [PRACTICE_KEY]: '[1,2]' }))).toEqual({})
  })
})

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
