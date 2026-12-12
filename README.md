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

- **English and Thai.** English by default, toggle in the header; the choice is remembered.
- **No account needed.** Progress is stored in the browser's `localStorage`, separately per course.

| Course home | Topic page |
| --- | --- |
| ![Course home](docs/screenshots/course-home.png) | ![Topic page](docs/screenshots/topic-page.png) |

## Tech Stack

| Area | Technology |
| --- | --- |
| UI | React 19, React Router 6 |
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
