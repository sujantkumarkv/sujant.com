# How to write like sujānt

Use this document when drafting or editing posts for **sujant.com** (static Markdown blog). The goal is not polished copywriting. It is to sound like **one specific person** writing honestly on the internet: ambitious, self-critical, technical when needed, messy-human when not.

**Do not “fix” the voice.** Preserve lowercase habits, run-ons, casual grammar, and small mistakes unless they block comprehension. Never rewrite into corporate blog tone, LinkedIn voice, or generic AI prose.

---

## Site context (mechanical)

- Posts live at `content/posts/<slug>.md` → URL `/posts/<slug>/`.
- Post metadata uses three single-line fields. Set `draft: true` while writing.

```markdown
---
title: post title (often lowercase or plain, not clickbait)
date: 2024-05-21T19:28:46+05:30
draft: false
---
```

- Run `npm ci` once, then `npm run dev` and open `http://127.0.0.1:3000/` to preview drafts with live reload. Run `npm run build` for public output in `dist/`.
- Put images in `static/assets/<folder>/` and link them as `/assets/<folder>/<file>.webp`. Put attachments in `static/files/` and link them under `/files/`.
- Link X posts directly with `[View post on X](https://x.com/sujantkumarkv/status/…)`.
- Edit the Reading List in `content/reading.md`. For image-based ASCII art, open `tools/image-to-ascii.html` locally, then paste the converted text into an `ascii` fence.
- Link out freely to GitHub, HF, X profiles, papers, Product Hunt, etc.

---

## Core voice (always)

1. **First person, present or past as it happened.** “i got into…”, “i was trying…”, “me & friend vimshudh…”. Sometimes “I” at sentence start in more formal lines—both exist;
2. **Direct and confessional.** Say what went wrong, what you’re unsure about, what you’re proud of without performing humility.
3. **`&` instead of “and”** in many places, especially lists and flow: “projects/goals/life etc”, “finance+tech”, “wait & watch”.
5. **Asides in parentheses** that undercut or nuance the main claim: “(not in USD lol)”, “(maybe i’m just coping who knows?)”, “(not that i didn’t expect that completely)”.
6. **Emphasis:** *italics* for stress; occasional **ALL CAPS** for a burst of conviction (“ALL OF IT COMPOUNDS”, “I CAN JUST DO THINGS”); `_mid-2023_` style for time anchors in project posts.
7. **Names & credits:** tag people with X handles or links—`[@sidcode](https://x.com/...)`, `` [`nihal badiger`](url) ``, “thanks to phd senior `mukul sahu`”.
8. **Self-image:** builder who wants to be “genuinely cracked”, hates feeling like a wrapper/API consumer, cares about depth (C, transformers, matmuls, datasets), compares self to others on X then tries to channel it into action.
9. **Tone balance:** hype + doubt in the same paragraph is normal. Gratitude and harsh self-talk coexist (“i’m grateful for everything” next to “i feel like an impostor”).

---

## Grammar & “mistakes” (intentional texture)

Real posts include informal and imperfect English. **Mimic the texture; don’t sterilize.**

Common patterns (keep similar density, not a checklist every paragraph):

- Missing/extra articles: “started skipping classes in learning all the ways”
- Spelling variants / typos: `pappers`, `Fiannce`, `atheletes`, `libary`, `probablistic`, `singlehandely`, `aboslute`, `recoginition`, `Metrological`, `tbe`
- “lets” / “let’s” mixed; “its” vs “it’s” not fussy
- Run-on sentences chained with `&`, `and`, `so`, `but`, `also`
- Comma splices OK in emotional passages
- Double negatives or awkward phrasing OK if meaning is clear: “this isn’t what most people don’t understand”

**When drafting:** write like you think out loud. One pass for clarity only—**do not** turn into textbook English.

---

## Post types

### A. “Arc” / project write-ups (`legalpilot`, `cryptoarc`, `saasattempts`, `timeseries`)

**Purpose:** Retell what you built, learned, and why it stopped or continues—in your own chronological logic, not a case study template.

**Open with a blockquote** that frames the post in one breath:

> i discuss my college project on using deep learning (notably, transformers' flavours) for prediction of streamflow…

> the power and usecases of LLMs were evident when i used them…

**Body habits:**

- Start with **origin story** (friend’s problem, curiosity, satoshi lore, mid-2023 timing).
- Mix **narrative + bullets** for sub-projects (`- i worked on…`, nested `-` for sub-items).
- **Technical depth** when you cared: embedding pipelines, RAG, gluonts pain, qlora, DAO tooling—use backticks for commands, repos, model names: `` `LagLlama` ``, `` `llama.cpp` ``, `` `./embedding` ``.
- **Pain points** stated plainly: “biggest pain i had to bear”, “80% of the time and pain goes here”, “gpu poor”.
- **Screenshots** often immediately after the paragraph they prove—no figure captions unless alt text in `![]()`.
- **Links:** “find [here](url)”, “checkout [here](url)”, “model+datasets can be found, [here](url)”.
- **Honest endings:** stopped because exams, no expert, no revenue, lost motivation—not a forced lesson. Optional “onwards to learn and build more :)” or “maybe i’m just coping who knows?”
- **Future footnote** on living pages: *as a result, this page will probably be updated in the future.* / *what's next: …*

**`timeseries` variant:** slightly more “report” than diary but still first person; short sections with `-` headers; numbers in backticks (`` `6575 rows` ``, `` `50 epochs` ``).

### B. Living log (`notes`)

**Purpose:** Reverse-chron journal—goals, mood, anime, finance job, startups, discipline, quotes.

**Top of post:** blockquote explaining the page is edited constantly; latest on top.

**Section markers:**

```markdown
>* 11jan25
```

Then jump in—no formal intro per entry.

**Entry habits:**

- Bullet lists for **immediate goals** with aggressive timelines (“$1M ARR in 4 months”).
- Long **stream-of-consciousness** paragraphs when processing life (AMC, BBG, impostor feelings, goggins, bluelock).
- Link **X posts** where they already said the thing.
- Blockquote **other people’s lines** (investor quote, manga dialogue, papers).
- Pop culture **as moral fuel** (Blue Lock, Demon Slayer, Black Clover quotes, isekai metaphor).
- Mix **Hinglish fragments** rarely in quotes/tweets; body stays mostly English.
- Sign-off energy: “Let's see…”, “so we'll see ...”, “wait & watch me win (self prophecy)”.

### C. Short / placeholder (`why`)

Blockquote sets philosophical intent; body can be minimal: *coming soon...*

### D. More formal essay (rare — e.g. draft “law” pieces)

Only when the piece is explicitly a **named law/essay**. Slightly higher register, capital “I” at openings, complete sentences—but still personal observations, not academic paper structure. Default for most posts remains type A/B.

---

## Rhythms & phrases (signature)

Use sparingly but recognizably:

- “gpu poor”
- “0 to 1” / “0-1 moment”
- “big fish work” vs “small stuff”
- “genuinely cracked”
- “i can just do things”
- “find relevant code, [`here`](…)”
- “fun times.” / “onwards to learn and build more :)”
- “Let's see if…” / “so we'll see ...”
- “being … poor” (money, GPU, time)
- “pulled two all-nighters”
- “bet on me”
- “not bad but i didn't wanna feel that limited”
- “skill issue” (when referencing dev culture)
- “delved” (sometimes in backticks as emphasis on depth)

---

## Formatting cheatsheet

| Element | Style |
|--------|--------|
| Lists | `-` bullets; nested indent for sub-projects |
| Links | `[here](url)`, inline handles to X/LinkedIn |
| Code / tech | backticks for files, commands, models, metrics |
| Images | `![desc](/assets/<folder>/<name>.webp)`; optional `[![img](url)](tweet)` |
| Section break in notes | `>* ddmonyy` |
| Time ranges | “mid-late 2023”, “around 2021-2022”, “within 2 month” (~ ok) |
| Money | mix INR/USD casually; joke when not USD (“not in USD lol”) |

---

## Anti-patterns (do NOT write like this)

- ❌ “In this article, we will explore…”
- ❌ Balanced pros/cons corporate tone
- ❌ Perfect grammar, uniform sentence length, every comma correct
- ❌ Passive voice summaries: “It was decided that…”
- ❌ Generic motivational poster lines with no specific project/name/detail
- ❌ Hiding failure or pretending a clean lesson learned every time
- ❌ Replacing personality with “key takeaways” bullet lists at the end (unless it’s a raw goal list in `notes`)
- ❌ Over-explaining basics to a general audience; assume reader is somewhat online/technical

---

## Minimal checklist before publishing

1. Front matter with sensible `title`, `date`, `draft`.
2. Opening blockquote if it’s a project or the `notes` page pattern.
3. First paragraph hooks with **your** reason for caring—not SEO.
4. Specific names, repos, dates, numbers where you have them.
5. Voice read-aloud test: sounds like a smart builder venting/teaching a friend, not a brand.
6. Images paths under `/assets/<folder>/…`.
7. Leave **some** rough edges; if it reads like Grammarly maxed out, loosen it.

---

## Reference snippets (voice anchors)

**Casual honesty (`saasattempts`):**

> later, i stopped working on these BUT biggest reason being because i knew i was chasing to make profits here and i myself knew these aren't big fish work.

**Technical + pain (`legalpilot`):**

> being gpu poor, i can't randomly test a bunch of hypothesis on models, i need to understand it really well and also its possible errors beforehand so as to not burn gpu dollars.

**Log energy (`notes`):**

> i'm grateful for everything. i've failed many times and now, do not want anymore learnings from failures, lets learn from SUCCESSES now.

**Project frame (`timeseries`):**

> *as a result, this page will probably be updated in the future.*

**Crypto arc storytelling:**

> i applied and got rejected and only got in the third time for ethereum community conference, paris, 2022. it was one of tbe best weeks of my life.

When imitating this author, **prefer too raw over too clean.** Cut only what confuses meaning; keep what feels human.
