import { useCourse } from '../../courses/CourseContext'
import { CATEGORY_STYLES } from '../../data/awsServices'
import { useLang } from '../../i18n/LanguageContext'
import { categoryLabel } from '../../i18n/labels'
import type { CategoryFilterValue } from '../../types'

interface CategoryFilterProps {
  counts: Record<CategoryFilterValue, number>
  selected: CategoryFilterValue
  onSelect: (category: CategoryFilterValue) => void
}

/** Row of category buttons, each showing how many services it holds. */
export function CategoryFilter({ counts, selected, onSelect }: CategoryFilterProps) {
  const { categories } = useCourse()
  const { lang, tr } = useLang()
  return (
    <div role="group" aria-label={tr('Filter cards by category', 'กรองการ์ดตามหมวด')} className="flex flex-wrap gap-2">
      <button
        type="button"
        aria-pressed={selected === 'all'}
        aria-label={`${tr('Show all', 'ดูทั้งหมด')} ${counts.all} ${tr('cards', 'การ์ด')}`}
        onClick={() => onSelect('all')}
        className={[
          'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
          selected === 'all'
            ? 'bg-slate-800 text-white'
            : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100',
        ].join(' ')}
      >
        {tr('All', 'ทั้งหมด')} <span className="tabular-nums opacity-80">({counts.all})</span>
      </button>

      {categories.map((category) => {
        const isSelected = selected === category
        const style = CATEGORY_STYLES[category]

        return (
          <button
            key={category}
            type="button"
            aria-pressed={isSelected}
            aria-label={`${tr('Category', 'หมวด')} ${categoryLabel(lang, category)} ${counts[category]} ${tr('cards', 'การ์ด')}`}
            onClick={() => onSelect(category)}
            className={[
              'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
              isSelected
                ? style.badge
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100',
            ].join(' ')}
          >
            {!isSelected && (
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${style.dot}`} />
            )}
            {categoryLabel(lang, category)}{' '}
            <span className="tabular-nums opacity-80">({counts[category]})</span>
          </button>
        )
      })}
    </div>
  )
}
