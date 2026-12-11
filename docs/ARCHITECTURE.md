# Architecture

How CLOUD JUNIOR is put together, and how the main flows work. Diagrams use [Mermaid](https://mermaid.js.org/), which GitHub renders directly.

- [1. System overview](#1-system-overview)
- [2. User flow](#2-user-flow)
- [3. Routes](#3-routes)
- [4. Component and provider tree](#4-component-and-provider-tree)
- [5. Content and language](#5-content-and-language)
- [6. Progress storage](#6-progress-storage)
- [7. Match Game](#7-match-game)
- [8. Exam Prepper](#8-exam-prepper)
- [9. Online leaderboard](#9-online-leaderboard)
- [10. Build and deploy](#10-build-and-deploy)

## 1. System overview

The app is a static single-page app. All study content ships inside the JavaScript bundle, and progress stays in the browser. The only server-side part is the optional online leaderboard.

```mermaid
flowchart LR
  user["Learner's browser"]

  subgraph vercel["Vercel (static hosting)"]
    spa["index.html + JS/CSS bundle<br/>study content, questions, icons"]
  end

  subgraph browser["Inside the browser"]
    react["React app"]
    ls[("localStorage<br/>progress, language,<br/>online identity")]
  end

  subgraph aws["AWS (optional, leaderboard only)"]
    cf["CloudFront /api/*"]
    lambda["Lambda<br/>backend/leaderboard"]
    ddb[("DynamoDB<br/>FlashcardPlayers")]
  end

  user -->|"HTTPS"| spa
  spa --> react
  react <--> ls
  react -.->|"opt-in sync<br/>VITE_API_BASE"| cf
  cf --> lambda --> ddb
```

## 2. User flow

```mermaid
flowchart TD
  start(["Open the site"]) --> hero["Landing page<br/>hero + EN/TH toggle"]
  hero -->|"Let's go"| picker["Course picker"]
  picker -->|"CLF-C02"| clf["Cloud Practitioner home"]
  picker -->|"AIF-C01"| aif["AI Practitioner home"]

  clf & aif --> modes{"Pick a mode"}
  modes --> learn["Learn<br/>read services"]
  modes --> cards["Flash Cards<br/>flip, mark known / unsure"]
  modes --> match["Match Game<br/>8 pairs, stars, bonus round"]
  modes --> quiz["Scenario Quiz<br/>by exam domain"]
  modes --> topics["Topic pages<br/>Learn / Drill / Match"]
  modes --> custom["Custom Match<br/>mix any topics"]
  modes --> prepper["Exam Prepper<br/>setup dialog, exam session"]

  cards & match & quiz -->|"results"| progress[("Course progress<br/>localStorage")]
  progress -->|"weights what to practise next"| cards & match
  progress --> stats["Home: stats, streak,<br/>best times, leaderboard"]
```

## 3. Routes

Each course lives under its own base path and has its own progress store. Paths are defined in `src/App.tsx`; the menus come from `src/courses/courses.ts`.

```mermaid
flowchart LR
  root["/"] --> portal["PortalPage"]

  root --> clf["/clf"]
  clf --> clfPages["learn · flashcards · match · quiz<br/>well-architected · caf · pricing<br/>support · responsibility<br/>custom-match · leaderboard<br/>exam-prepper"]

  root --> aif["/aif"]
  aif --> aifPages["learn · flashcards · match · quiz<br/>custom-match · exam-prepper<br/>ml-lifecycle · genai-concepts<br/>model-customization<br/>responsible-ai · ai-security"]

  legacy["/learn, /quiz, ...<br/>(old bookmarks)"] -->|"redirect"| clf
  unknown["anything else"] -->|"redirect"| root
```

On Vercel, `vercel.json` rewrites every non-`/api/` path to `index.html`, so these routes also work on refresh.

## 4. Component and provider tree

```mermaid
flowchart TD
  main["main.tsx"] --> lang["LanguageProvider<br/>EN / TH, saved choice"]
  lang --> router["BrowserRouter"]
  router --> app["App<br/>SkyBackground + Routes"]

  app --> portal["PortalPage"]
  app --> layout["CourseLayout course=CLF or AIF"]

  layout --> ctx["CourseContext<br/>services, quiz bank, decks, menus"]
  ctx --> prog["ProgressProvider<br/>per-course localStorage key"]
  prog --> online["OnlineProvider<br/>CLF only"]
  online --> shell["Header + page Outlet + Footer"]

  shell --> pages["HomePage, LearnPage, FlashCardPage,<br/>MatchGamePage, QuizPage, TopicPage,<br/>CustomMatchPage, ExamPrepperPage ..."]
```

Pages never import a course directly. They read `useCourse()`, so the same page component serves both courses.

## 5. Content and language

Most original content is written in Thai. English text lives in separate overlay files, and getters pick the active language at read time, so switching language needs no reload and no data copies.

```mermaid
flowchart LR
  thai["src/data/*.ts<br/>Thai originals"]
  en["src/data/en/*.ts<br/>English overlays"]
  apply["applyEnglish* (i18n/localize.ts)<br/>defines a getter per field"]
  cur["currentLang()<br/>in-memory, set by LanguageProvider"]
  ui["Components read<br/>service.description etc."]

  thai --> apply
  en --> apply
  apply --> ui
  cur -.->|"getter checks on every read"| apply

  newer["Newer content (AIF quiz, topic pages)<br/>written bilingual with b(en, th)"] --> ui
  toggle["EN / TH toggle"] --> cur
  toggle -->|"saved"| ls[("localStorage<br/>cloud-junior-lang")]
```

UI strings use `tr('English', 'ไทย')` inline at the call site. Code outside React uses `trNow()`.

## 6. Progress storage

Everything a learner does is saved in `localStorage`. Values read back are treated as untrusted and normalised (`normalizeProgress` in `src/utils/storage.ts`).

| Key | Contents |
| --- | --- |
| `aws-flashcards-progress` | CLF-C02 progress: flash card status, stars, mastery, match times, local leaderboard, quiz stats, streak |
| `aws-flashcards-aif-progress` | Same structure for AIF-C01 |
| `cloud-junior-lang` | `en` or `th` |
| `aws-flashcards-online` | Online leaderboard opt-in, random secret, public id |

```mermaid
flowchart LR
  action["Answer / match / flip"] --> hook["useProgress()<br/>update in React state"]
  hook --> save["saveProgress()<br/>JSON to localStorage"]
  load["App start"] --> read["loadProgress()<br/>parse + normalise"] --> hook
```

## 7. Match Game

```mermaid
stateDiagram-v2
  [*] --> Setup
  Setup --> Playing: Start (mode + category)
  note right of Setup
    Picks 8 words, weighted toward
    starred and poorly known words,
    skipping words already dealt
    this cycle
  end note
  Playing --> Playing: Pick two tiles (match, or 700 ms wrong flash)
  Playing --> Result: All 8 pairs matched
  Result --> Bonus: Play Bonus Time
  Result --> Setup: New mode / next round
  Bonus --> BonusResult: Board cleared or time out
  BonusResult --> Setup
```

| Rule | Value |
| --- | --- |
| Pairs per round | 8 |
| Modes | `meaning`, `keyword`, `caf`, `waf` (CLF); `meaning`, `keyword` (AIF) |
| Stars | 3 if attempts ≤ pairs + 2, 2 if ≤ pairs × 2, otherwise 1 |
| Bonus Time | 6 hardest words, starts at 40 s, +3 s per correct pair, −5 s per miss, combo up to ×5 |

Logic lives in `src/hooks/useMatchGame.ts`, `src/hooks/useBonusRound.ts` and `src/utils/matchPicker.ts`.

## 8. Exam Prepper

The setup dialog writes its options into the URL, and the page reads them back. An exam setup can be bookmarked, and each "Generate exam" starts a fresh session.

```mermaid
sequenceDiagram
  actor U as Learner
  participant B as Exam Prepper button
  participant D as Setup dialog
  participant P as ExamPrepperPage
  participant Q as Question bank (.txt)

  U->>B: Click (header or home banner)
  B->>D: open
  D->>Q: count questions, newest Date
  U->>D: number, show answer, show discussion,<br/>most recent, chronological
  alt Generate exam
    D->>P: /exam-prepper?view=exam&count=5&...
    P->>Q: buildExam(settings)
    loop each question
      U->>P: pick answer(s), Submit
      P-->>U: correct / wrong + discussion (if enabled)
    end
    P-->>U: score + full review
    U->>P: Try again (same settings) or Change settings
  else View all questions / PDF
    D->>P: /exam-prepper?view=all (&print=1)
    P-->>U: every question with answers<br/>(print dialog for PDF)
  end
```

```mermaid
flowchart LR
  txt["questions/clf/part-1..7.txt<br/>plain text blocks"] -->|"?raw import"| parse["parseExamText()"]
  parse --> bank["ExamQuestion[]"]
  parse --> errors["errors[]"]
  errors -->|"must be empty"| test["questions.test.ts<br/>npm test"]
  bank --> dialog["Dialog + page"]
```

## 9. Online leaderboard

Opt-in, Cloud Practitioner only. Nothing is sent until the learner presses **Join** on the leaderboard page.

```mermaid
sequenceDiagram
  actor U as Learner
  participant A as App (OnlineProvider)
  participant L as localStorage
  participant C as CloudFront /api/*
  participant F as Lambda
  participant D as DynamoDB

  U->>A: Join with a display name
  A->>L: create random 64-hex secret (once)
  A->>C: PUT /api/profile {secret, name, stats}
  C->>F: forward (+ ORIGIN_SECRET header)
  F->>F: hash secret (SHA-256) → playerId
  F->>D: put / merge best times
  F-->>A: publicId
  Note over A: Later changes are re-sent automatically,<br/>debounced, only when stats changed
  U->>A: Open leaderboard
  A->>C: GET /api/leaderboard
  C->>F: forward
  F->>D: scan players
  F-->>A: top players per mode
  U->>A: Leave
  A->>C: POST /api/profile/delete {secret}
```

The server never stores the secret itself, so knowing someone's name or public id is not enough to overwrite their entry.

## 10. Build and deploy

```mermaid
flowchart LR
  dev["Edit code"] --> check["npm run typecheck<br/>npm test"]
  check --> push["git push origin main"]
  push --> vercel["Vercel<br/>npm install + vite build"]
  vercel --> live["https://aws-cloud-junior-gegc.vercel.app"]

  push -.-> alt["Alternative:<br/>aws-deploy/deploy.ps1"]
  alt -.-> s3["S3 bucket"] -.-> cfd["CloudFront<br/>cache invalidation"]
```
