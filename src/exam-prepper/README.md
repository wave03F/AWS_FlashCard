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
├── types.ts              ExamQuestion type
└── questions/
    ├── clf/part-1..7.txt CLF-C02 questions (plain text, edit in any text editor)
    ├── clf.ts            loads the CLF .txt files
    ├── aif.ts            AIF-C01 questions (empty for now)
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
Date: 2026-11-23
```

- `Question <number>` must be the first line; the number becomes the id (`clf-012`).
- Options are `A.` to `H.`, in order.
- `Answer:` lists the correct letters. Multiple response: `Answer: B, D`.
- `Note:` and `Date:` (YYYY-MM-DD) are optional. `Date` drives "Last updated",
  "Use most recent questions" and chronological order.

To add a CLF question, append a block to `clf/part-7.txt` (or add a new
`part-8.txt` and import it in `clf.ts`). Run `npm test`: the test lists any
block with a missing answer, a bad letter or a duplicate number.

## Answer key

The CLF-C02 answers were written by the AI assistant, not taken from an
official key. Questions whose answer is uncertain, or that mention services
AWS has since retired (Snowmobile, CodeStar, Elastic Transcoder), carry a
`Note: Review: ...` line. Check those first.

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
