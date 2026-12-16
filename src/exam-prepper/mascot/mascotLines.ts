export type MascotMood = 'idle' | 'happy' | 'cheer' | 'sad' | 'think'

export type MascotEvent = 'welcome' | 'correct' | 'wrong' | 'wrongStreak' | 'combo' | 'pass' | 'almost' | 'fail' | 'bossWin' | 'bossLose' | 'rushRecord' | 'rush'

export interface Line {
  en: string
  th: string
}

const LINES: Record<MascotEvent, readonly Line[]> = {
  welcome: [
    { en: 'Ready when you are!', th: 'พร้อมเมื่อไหร่ก็บอกนะ!' },
    { en: "Let's climb a level today.", th: 'วันนี้ไปอีกเลเวลกัน' },
    { en: 'A few questions a day add up.', th: 'วันละนิด สะสมไปเรื่อย ๆ' },
  ],
  correct: [
    { en: 'Nice one!', th: 'เก่งมาก!' },
    { en: 'Spot on!', th: 'ถูกเป๊ะ!' },
    { en: 'You got it!', th: 'ได้เลย!' },
    { en: 'Clean answer!', th: 'ตอบได้สวย!' },
  ],
  wrong: [
    { en: 'Close. Read the explanation, it sticks.', th: 'ไม่เป็นไร อ่านคำอธิบายแล้วจะจำได้' },
    { en: 'Mistakes are how this works.', th: 'พลาดคือส่วนหนึ่งของการเรียน' },
    { en: "It's saved to your wrong list.", th: 'เก็บไว้ในรายการข้อผิดให้แล้ว' },
  ],
  wrongStreak: [
    { en: "Tough streak. Take a breath, you're fine.", th: 'ช่วงนี้ยากหน่อย หายใจลึก ๆ ไม่เป็นไรนะ' },
    { en: 'Try study mode on these topics.', th: 'ลองไปโหมดทบทวนหัวข้อนี้ดู' },
    { en: 'Slow down and read the keywords.', th: 'ช้าลงนิด แล้วอ่านคำสำคัญในโจทย์' },
  ],
  combo: [
    { en: "You're on fire!", th: 'ไฟลุกแล้ว!' },
    { en: 'Combo going strong!', th: 'คอมโบมาแรง!' },
    { en: "Can't stop you now!", th: 'หยุดไม่อยู่แล้ว!' },
  ],
  pass: [
    { en: 'You passed! Proud of you.', th: 'ผ่านแล้ว! ภูมิใจด้วยนะ' },
    { en: 'Great score. Keep it up!', th: 'คะแนนสวย ไปต่อกัน!' },
  ],
  almost: [
    { en: 'Almost there. One more round!', th: 'อีกนิดเดียว! อีกรอบเดียวพอ' },
    { en: 'So close. Check the wrong ones.', th: 'ใกล้แล้ว ดูข้อที่ผิดอีกรอบนะ' },
  ],
  fail: [
    { en: 'Every round teaches you something.', th: 'ทุกรอบได้เรียนรู้อะไรสักอย่าง' },
    { en: 'Start with the explanations below.', th: 'เริ่มจากอ่านคำอธิบายด้านล่างก่อนนะ' },
  ],
  bossWin: [
    { en: 'The boss is down!', th: 'บอสล้มแล้ว!' },
    { en: 'Legend!', th: 'สุดยอดไปเลย!' },
  ],
  bossLose: [
    { en: 'The boss will wait. Train and return!', th: 'บอสยังอยู่ ไปซ้อมแล้วกลับมาใหม่!' },
    { en: 'Next time it falls.', th: 'รอบหน้าต้องล้มแน่' },
  ],
  rushRecord: [{ en: 'New record!', th: 'สถิติใหม่!' }],
  rush: [
    { en: 'Fast hands!', th: 'มือไวมาก!' },
    { en: 'Good pace, go again?', th: 'จังหวะดี ไปอีกรอบไหม?' },
  ],
}

/** Which line to show: the same counter always gives the same line, so tests and re-renders are stable. */
export function mascotLine(event: MascotEvent, counter: number): Line {
  const pool = LINES[event]
  return pool[Math.abs(Math.trunc(counter)) % pool.length]
}

export function moodFor(event: MascotEvent): MascotMood {
  switch (event) {
    case 'correct':
    case 'pass':
    case 'rush':
      return 'happy'
    case 'combo':
    case 'bossWin':
    case 'rushRecord':
      return 'cheer'
    case 'wrong':
    case 'wrongStreak':
    case 'fail':
    case 'bossLose':
      return 'sad'
    case 'almost':
      return 'think'
    default:
      return 'idle'
  }
}

/**
 * What the mascot says after an answer. A run of 2+ wrong answers gets encouragement,
 * and every 5th right answer in a row gets the combo line.
 */
export function eventAfterAnswer(correct: boolean, combo: number, wrongRun: number): MascotEvent {
  if (correct) return combo >= 5 && combo % 5 === 0 ? 'combo' : 'correct'
  return wrongRun >= 2 ? 'wrongStreak' : 'wrong'
}

/** What the mascot says on a score screen (percent right, 70 passes). */
export function eventForScore(percent: number): MascotEvent {
  if (percent >= 70) return 'pass'
  return percent >= 50 ? 'almost' : 'fail'
}
