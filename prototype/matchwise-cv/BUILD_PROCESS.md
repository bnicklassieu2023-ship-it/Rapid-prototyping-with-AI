# MatchWise: how the prototype was built

> **For the Claude Code agent reading this:** this file describes how the MatchWise prototype was built, step by step. Use it to set up a GitHub repository that shows the build process for a class assignment (IE University, Rapid Prototyping with AI, Group 3). Instructions for you are in the last section, "Instructions for the agent".

- **Live prototype:** https://matchwise-rio-efba.vercel.app
- **Course:** Rapid Prototyping with AI, IE University
- **Team:** Group 3
- **Built with:** Claude (agentic mode) working from the team's briefs and Canva deck, with Rio giving feedback after each round
- **Stack:** static site in plain HTML, CSS and JavaScript (no framework, no backend), deployed on Vercel

---

## 1. What MatchWise is

MatchWise is a job-matching tool for US students and recent graduates. Its tagline is "Less searching. More relevant opportunities."

1. **Add your CV.** The browser reads it on your device, never uploads it, and removes personal details.
2. **Get an AI report.** Each task in the CV is labelled as one of three types:
   - **High automation exposure:** AI can already do most of this task.
   - **AI-augmented:** AI speeds it up, but you stay in charge.
   - **Human-led:** depends on people, presence and judgement.
3. **Get up to 10 checked jobs.** Each job has a working link and an open deadline, and says why it fits and what is unclear. The visa wording is quoted straight from the employer.

**Product rules that came from the briefs:**
- No paid or sponsored placement.
- At most 10 jobs, never an endless feed.
- If nothing fits, say so.
- Never apply on the user's behalf.

**Honesty rules for the prototype:**
- All jobs are demo data with fictional employers.
- There is no fake checkout and there are no fake testimonials.
- Price is shown only as "Pilot at IE: free. Planned price after the pilot: 4.99 USD once."
- Only real evidence numbers from the team's research are used:
  - 14/21 students trust a tool more when it explains why a job fits.
  - 16/21 would use it free through their university.
  - 7 of 12 hand-checked postings were unusable (5 dead links, 2 with no deadline).
  - 19/19 automated tests pass.
  - 13/13 hand-checked postings are correct, with labels not yet confirmed by a person.

---

## 2. Inputs the build started from

| Input | What it gave the build |
|---|---|
| MatchWise prototype brief | Product scope, user flows, rules, evidence numbers |
| Tessera-mechanics brief | How the CV scanner should behave: upload the CV only, then get a line-by-line AI exposure report |
| Group 3 Canva deck | Visual identity: near-black background `#010307`, ice-cyan ink `#CFFBFF` / `#D2FDFF`, accent blue `#2E6BE6`, condensed display type (Antonio), Saira labels, Open Sans body, JetBrains Mono details, frames with corner handles, a "selection box + cursor" hero motif |
| tessera-taskmap.vercel.app | Reference for the CV scanner experience and the method page |

---

## 3. Architecture

```
matchwise/
├── index.html    # Shell: header, nav, <main>, footer; loads CSS and JS in order
├── styles.css    # Design tokens from the Canva deck + base components (frames, pills, buttons, job cards, scan paper)
├── extra.css     # v2 components: CV chip, dropzone, AI category pills, share bar, report rows, refine panel
├── v3.css        # v3 readability pass: bigger type, brighter muted text, simple layout helpers
├── data.js       # Fields, cities, years, skills, verbatim visa quotes, 41 core demo postings + deterministic filler
├── data2.js      # 24 extra demo postings (graduate roles and internships)
├── ai.js         # 48-task AI exposure library + keyword matcher
├── cv.js         # CV reading (PDF/DOCX/TXT) + rule-based parser + 3 fictional example CVs
└── app.js        # Router, state, views, jobs engine, events
```

### Key design decisions

- **Single-page app with hash routing:** `#/`, `#/scan`, `#/jobs`, `#/explore`, `#/method`. There is no build step, so it deploys as plain static files.
- **Privacy by design:** the CV is read in the browser.
  - PDFs use pdf.js 4.4.168, loaded on demand from jsDelivr, with unpkg as a fallback.
  - `.docx` files use mammoth 1.8.0.
  - Nothing is sent to a server.
  - State is kept in `sessionStorage` (key `mw2`) and disappears when the tab closes. A "Remove my CV" button clears it at once.
- **Rules, not a model:** both the AI labels and the job matching are deterministic and explainable, which matches the "How we check" promise.
- **Event delegation:** every button carries `data-act="..."`, and one click handler routes them. `render()` redraws `<main>`.

### The CV parser (`cv.js`)

1. It joins wrapped lines and detects section headings in English and Spanish.
2. It sets aside personal data and never uses it: contact details, home address, date of birth, nationality, gender, marital status, photo and name.
3. Its **work lines** are the bullet points under Experience or Projects. Role and date lines are skipped.
4. It infers the following, all of which the user can edit afterwards:
   - **Field:** from the degree, or from the work history if the degree does not map to a field.
   - **Class year:** from the graduation date, an expected date, a date range or class words.
   - **Skills, US cities and languages.**

### The AI exposure matcher (`ai.js`)

- **Task library:** 48 common entry-level tasks, each labelled by the team: 18 high automation exposure, 16 AI-augmented and 14 human-led.
- **Scoring:**
  - A full phrase match adds 2.2 points.
  - A word-prefix match adds 1.2 points, or 1.8 if the word is in the first two words.
- **Match strength:** close (3 or more points), approximate (1.5 or more), or none. Lines with no match are shown but not counted.
- **Corrections:** each line offers two alternative tasks. A "Wrong match?" chip lets the user fix it.
- **Shares:** the percentages are rounded so they always add up to 100.

### The jobs engine (`app.js` → `run()`)

The engine works like a funnel. Each stage records how many postings it removed, which drives the "What we left out" panel and the "nothing fits" screen.

```
found → real single job page → link works → deadline not passed → field (+ related fields)
      → places → class year → role type → visa (only if sponsorship is needed or the user is unsure)
```

- **Ranking:** surviving postings are ranked by weighted priorities: skills overlap, location, pay, learning and company size.
- **Shortlist:** the top 10 are kept and 5 are shown first.
- **Fit labels:** each job is labelled Strong fit, Good fit or Possible fit.

---

## 4. Build timeline (iterations)

Each round started from a request by Rio, the team member driving the build. The real requests are quoted (lightly cleaned) so the process is visible.

### Round 1: first launch-ready prototype

> "Make a ready to launch prototype (publicly available) and make it a similar design to this [Canva deck] all throughout, use same colors, fonts, everything, very important, add a CV scanner like in Tessera."

- Read both briefs and the Canva deck, then pulled the design tokens and type system out of the deck.
- Built the shell, design system (`styles.css`), demo data (`data.js`) and the first jobs engine with the stage funnel and the "what we left out" panel.
- Built the job cards with:
  - a why-it-fits line
  - a what-is-unclear line
  - a deadline ring
  - the visa quote in the employer's own words
  - Fits me / Not for me marking
  - a fit-rate gauge
- Added a first CV scanner, the Explore page with compare-two, and the Method page.
- Deployed to Vercel and turned off deployment protection so the site is public.
- **Bugs fixed:**
  - The first deploy was missing two JS files.
  - Sections had no side padding on mobile.
  - An icon was oversized.

### Round 2: make the CV scanner work like Tessera's

> "Just do it the same as Tessera: you add the CV and you don't have to add any other information… give me the suggestions of what parts of my jobs might be taken over by AI, which ones might not… ask for the CV in the beginning without blocking the rest of the site… every single page works 100%… I tried to upload my CV and there were a bunch of questions and it didn't let me load anything."

- **Root cause of the bug:** the "Continue" button stayed disabled until every guessed value was confirmed.
- **Fix:** the scan now goes straight to the report, and the values can be edited afterwards.
- Wrote `ai.js` with the 48-task library and the keyword matcher.
- Rewrote `cv.js`:
  - real PDF, DOCX and TXT reading
  - a clear error for `.doc` / `.pages` / `.odt` / `.rtf` files
  - English and Spanish headings
  - personal data removed
- Added the animated scanning screen: the CV appears as a sheet of paper, and lines highlight as they are matched.
- Added the report page: share cards, line-by-line rows, alternative matches, advice cards and a "your job search, from this CV" panel.
- Made the CV the starting point:
  - The home hero has a drop zone.
  - The header has an "Add CV" chip.
  - Every page reuses what was read from the CV.
  - "No CV? Answer 4 questions" is kept as a fallback.
- Added `data2.js` with 24 more graduate roles and internships so real CVs get a full shortlist.
- **Bugs fixed:**
  - Duplicate visa note
  - Cramped example row on mobile
  - CV chip wrapping
  - Tabs overflowing
  - A blank-looking first screen during the view transition (the first route now renders without a transition)

### Round 3: professional label names

> "Label in between AI assisted, at risk of AI takeover and mostly human, but find more professional names."

| Before | After | One-line meaning |
|---|---|---|
| At risk of AI takeover | **High automation exposure** | AI can already do most of this task |
| AI assisted | **AI-augmented** | AI speeds it up, you stay in charge |
| Mostly human | **Human-led** | Depends on people, presence and judgement |

### Round 4: simpler, clearer, less text

> "Make the layout on each and every side easier to understand, the written parts clearer and either eliminate the parts that are thin and super tiny or make them as big as the rest. Overall, less text and a more straightforward user experience."

- Added `v3.css`:
  - Body text is 16px.
  - Labels, chips, buttons and job details are larger.
  - Muted text is brighter.
  - New layout helpers: `.narrow`, `.page-hd`, `.foot-note`, `.rules-list`.
- Removed the thin second lines in headings, the tiny grey notes, the keyboard hints and the receipt/ID lines.
- Rewrote every view in `app.js`:
  - **Home:** a tagline, one sentence and the CV box, then 3 steps, 4 stats, 5 FAQs and a CTA. The paths and worked-example sections were cut.
  - **Scan:** one narrow column.
  - **Report:** three big percentage cards, task-by-task rows, three advice cards and one "Next" panel, with "Edit what we found" folded away.
  - **Jobs:** "10 jobs for you", a visa question, "Change my search" folded away, cleaner cards, and "What we left out" moved below the cards.
  - **How we check:** 3 panels, the three labels with examples, 7 plain rules, one test example and 2 stats.

---

## 5. Testing

- **Playwright end-to-end script** (Python, headless Chromium), run against `localhost` first and then against the live URL after every deploy. It covers:
  - A one-column PDF CV: 9 work lines, split 33% / 22% / 45%.
  - A two-column PDF: 6 lines.
  - A Word `.docx`: 3 lines.
  - Pasted text.
  - A `.doc` file, which should show a friendly error.
  - All three example CVs: Student, Recent graduate and International student.
  - The 4-question fallback.
  - Demo 1, a full shortlist, and Demo 2, "nothing fits" (press **D** to switch).
  - Explore compare, a reload that keeps the CV, the mobile viewport and light mode.
  - **Pass condition:** zero console errors.
- **Node parser test:** runs `cv.js` on sample CV text to check the work lines and the set-aside categories.
- **Visual review:** screenshots of each page at desktop and mobile size are checked after every change.

---

## 6. Deployment

- **Host:** Vercel project `matchwise`, deployed straight from the static files with no build step.
- **Public access:** Vercel's SSO deployment protection was turned off so classmates and graders can open it.
- **Updates:** each round was redeployed to production and re-tested live.

---

## 7. What is honest about this prototype (limits)

- All jobs are **demo data** from fictional employers. "Open the posting" shows a demo message.
- The AI labels are the **team's estimates** based on published research, not a prediction for any one person.
- The parser is rule-based, so unusual CV layouts may produce fewer work lines. Pasting the text is the fallback.
- Nothing is stored on a server, so there are no accounts and no history between sessions.

---

## Instructions for the agent

Goal: turn this prototype into a GitHub repository whose **history shows the build process**, for a class assignment.

1. **Get the source.** Ask the user for the project folder with the 9 files listed in section 3, or download them from the live site: `index.html`, `styles.css`, `extra.css`, `v3.css`, `data.js`, `data2.js`, `ai.js`, `cv.js`, `app.js`. Do not change their contents.
2. **Create the repo** (for example `matchwise-prototype`). Ask the user whether it should be public or private before creating it.
3. **Recreate the process as commits.** Only the final versions of the files exist. Be transparent: say in the README that the commits are staged reconstructions of the rounds in section 4, not the original moment-by-moment history. Suggested commits:
   1. `docs: add briefs summary and design tokens from Canva deck` (add `docs/BUILD_PROCESS.md`, this file)
   2. `feat: static shell, design system and demo job data` (`index.html`, `styles.css`, `data.js`)
   3. `feat: jobs engine with check funnel, explore and method pages` (`app.js`)
   4. `feat: Tessera-style CV scanner, AI exposure matcher, more demo jobs` (`cv.js`, `ai.js`, `data2.js`, `extra.css`)
   5. `fix: scan no longer blocked by confirmations; professional AI label names`
   6. `style: v3 readability pass, bigger type, less text, simpler pages` (`v3.css`)
4. **Write a README.md** with:
   - the one-line pitch and the live link
   - the "How it works" steps
   - the tech stack
   - how to run it locally: `python3 -m http.server 8000` in the folder, then open `http://localhost:8000`
   - the team (Group 3, IE University)
   - a "Built with AI" section pointing to `docs/BUILD_PROCESS.md`
   - the limits from section 7
5. **Optional, if the user wants it:**
   - Open one GitHub Issue per round in section 4, using the quoted request as the issue text, and close each one with the matching commit.
   - Add screenshots of each page in `docs/screenshots/`.
   - Link the Vercel deployment in the repo's "About" box.
6. **Writing style for anything you add:** plain, short sentences, no em dashes, only the real numbers listed in section 1, and always say that the jobs are demo data.
7. Do not push, create the repo or make it public without the user's go-ahead.
