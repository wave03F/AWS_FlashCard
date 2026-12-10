import { Link, useNavigate } from 'react-router-dom'
import { MatchGame } from '../components/match/MatchGame'
import { useCourse, useCoursePath } from '../courses/CourseContext'
import { useLang } from '../i18n/LanguageContext'

/** Match Game screen. */
export function MatchGamePage() {
  const navigate = useNavigate()
  const { id, services } = useCourse()
  const coursePath = useCoursePath()
  const { tr } = useLang()

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{tr('Match Game', 'เกมจับคู่')}</h1>
        {id === 'clf' ? (
          <p className="mt-1 text-sm text-slate-600">
            {tr(
              'Every card is visible from the start. Click a card, then click its partner. Pick a mode: “Meaning” (descriptions), “Exam keywords” (keywords from exam questions), “CAF” or “Well-Architected” (tell the two frameworks apart). Finish fast with few wrong guesses to earn more stars.',
              'การ์ดทุกใบแสดงให้เห็นตั้งแต่แรก คลิกการ์ดคำแล้วคลิกการ์ดที่คู่กัน — เลือกโหมด “ความหมาย” (คำอธิบายภาษาไทย), “จำไปสอบ” (คีย์เวิร์ดในโจทย์), “CAF” หรือ “Well-Architected” (ฝึกแยกสองเฟรมเวิร์กที่ชอบจำสับสน) จับคู่ครบเร็วและทายพลาดน้อย ยิ่งได้ดาวมาก',
            )}
          </p>
        ) : (
          <p className="mt-1 text-sm text-slate-600">
            {tr(
              'Every card is visible from the start. Click a card, then click its partner. Pick a mode: “Meaning” (descriptions) or “Exam keywords” (keywords AIF-C01 questions like to use). Finish fast with few wrong guesses to earn more stars.',
              'การ์ดทุกใบแสดงให้เห็นตั้งแต่แรก คลิกการ์ดคำแล้วคลิกการ์ดที่คู่กัน — เลือกโหมด “ความหมาย” (คำอธิบายภาษาไทย) หรือ “จำไปสอบ” (คีย์เวิร์ดที่โจทย์ AIF-C01 ชอบใช้) จับคู่ครบเร็วและทายพลาดน้อย ยิ่งได้ดาวมาก',
            )}
          </p>
        )}
      </div>

      {id === 'clf' && (
        <p className="rounded-lg bg-indigo-50 px-4 py-3 text-sm text-indigo-900 ring-1 ring-indigo-100">
          {tr(
            'This mode records stats on the leaderboard. To choose your own content or match Pricing topics, go to',
            'โหมดนี้เก็บสถิติลงกระดานผู้นำ ถ้าอยากเลือกเนื้อหาเองหรือจับคู่เรื่อง Pricing ให้ไปที่',
          )}{' '}
          <Link to={coursePath('/custom-match')} className="font-semibold underline decoration-dotted">
            {tr('Custom Match', 'เกมจับคู่แบบกำหนดเอง')}
          </Link>
        </p>
      )}

      <MatchGame services={services} onBackHome={() => navigate(coursePath())} />
    </div>
  )
}
