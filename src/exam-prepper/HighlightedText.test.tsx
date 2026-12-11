import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HighlightedText } from './HighlightedText'

const TEXT = 'The server must stay active for the next 12 months. Which option is the MOST cost-effective?'

describe('HighlightedText', () => {
  it('marks phrases without any hint when hints are off (unanswered exam question)', () => {
    const html = renderToStaticMarkup(<HighlightedText text={TEXT} keywords={['stay active']} hints={false} />)
    expect(html).toContain('<mark')
    expect(html).toContain('stay active')
    expect(html).toContain('12 months')
    expect(html).not.toContain('role="tooltip"')
    expect(html).not.toContain('<button')
    // The clue hint for steady usage names the answer; it must not be in the markup.
    expect(html).not.toContain('Reserved Instances')
  })

  it('adds hint tooltips when hints are on (after answering, study mode)', () => {
    const html = renderToStaticMarkup(<HighlightedText text={TEXT} keywords={['stay active']} />)
    expect(html).toContain('role="tooltip"')
    expect(html).toContain('Reserved Instances')
  })
})
