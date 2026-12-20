# Career Ledger

A career path planner built for one person starting from behind. It scores your profile, rates every
opportunity by **effort, chance of success and return**, tells you how many weeks of prep make the
ratio good, lets you "buy" a target resume that rebuilds your schedule, and runs your day like a butler.
Points and a growing skyline make progress satisfying. Nothing is ever taken away for a missed day.

```
npm start        # http://localhost:3000  (Node 22+, no dependencies)
npm test         # model, data and briefing tests
```
Open `/sound-test.html` to audition the sounds.

## How it works
- **Profile** (`public/js/data/profile.js`): six 0–100 scores: communication, finance, technical,
  experience, network, academics (from GPA). Most are placeholders until the transcript and the mock
  firm interview arrive. Import results on the Profile tab or call
  `careerLedger.importAssessment({ skills: { communication: 31 }, gpa: 2.84, source: 'mock-interview' })`.
- **Opportunities** (`public/js/data/opportunities.js`): loaded from `rutgers-opportunities.json`
  (Rutgers research, checked 2026-12-20: 32 clubs/programs/events/skill builders + 15 postings).
  Sourced facts and estimates are kept apart; the mapping from research difficulty to skill bars is mine.
- **Ratio model** (`public/js/model.js`): success = product of per-skill sigmoids against each
  requirement (published GPA floors are hard walls); effort = hours inflated by social stress when
  communication is low; ratio = return × success × effort factor (0–100, "good" ≥ 20). `weeksToGood`
  simulates weekly prep with diminishing returns. All constants are in `TUNING` and are judgment calls.
- **Paths** (`public/js/data/paths.js`): IB, Corporate Finance, Consulting, Software. Each has a week-by-week
  plan and a sample resume whose bullets are tied to tasks. Buying a resume schedules its tasks; removing a
  bullet removes the tasks behind it; adding a bullet adds a "make it true" task.
- **Today** (`public/js/briefing.js`): fixed classes + this week's plan sessions placed into free time,
  the best-ratio thing you are not doing yet, and "not yet" notes for high-return things that would go
  badly today (with weeks of prep needed).
- **Points & skyline**: sessions +10, finishing a task +60, an opportunity +40, adopting a resume +120.
  Every 100 points raises a building. Points never go down.
- **Sound** (`public/js/sound.js`): all original, synthesized with Web Audio (paper taps, pencil checks,
  rubber stamp, brass coin run, music-box level-up). No audio files. Farflung's sounds were not used:
  no license or credits for them could be found.

State lives in `localStorage` (`cp.state.v1`). Not built on purpose: see `INTEGRATIONS.md`.
