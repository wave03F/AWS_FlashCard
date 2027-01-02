# CLOUD JUNIOR

Study app for the **AWS Certified Cloud Practitioner (CLF-C02)** and **AWS Certified AI Practitioner (AIF-C01)** exams: learn the services, drill them with flash cards and match games, then test yourself with scenario quizzes and an exam-style question bank.

**Live demo:** https://aws-cloud-junior-gegc.vercel.app

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?logo=tailwindcss&logoColor=white)

![CLOUD JUNIOR landing page](docs/screenshots/portal.png)

## Features

Two courses, each with its own progress, picked from the landing page.

| Mode | CLF-C02 | AIF-C01 |
| --- | :-: | :-: |
| **Learn**: every service by category, with memory tips and exam notes | 128 services | 69 services |
| **Flash Cards**: flip, mark known or unsure, keyboard shortcuts | ✓ | ✓ |
| **Match Game**: timed matching with stars, a bonus round and a local leaderboard | ✓ | ✓ |
| **Scenario Quiz**: exam-style questions with explanations, filtered by domain | 45 questions | 40 questions |
| **Topic pages**: summary, quick drill and match per topic | Well-Architected, CAF, Pricing, Support Plans, Shared Responsibility | ML Lifecycle, GenAI Concepts, Model Customization, Responsible AI, AI Security |
| **Custom Match**: build a board from any mix of topics | ✓ | ✓ |
| **Exam Prepper**: exam-style question bank with configurable sessions, EN/TH explanations and print to PDF | 719 questions | 450 questions |
| **Study mode**: highlighted clue phrases with hints, answer beside the question, wrong-answer review, bookmarks, search, keyboard shortcuts | ✓ | ✓ |
| **Online leaderboard** (opt-in) | ✓ | — |

Also:

- **Architecture Sandbox** (`/sandbox`): build an AWS architecture, then watch simulated traffic find where it breaks. Eight basics levels, from a first small site to a concert ticket system, teach load balancing, auto scaling, high availability, caching, serverless and CDN; six more "service tour" levels make the learner use all 18 services. See [Architecture Sandbox](#architecture-sandbox) below.
- **English and Thai.** English by default, toggle in the header; the choice is remembered.
- **No account needed.** Progress is stored in the browser's `localStorage`, separately per course.

| Course home | Topic page |
| --- | --- |
| ![Course home](docs/screenshots/course-home.png) | ![Topic page](docs/screenshots/topic-page.png) |

## Tech Stack

| Area | Technology |
| --- | --- |
| UI | React 19, React Router 7, React Flow 12 (`@xyflow/react`, sandbox only, loaded on demand) |
| Language | TypeScript 5.7 (strict) |
| Build | Vite 5 |
| Styling | Tailwind CSS 3, Prompt font (Google Fonts) |
| Tests | Vitest 2 |
| Hosting | Vercel (static SPA) |
| Online leaderboard | AWS Lambda (Node.js 22) + DynamoDB, served at `/api/*` behind CloudFront |

There is no app server: the site is static files, and all study data ships with the bundle.

## Getting Started

### Prerequisites

- Node.js 18 or later (Vite 5 requirement)
- npm

### Install and run

```bash
git clone https://github.com/wave03F/AWS_FlashCard.git
cd AWS_FlashCard
npm install
npm run dev
```

Open http://localhost:5173.

### Configuration

No configuration is needed to run the app. One optional variable:

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_BASE` | Base URL of the online leaderboard API, e.g. `https://xxxx.cloudfront.net` | `''` (same origin) |

Without it, everything works except the online leaderboard. Put it in a `.env.local` file if you need it locally.

## Usage

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only |
| `npm test` | Run all unit tests once |

### Deploy

The project deploys to **Vercel** with the default Vite preset: no build settings or environment variables needed. Every push to `main` deploys automatically. `vercel.json` rewrites all non-API paths to `index.html`, so deep links such as `/clf/quiz` work on refresh.

The scripts in `aws-deploy/` are an alternative S3 + CloudFront setup (see the header of each script for its parameters).

### Adding Exam Prepper questions

Questions are plain text files in `src/exam-prepper/questions/`, one block per question:

```text
Question 12
Which AWS service provides object storage?
A. Amazon S3
B. Amazon EC2
C. AWS Lambda
D. Amazon RDS
Answer: A
Note: Optional explanation shown after answering.
Date: 2026-11-23
```

Use `Answer: B, D` for multiple-response questions. Run `npm test` afterwards: the tests report any block with a missing answer, a bad letter or a duplicate number. Full format: [`src/exam-prepper/README.md`](src/exam-prepper/README.md).

## Project Structure

```text
src/
├── pages/          One component per route (Home, Learn, Quiz, TopicPage, ...)
├── components/     UI by area: flashcard/, match/, learn/, quiz/, hero/, layout/, ui/
├── courses/        Course config (CLF / AIF), layout and per-course context
├── data/           Study content
│   ├── en/         English text layered over the Thai originals
│   ├── aif/        AIF-C01 services, quiz and topic pages
│   └── topics/     Data model for data-driven topic pages
├── exam-prepper/   Exam Prepper: dialog, session, question files and parser
├── i18n/           Language context, EN/TH helpers
├── hooks/          Game, quiz and progress state
└── utils/          Storage, shuffling, online API client
backend/leaderboard/  Lambda handler for the online leaderboard
aws-deploy/           S3 + CloudFront deploy scripts
public/               Favicon, app icons, link-preview image
```

## Architecture

```mermaid
flowchart LR
  user["Browser"] -->|"HTTPS"| spa["Static SPA on Vercel<br/>content + questions in the bundle"]
  spa <--> ls[("localStorage<br/>progress per course")]
  spa -.->|"opt-in"| api["CloudFront /api/* → Lambda → DynamoDB<br/>online leaderboard"]
```

Flows and diagrams for routes, providers, language switching, storage, Match Game, Exam Prepper, the leaderboard and deployment: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

Full feature, storage, security and to-do overview (Thai): **[docs/OVERVIEW.md](docs/OVERVIEW.md)**.

## Online Leaderboard

The Cloud Practitioner course has an **opt-in** shared leaderboard for Match Game times. It is designed but not part of the Vercel deployment yet:

- Each browser creates a random secret; the server stores only its SHA-256 hash, so knowing someone's name is not enough to overwrite their entry.
- `backend/leaderboard/index.mjs` is a Lambda handler (Node.js 22.x) that stores players in a DynamoDB table (`TABLE_NAME`, default `FlashcardPlayers`).
- CloudFront routes `/api/*` to the Lambda and can add an `ORIGIN_SECRET` header so the function only accepts traffic from CloudFront.

To use it from Vercel, set `VITE_API_BASE` to the CloudFront URL and allow the Vercel origin in CORS.

## Content Notes

- Study content was written for this project, not copied from exam material.
- The Exam Prepper answer key was produced with an AI assistant, not taken from an official key. Answers that are uncertain, or that involve services AWS has since retired, are marked `Note: Review:` in the question files.
- Exam Prepper is meant for **personal study**. Real exam questions are covered by the AWS Certification Program Agreement, so do not republish question banks publicly.

## Contributing

This is a one-person project; issues and suggestions are welcome. Before opening a pull request, make sure this passes:

```bash
npm run typecheck && npm test && npm run build
```

## Credits

- Built on the original [AWS_FlashCard](https://github.com/Pongpaii/AWS_FlashCard) by **Pongpaii**.
- Extended and maintained by **[wave03F](https://github.com/wave03F)**.
- AWS service icons and certification badges are trademarks of Amazon Web Services. This project is not affiliated with or endorsed by AWS.

## License

[MIT](LICENSE) © 2026 Pongpaii (original idea and project) and Phollphat Wangsawat (further development).

The license covers the code and the original study content. It does **not** cover the exam-style question banks in `src/exam-prepper/questions/`, which are for personal study only, or AWS names, logos and certification badges, which are trademarks of Amazon. This project is not affiliated with or endorsed by AWS.

## Architecture Sandbox

`/sandbox` is a mode for beginners: the learner assembles an AWS architecture, then a simulator ramps
traffic up and shows where the design breaks. Seeing it break is the lesson, so **nothing ever blocks
the run**, not even warnings. 28 levels: eight build the basics one idea at a time, six tour the core services, eight are common reference architectures, six are about security (see
[Learning path](#learning-path)). It is linked from a card at the bottom of the course picker.

The flow is one state machine (`src/lib/sandbox/machine.ts`):

```
BRIEF → BUILD → VALIDATE → SIMULATE → POSTMORTEM → SCORE
          ↑        │ "fix first"                │
          └────────┴──────── "try again" ───────┘   (the graph is kept)
```

| Step | What happens |
| --- | --- |
| BRIEF | Pick a level from the learning path. Each shows its story, normal and peak traffic, monthly budget, acceptable downtime, what it teaches, its goals and a hint you can open. One button: start designing. |
| BUILD | Drag services from the palette onto the canvas and connect them, or use the list editor. The monthly cost counts to its new value (easeOutExpo, 500 ms) on every change and says in words whether it is within budget (it never blocks). |
| VALIDATE | Anti-patterns as warnings: EC2 not behind an ALB, EC2 without ASG, single-AZ RDS, no path to a database. Two buttons: **fix first** and **run anyway**. |
| SIMULATE | Six traffic steps up to the level's peak, 1.2 s per step (the Flash Sale level uses the brief's 50 → 400 → 800 → 1,600 → 2,400 → 4,000 req/s). Every node shows its state as a word, CPU % and latency; packets travel the connections on one canvas and pile up in front of a dead node, then vanish. "Skip animation" is always there. |
| POSTMORTEM | The failing node and why, in plain Thai with the numbers; uptime; users lost; revenue lost; and a suggestion the engine computed by trying fixes (for example "ถ้าใส่ ALB + ASG(2–6) → uptime 100% · +$37/เดือน"). |
| SCORE | First a checklist of the level's goals (passed or not, and what the level taught). Then Resilience, Cost and Simplicity as three separate bars, never one total: "ไม่มี architecture ที่ชนะทุกแกน". After a pass, a button goes to the next level. |

### Learning path

Defined in `src/lib/sandbox/scenarios.ts`. Levels can be played in any order; passed ones get a tick
and are remembered in this browser (`cloud-junior-sandbox-progress`).

The level picker (`Brief.tsx`) is a map, so a path of 28 levels stays short: four track cards (basics, tour,
reference, security) with how many levels are passed, a "continue" button for the first level not passed yet,
and below them only the levels of the selected track (at most 8). In the design step the service palette
scrolls inside its own panel so 23 services are never taller than the canvas.

A short "how to play" guide (`HowToPlay.tsx`, a native `<dialog>`, so focus trap and Esc come from the
browser) opens by itself on the first visit and after that from the "วิธีเล่น" buttons in the level picker and
the design step. It covers the six steps, the four node colours and the mechanics that are not obvious (Auto
Scaling min and max, offload, SNS fan-out, attack traffic). The first visit is remembered in `localStorage`
(`cloud-junior-sandbox-howto-seen`). An empty canvas also shows a one-line hint on where to start.

| Level | Scenario | Teaches | Peak | Budget |
| :-: | --- | --- | --: | --: |
| 1 | เว็บแรกของฉัน (a first small site) | The request path DNS → server → database; do not overbuild | 200 req/s | $70 |
| 2 | โปรโมชันวันเงินเดือนออก (payday sale) | Load balancer + Auto Scaling, scale out vs scale up | 2,000 | $120 |
| 3 | ระบบจองคิวโรงพยาบาล (hospital booking) | High availability: no single point of failure, RDS Multi-AZ | 700 | $200 |
| 4 | ร้านค้าออนไลน์ช่วง Flash Sale | Capacity for a peak within budget (the brief's scenario) | 4,000 | $180 |
| 5 | แอปดูราคาทองคำ (gold price app) | Cache (ElastiCache) in front of a database bottleneck | 9,000 | $240 |
| 6 | API แจ้งเตือนพัสดุ (parcel alerts API) | Serverless: Lambda + DynamoDB, cold start | 8,000 | $60 |
| 7 | เว็บรีวิวที่ดังข้ามคืน (viral review site) | CDN (CloudFront); even an ALB has a limit | 55,000 | $200 |
| 8 | ระบบขายตั๋วคอนเสิร์ต (concert tickets, final level) | Everything together, with no single point of failure | 60,000 | $300 |

**Service tour (levels 9–14).** Each level lists the services it requires (`requires` in the scenario),
shows a short guide card for each (what it is, when to use it, the trade-off; `serviceGuide.ts`), and adds
a goal "use X and let traffic reach it" per service. The tours together cover all 18 services.

| Level | Scenario | Requires | Peak | Budget |
| :-: | --- | --- | --: | --: |
| 9 | ทางเข้าของระบบ (entry) | Route 53, CloudFront, ALB, NLB | 8,000 req/s | $140 |
| 10 | เลือกขนาดของ compute | t3.micro, t3.small, m6i.large, Lambda | 1,800 | $150 |
| 11 | ฐานข้อมูล 4 แบบ (databases) | RDS Single, RDS Multi-AZ, Aurora, DynamoDB | 4,000 | $360 |
| 12 | ที่เก็บข้อมูลและ cache (storage) | S3, EFS, ElastiCache | 3,000 | $240 |
| 13 | API และข้อความ (messaging) | API Gateway, SNS, SQS | 8,000 | $90 |
| 14 | ครบทุก service (capstone) | all 18 | 2,000 | $650 |

Level 14 is a tour, not a recommended design; its lesson says so.

**Reference architectures (levels 15–22).** Common AWS patterns as puzzles, built only from the 18
services. Each has a design that passes and a tempting one that fails (`reference.test.ts`).

| Level | Pattern | Built from | Peak | Budget |
| :-: | --- | --- | --: | --: |
| 15 | Static website | Route 53, CloudFront, S3 | 150,000 req/s | $30 |
| 16 | Three-tier web app (no SPOF) | ALB, EC2 (ASG), RDS Multi-AZ | 2,400 | $170 |
| 17 | Serverless REST API | API Gateway, Lambda, DynamoDB | 8,000 | $70 |
| 18 | Queue-based load leveling | API Gateway, Lambda, SQS, RDS | 1,600 | $100 |
| 19 | Fan-out notifications | API Gateway, Lambda, SNS, SQS, DynamoDB, S3 | 6,000 | $100 |
| 20 | Photo sharing (no SPOF) | CloudFront, ALB, EC2, S3, ElastiCache, RDS Multi-AZ | 6,000 | $230 |
| 21 | CMS with shared files (no SPOF) | ALB, EC2, EFS, RDS Multi-AZ | 6,000 | $300 |
| 22 | Device data ingestion | NLB, EC2 (ASG), SQS, Lambda, DynamoDB, S3 | 30,000 | $220 |

These are teaching simplifications on the sandbox's made-up numbers, not AWS reference sizing.

**Security (levels 23–28).** In these levels part of the traffic is an attack (`attack` on the scenario:
`share` of every request, and a `kind`). Five services were added for them, so the sandbox now has 23.

| Level | Scenario | Attack | Needs | Budget |
| :-: | --- | --- | --- | --: |
| 23 | DDoS | 95% volumetric | Shield, ALB, EC2 | $150 |
| 24 | Bots sending junk requests | 95% application | WAF, ALB, RDS Multi-AZ | $170 |
| 25 | API that needs a login | 90% application | Cognito, API Gateway, Lambda, DynamoDB | $80 |
| 26 | Encrypt customer data | none | KMS, S3, RDS Multi-AZ, ALB (no SPOF) | $180 |
| 27 | Keep DB passwords in a vault | none | Secrets Manager, API Gateway, Lambda, Aurora | $170 |
| 28 | Defense in depth | 90% application | Shield, WAF, CloudFront, ALB, EC2, RDS Multi-AZ, KMS (no SPOF) | $230 |

A level is passed when the run survives the peak (uptime 100%, no node dead) and the monthly cost is
within budget; levels 3 and 8 also need no single point of failure (`src/lib/sandbox/goals.ts`). There is
still no single right design: for example level 2 can be passed by scaling out behind an ALB or by one
larger server, and the Resilience score shows the difference.

### Files

The spec asked for a Next.js layout; this project is Vite + React Router, so the same files live under `src/`:

| Spec path | Here |
| --- | --- |
| `app/sandbox/page.tsx` | `src/pages/SandboxPage.tsx`, mounted by `src/bootstrap-sandbox.tsx` |
| `components/sandbox/*` | `src/components/sandbox/*` (`SandboxShell`, `Palette`, `GraphCanvas`, `ListEditor`, `CostBar`, `ValidatePanel`, `Postmortem`, `ScoreCard`, plus `Brief` (level picker), `SimulateView`, `Disclaimer`, `SandboxBricks` (banner art)) |
| `lib/sandbox/*` | `src/lib/sandbox/*` (`spec`, `simulate`, `validate`, `scenarios`, `useSandbox`, plus `graph`, `suggest`, `score`, `goals`, `serviceGuide`, `progressStore`, `postmortem`, `packets`, `machine`) |
| `__tests__/simulate.test.ts` | `src/__tests__/simulate.test.ts`, `sandbox.test.ts`, `scenarios.test.ts`, `tours.test.ts`, `reference.test.ts` and `security.test.ts` |

The engine (`simulate.ts`, `suggest.ts`, `validate.ts`, `score.ts`, `goals.ts`, `packets.ts`, `machine.ts`)
is plain TypeScript with no React or DOM, so it is covered by unit tests: a node dying, ASG spreading the
load, CloudFront and ElastiCache offload, uptime, the computed suggestion, validation, scores, the state
machine and the packet rules (at most 120 on screen, piling up at a dead node). `scenarios.test.ts` runs
every level through the engine: one design must pass all of its goals within budget, and the obvious
too-simple design must fail (for example level 7 without CloudFront, where the ALB itself dies).

### Accessibility and performance

- **List editor = canvas.** Everything the canvas does (add, auto scaling, connect, disconnect, remove)
  works from forms with the keyboard. The switch sits at the top of the BUILD step, and screens
  narrower than 768 px start in the list editor.
- **Reduced motion.** With `prefers-reduced-motion: reduce` the run is shown at once as a table of every
  step; no canvas and no packets are drawn at all.
- Node state is always written out ("ร้อน · CPU 94%", "ล่ม"), never colour alone. Key events are announced
  through an `aria-live="polite"` region, for example "t3.small ล่มที่ 1,600 req/s". Nothing flashes:
  the only looping motion is the banner's slow brick bob and sparkle (one cycle every few seconds, far
  below 3 per second, and still with reduced motion). Every control has a visible `:focus-visible` outline.
- **Loading.** Opening `/sandbox` directly loads only React and the sandbox, not the study site
  (`src/main.tsx` picks the entry). React Flow is a separate chunk loaded when the canvas first appears,
  and the packet layer is one `<canvas>` with one `requestAnimationFrame` loop that stops when you leave
  the SIMULATE step.

Lighthouse (production build, `vite preview`, Microsoft Edge headless, Lighthouse 12). Measured on the
first version of the sandbox, before the light redesign and the learning path; run it again before
relying on these numbers:

| Page | Performance | Accessibility |
| --- | :-: | :-: |
| `/sandbox`, mobile preset | 98 | 100 |
| `/sandbox`, desktop preset | 100 | 100 |

### Assumptions

The brief said to decide unclear points and list them here instead of asking.

1. **Framework.** The brief names Next.js App Router. This site is a Vite + React Router SPA, so the
   sandbox is a lazily loaded route at `/sandbox` instead of `app/sandbox/page.tsx`, and `next/dynamic` with
   `ssr: false` becomes `React.lazy` (there is no server rendering here anyway). Files keep the brief's
   names under `src/`.
2. **Graph library.** React Flow is the current `@xyflow/react` 12 package (the old `reactflow` name is
   deprecated).
3. **Where traffic enters.** Traffic enters at every node that nothing points to and that points somewhere
   (normally Route 53 or CloudFront). A design with no connections still receives traffic at each node,
   split evenly. Traffic leaving a node is split evenly between its outgoing connections, and traffic
   arriving from several nodes is added up.
4. **Uptime.** The brief's formula `1 − stuck load / peak` is applied to **real requests per second**,
   because rule 6 divides the load by the ASG max before the next node. Using the divided number would
   report, for example, 95% uptime while every request is stuck in front of a dead database. Uptime is
   measured at the peak step; a design that only fails part-way through still fails at the peak, because
   traffic only goes up.
5. **Bottleneck.** When several nodes die, the bottleneck is the one that loses the most requests at the
   peak. `deadAt` records the first rate at which each node died, which is the number the post-mortem
   quotes ("ล่มที่ 1,600 req/s").
6. **Offload and ASG.** CDN and cache offload reduce real requests too (the absorbed share is served,
   not lost). Rule 6 (`load /= asg.max`) is applied exactly as written; it makes everything behind an
   ASG see the per-instance load.
7. **Lambda cold start.** The 800 ms is shown as an extra latency on the first request of every step. It
   does not change utilisation or uptime.
8. **Users lost** is `(1 − uptime/100) × peak_rps × 60 × 0.46`, rounded: one minute of the peak at a 46%
   conversion, as in the brief. Revenue lost is that × ฿650.
9. **Suggestion.** The engine tries, on copies of the graph, up to three changes in a row: ALB + ASG(2–6)
   for an EC2 not behind an ALB, ASG(2–6) for one that is, a larger ASG max (6 → 10 → 20), a larger instance
   (micro → small → large), adding CloudFront, and adding ElastiCache between compute and database. It picks
   the cheapest design with the fewest changes that survives the peak with no node "hot", falls back to the
   cheapest that merely survives, then to the biggest uptime gain, and otherwise shows none. The text and
   the cost difference are built from that result. For the brief's example (Route 53 → t3.small → RDS
   Single) the engine says **+$37/month**, not the +$38 in the brief: ALB $22 + a second t3.small $15 =
   $37 with the given prices. The test asserts the computed number.
10. **Single points of failure** (used in Resilience): an EC2 without ASG or a single-AZ RDS whose removal
    cuts every path from the entry to the database. Managed services (Route 53, CloudFront, ALB, Lambda,
    DynamoDB, ElastiCache, RDS Multi-AZ) count as already redundant. Resilience is uptime − 10 points per
    single point of failure, between 0 and 100.
11. **Cost score** counts a $0 design as 100. All three scores are clamped to 0–100 and rounded.
12. **Scenarios.** The brief had one scenario; on request the sandbox now has a learning path of eight
    (`src/lib/sandbox/scenarios.ts`), each teaching one idea: 1 first site (request path, do not overbuild),
    2 load balancer + Auto Scaling, 3 high availability (no single point of failure), 4 Flash Sale (the
    brief's own: $180, peak 4,000 req/s), 5 cache, 6 serverless (Lambda + DynamoDB), 7 CDN (even the ALB has
    a limit), 8 a final level that needs everything. A level is passed when the run survives the peak, stays
    within budget and, for levels 3 and 8, has no single point of failure (`goals.ts`). Passed levels are
    kept in localStorage (`cloud-junior-sandbox-progress`). `scenarios.test.ts` checks with the real engine
    that every level has a design that passes and that the obvious too-simple design fails. The downtime
    line is shown in the brief only; it is expressed through the goals, not scored on its own.
    **Service tour.** Levels 9–14 were added on request so the learner meets every service. The sandbox
    went from 11 to 18 services (new: NLB, API Gateway, S3, EFS, Aurora, SQS, SNS). Their numbers are made
    up like the rest (NLB 200,000 req/s $24; API Gateway 10,000 $14; S3 100,000 $3; EFS 6,000 $30; Aurora
    4,500 $120; SQS and SNS 1,000,000 $4 and $2). EBS was left out because "requests per second" does not
    describe a disk well. Services with no request capacity to simulate (IAM, KMS, CloudTrail and the like)
    are not in the sandbox. New rules: **SNS fans out**, so every outgoing connection gets the full load
    (requests are still split for uptime so nobody counts twice), which is why one small target can die;
    **SQS defers** half of a burst (`offload` 0.5) and loses nothing; **storage** (S3, EFS) counts as a
    destination like a database in the warnings and in single-point-of-failure checks; **NLB** counts as
    a load balancer, like ALB. A required service only counts when traffic reaches it at the peak.
    `tours.test.ts` runs a designed passing graph for every tour and checks that dropping any required
    service fails its goal.
    **Attack traffic and security services.** Levels 23–28 were added on request. Five services were added:
    WAF (cap 200,000 req/s, $8), Shield (1,000,000, $30, priced like Shield Advanced), Cognito (60,000, $12),
    KMS (10,000, $1) and Secrets Manager (10,000, $2). A scenario can say that a share of its requests is an
    attack, of one kind: **volumetric** (a flood) or **application** (bots, junk requests that look real).
    WAF, Shield and Cognito are in-line filters that remove part of the attack of each kind: WAF stops 90% of
    application and 30% of volumetric, Shield 90% of volumetric and 10% of application, Cognito 80% of
    application (requests with no identity). The numbers are made up. Filtering happens after a node's own
    capacity check, so a filter can die from the flood it was meant to stop. Attack traffic follows the same
    paths and is absorbed by CloudFront and ElastiCache like any traffic. **Uptime and "users lost" count
    real users only**: attack requests that die are not lost customers, but a node that dies from them still
    fails the "survive" goal. KMS and Secrets Manager have no filtering; like S3 or a cache they are leaf
    services the app calls, with a quota (the design is simplified: in real life they are called by the
    services, not placed on the request path). IAM, CloudTrail and GuardDuty are still not in the sandbox,
    because they have no request capacity to simulate. When an attack kills a design, the suggestion also
    tries WAF, Shield or Cognito that fit the kind of attack. `security.test.ts` runs a passing and a failing
    design for every level.
13. **Connections** can not point back to an earlier node (no loops), to the node itself, or twice to the
    same node: traffic only flows forwards.
14. **ASG limits.** min and max are whole numbers from 1 to 20, and max is never below min. Only compute
    services (EC2 and Lambda) can scale.
15. **Icons.** The spec table keeps its emoji in `icon`, but the UI draws SVG icons instead, so they look
    the same on every device (this site already replaced emoji everywhere else).
16. **Fonts.** The sandbox uses the site's Prompt font (with Noto Sans Thai as fallback) instead of the
    Inter / JetBrains Mono in the brief, so it looks like the rest of CLOUD JUNIOR and loads no extra
    fonts. Changing numbers keep `font-variant-numeric: tabular-nums`, so they still do not jiggle.
17. **Packet speed.** Packets per connection rise with traffic (about 1 to 16 a second) up to the 120 on
    screen limit; a packet takes 0.9 s to cross. The numbers are visual only.
18. **Language.** The sandbox was first written in Thai, as the brief says, and now follows the site's EN/TH
    choice (English by default, stored in `cloud-junior-lang`), with the same toggle at the top of the page.
    All words are in two languages: the level texts in `scenarioText.ts` (English) and `scenarios.ts` (Thai),
    the service cards and palette lines in `serviceText.ts` and `serviceGuide.ts`, and the screens through
    `tr(en, th)`. The engine functions that write sentences (`validate`, `goalsFor`, `describeStep`,
    `explainBottleneck`, `connect`) take a `lang` that defaults to Thai; the suggestion carries both `text`
    (Thai) and `textEn`. `i18n.test.ts` checks that no English text contains a Thai character, that every
    level and service has English words, and that the engine sentences follow the language. The sandbox still
    mounts without the router, with only the small language provider added. The baht sign in the lost revenue
    figure is kept in both languages.
19. **Look.** The brief's dark tokens (`--bg:#0B1120` …) were replaced, on request, by the site's own
    design: the sky background with clouds, white cards with a pale-blue outline and solid shadow, orange
    "game" buttons, and the purple Exam Prepper banner for the page header. The token names are kept in
    `sandbox.css` (scoped to `.sandbox-root`) with light values. State colours keep their meaning (green
    ok, amber warm, red hot, dashed grey dead), with darker text shades so words pass contrast on white.
20. **Lighthouse.** Measured locally against the production build (numbers above). The live site on Vercel
    may differ with network conditions.
