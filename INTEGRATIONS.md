# Integrations not built yet (need your go-ahead)

These send things or act in your name, so they wait for an explicit yes.

| Integration | What it would do | What it needs |
|---|---|---|
| Auto-applier | Fill and submit applications (Handshake, Workday, Greenhouse, Lever) | Your accounts and sign-ins, a master resume + answers bank, a rule for what it may submit without asking (recommend: never submit, only pre-fill and queue for your review), and each site's terms allow it (many forbid bots) |
| Email (Gmail) | Read recruiter and club emails into Today; draft follow-ups | Gmail connector or OAuth with read + draft scope; sending only after you approve each message |
| Google Calendar | Put plan sessions on your real calendar and read your classes | Calendar connector or OAuth; which calendar to write to |
| LinkedIn | Track alumni and coffee-chat outreach | LinkedIn has no public API for this and bans automation, so: manual tracker + message drafts you send yourself |
| Indeed / Handshake jobs | Pull fresh postings into Opportunities and score them | Handshake via your Rutgers login (no public API); Indeed's public API is closed, so postings would come from a scraper or a jobs API with a key |
| Rutgers sources (getINVOLVED, RBS events) | Keep clubs/events current | Periodic re-run of the research, or a scraper for getINVOLVED (public pages) |
