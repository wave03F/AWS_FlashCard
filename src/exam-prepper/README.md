# Exam Prepper

Exam-style question banks for each course, served at `/clf/exam-prepper` and
`/aif/exam-prepper`. Everything for this feature lives in this folder.

```
src/exam-prepper/
├── ExamPrepperDialog.tsx setup dialog (opens from every entry button)
├── ExamPrepperPage.tsx   /<course>/exam-prepper: intro, exam session, all questions
├── ExamPrepperButton.tsx highlighted entry buttons (header and home banner)
├── examSettings.ts       dialog options <-> URL, picking and ordering questions
├── parseExamText.ts      reads the .txt question files
├── StudyMode.tsx         ?view=study: highlights, answer panel, filters, keys
├── QuestionCard.tsx      question card shared by exam, results, all questions, study
├── HighlightedText.tsx   highlighted question text with hint tooltips
├── keywords.ts           exam clue phrases (EN/TH hints) and highlight logic
├── studyStore.ts         wrong-answer and bookmark lists in localStorage
├── types.ts              ExamQuestion type
└── questions/
    ├── clf/part-1..7.txt CLF-C02 questions (plain text, edit in any text editor)
    ├── clf.ts            loads the CLF .txt files
    ├── aif/part-1..5.txt AIF-C01 questions
    ├── aif/hotspot.txt   AIF HOTSPOT questions, rewritten as multiple choice
    ├── aif.ts            loads the AIF .txt files
    ├── index.ts          course id -> question bank
    └── questions.test.ts checks the files (run `npm test`)
```

## Question file format

Plain text, one block per question, blocks separated by a blank line:

```
Question 12
A company wants to ...
Which AWS service will meet these requirements?
A. Amazon S3
B. Amazon EC2
C. AWS Lambda
D. Amazon RDS
Answer: A
Note: Optional explanation, shown as the discussion.
Note-TH: คำอธิบายภาษาไทย แสดงแทน Note เมื่อเว็บเป็นภาษาไทย
Keywords: wants to ...; MOST cost-effective
Date: 2026-11-23
```

`Keywords:` lists 1-3 phrases copied exactly from the question text, separated
by `;`. Study mode highlights them in blue.

- `Question <number>` must be the first line; the number becomes the id (`clf-012`).
- Options are `A.` to `H.`, in order.
- `Answer:` lists the correct letters. Multiple response: `Answer: B, D`.
- `Note:`, `Note-TH:` and `Date:` (YYYY-MM-DD) are optional in the parser, but
  the tests require both notes on every CLF and AIF question. `Date` drives "Last updated",
  "Use most recent questions" and chronological order.

To add a CLF question, append a block to `clf/part-7.txt` (or add a new
`part-8.txt` and import it in `clf.ts`). Run `npm test`: the test lists any
block with a missing answer, a bad letter or a duplicate number.

## Answer key

The CLF-C02 and AIF-C01 answers were written by the AI assistant, not taken
from an official key. The 30 AIF HOTSPOT (matching and ordering)
questions only had images for their options, so `aif/hotspot.txt` holds
self-written multiple-choice versions based on each question stem. They do
not match the real exam wording. Questions whose answer is uncertain, or that mention services
AWS has since retired (Snowmobile, CodeStar, Elastic Transcoder), carry a
`Note: Review: ...` line. Check those first.

## Study mode

`?view=study` (button in the dialog and on the intro page). One question at a
time with the answer and explanation beside it (below on small screens).

- **Highlights.** Blue: the question's own `Keywords`. Yellow: common exam
  clues from `keywords.ts` (`CLUES`, e.g. "LEAST operational overhead",
  "real time", "Choose two"), each with an EN/TH hint shown on hover, focus
  or tap and listed under "Clues in this question".
- **Show answer / Answer first.** Answer first hides the answer until you
  press Check answer.
- **Lists in localStorage** (`studyStore.ts`, per course): questions answered
  wrong in an exam or in Answer first (removed once answered right), and
  starred bookmarks. Filters: All, Answered wrong, Bookmarked, Marked Review,
  plus a text search on question and options.
- **Keys:** ← → move, Space/Enter check, 1-8 pick an option, B bookmark.
- URL: `filter=wrong|bookmarks|review`, `reveal=try`, `q=<text>`.

## Question banks per course

`questions/index.ts` loads each course's bank on first use (`useExamBank`,
`loadExamBank`), so every bank is its own chunk and the main bundle does not grow
with each course. To add a course bank: create `questions/<course>.ts` exporting
`<COURSE>_EXAM_QUESTIONS`, then add a loader line in `LOADERS`.

The associate courses SAA-C03, DVA-C02, SOA-C03 and DEA-C01 (`questions/saa.ts`,
`dva.ts`, `soa.ts`, `dea.ts`) are set up but empty. Their questions can carry
`Domain: <id>` with an id from `course.examDomains` in `src/courses/courses.ts`;
the mock exam result then shows a score per domain, like the real score report.

## Mock exam

`?view=mock` (`MockExam.tsx`, logic in `mockExamLogic.ts`). The real exam format
from `course.mockExam` in `src/courses/courses.ts`: Foundational exams are 65
questions, 90 minutes (+30 with the ESL option), 700/1000 to pass.

- Random questions, no answers, hints, highlights or warning banners until the end.
- Free navigation, a question palette, flags for review, crossed-out options,
  and a review screen that lists unanswered and flagged questions.
- The deadline is a wall-clock time and the session is saved in localStorage
  (`cloud-junior-mock-<course>`), so a refresh resumes. Time up submits automatically.
- The result shows an estimated 100-1000 score, pass/fail and every question with its
  explanation. Answers are recorded to the wrong-answer list and the daily streak.

## Cloud Journey

`?view=journey` (`journey/`). Rewards on top of practice, kept in one localStorage
document (`cloud-junior-journey`) for all courses. No server.

- `journeyLogic.ts` (pure, tested): XP and levels (`50·(L−1)·L` XP for level L), daily
  missions seeded by date, 16 badges with the date earned, confidence per question and the
  "wrong but sure" misconception list, boss results. XP is never taken away, and a question
  gives first-correct XP once and comeback XP once, so repeating questions does not farm XP.
- `journeyStore.ts`: `recordJourneyAnswer` / `recordJourneyExamResult` and `useJourney`.
  Exam, study, mock and boss all call it after `recordPracticeInBrowser`.
- `stages.ts`: one stage per exam domain when questions carry `Domain:`, otherwise blocks
  of 40. Stars: 20 answered, then 70% right, then 85% right with nothing open and the boss
  beaten. `?view=exam&stage=<id>` practises a stage.
- Boss (`?view=boss&stage=<id>`): `BossExam` reuses the mock exam flow through
  `MockConfigContext`. 10 questions, 15 minutes, 820/1000 (80%) to win.
- Study mode has a `misconceptions` filter for the "wrong but sure" list.

### Game extras

All local, no audio or image files.

- `music.ts`: lo-fi loop made with Web Audio (`useMusic(active, fast)`), off by default,
  keys `cloud-junior-music` and `cloud-junior-music-volume`. Faster tempo in the last
  quarter of a timed exam (at most 5 minutes) and the last 15 s of Rush.
- `mascot/`: `Mascot` (SVG, 5 moods), `mascotLines.ts` (pure, tested: which line for which
  event) and `Scenes.tsx` (`BossScene` intro / victory / K.O., `LevelUpScene`, `ComboBurst`).
  The mascot only shows where the answer is already revealed. Scenes skip with a click
  or Esc; the level-up scene is skipped for `prefers-reduced-motion`.
- `RushMode.tsx` + `rushLogic.ts` (`?view=rush`): 60 s, single-answer questions, best per course
  in `cloud-junior-rush`.
- `journey/JourneyExtras.tsx`: weekly summary (`weekSummary`, `days` history kept 28 days in
  the journey document), card album (`cardsLogic.ts`, key `cloud-junior-cards`, one card per
  day from the AWS service list), themes, frames and mascot skins (`cosmetics.ts`, key
  `cloud-junior-cosmetics`; themes and some skins unlock by level, frames and other skins by
  badge; the theme is set as `data-journey-theme` on `<html>`). Skin art lives in `mascot/Mascot.tsx`
  as flat SVG shapes on the cloud's 96x80 canvas, so a new skin is one entry in `SKINS` (art) and one
  in `cosmetics.ts` (unlock rule).

## Dialog options

| Option | Effect |
| --- | --- |
| Number of questions | Size of the generated exam (capped at the bank size) |
| Display correct answer after answering | Marks right and wrong choices after each submit |
| Display discussion after answering | Shows the `Note` after each submit |
| Use most recent questions | Takes the newest questions by `Date` instead of a random sample |
| Show questions chronologically | Keeps `Date` order (undated first, in file order) instead of shuffling |
| View all questions / PDF | Lists every question with answers; PDF opens the browser print dialog ("Save as PDF") |

The options travel in the URL (`?view=exam&count=5&answer=1...`), so an exam
setup can be bookmarked or shared.

## Content note

Questions from the real AWS exams are covered by the AWS Certification
Program Agreement (NDA), and the wording of collected question banks may be
copyrighted by the site they come from. Keep such banks for personal study;
for a public site use questions you wrote yourself or official AWS sample
questions.
