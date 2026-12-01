# MatchWise with the CV scanner (version 2, built by Rio)

**Live prototype:** https://matchwise-rio-efba.vercel.app

This is the version we demo in the final presentation. It sits next to the first build in [../matchwise](../matchwise/README.md), which reads 15 live US job boards and is kept as the record of the answer key and the rule checks.

## What it does

1. **Add your CV.** The browser reads it on your device. Nothing is uploaded, and personal details (name, contact, date of birth, nationality, photo) are set aside and never used.
2. **Get an AI report.** Each task in the CV gets one of three labels: **High automation exposure** (AI can already do most of it), **AI-augmented** (AI speeds it up, you stay in charge) or **Human-led** (depends on people, presence and judgement).
3. **Get up to 10 checked jobs.** Each has a working link, an open deadline, a reason why it fits, what is unclear, and the employer's visa wording quoted word for word.

No CV? Four questions do the same job. If nothing fits, MatchWise says so.

## How it was built

Four rounds, each started by a request from Rio and redeployed after testing. Full record: [BUILD_PROCESS.md](BUILD_PROCESS.md).

| Round | Request | Result |
|---|---|---|
| 1 | Launch-ready prototype in the deck's design, with a CV scanner | Shell, design system, jobs engine with a "what we left out" panel, first scanner, Vercel deploy |
| 2 | Scanner should work like Tessera: CV in, report out, no extra questions | Fixed the blocked "Continue" button, wrote the 48-task library and the PDF/DOCX/TXT reader |
| 3 | More professional label names | "At risk of AI takeover" became "High automation exposure", and so on |
| 4 | Less text, bigger type, simpler pages | `v3.css` readability pass, every view rewritten |
| 5 | After user testing: the report was too harsh for two testers | Exposure labels now follow more conservative sources. See [round 2](../../evidence-log/user-testing/round-2.md) |

Stack: plain HTML, CSS and JavaScript, no framework, no backend, deployed on Vercel. Rules, not a model: the AI labels and the job matching are both fixed, explainable rules.

## Run it locally

In the folder with the 9 files: `python3 -m http.server 8000`, then open http://localhost:8000.

## Honest limits

- The jobs are **demo data with fictional employers**. "Open the posting" shows a demo message. The live-board version is [../matchwise](../matchwise/README.md).
- The AI labels are the team's estimates from published research, not a forecast for any one person.
- Unusual CV layouts give fewer work lines. Pasting the text is the fallback.
- No accounts and nothing stored on a server.

## Still owed

- **The 9 source files** (`index.html`, `styles.css`, `extra.css`, `v3.css`, `data.js`, `data2.js`, `ai.js`, `cv.js`, `app.js`) are on Rio's Vercel account. Rio adds them to this folder unchanged.
- Rio confirms which sources the conservative exposure labels now use, and the commit or deploy where that changed.
