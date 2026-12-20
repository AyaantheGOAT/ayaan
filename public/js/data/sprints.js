// "Possible" resume lines: real projects and gigs Ayaan can make true fast.
// Each step is either 'claude' (Claude Code does it: copy the prompt into Claude Code) or 'you' (needs a human: a sign-up,
// a DM, a test, an interview answer). When every step is done, the line can be made real and slides into the resume.
// verifies: resume items/bullets this sprint makes true (his existing lines he can't back up yet).
// Placeholders in (parentheses) get filled with real numbers when the line goes on.

const P = (s) => s.trim().replace(/\n\s+/g, '\n');

export const SPRINTS = [
  {
    id: 'edgar', kind: 'Build', title: 'EDGAR-to-Excel Model Builder',
    hook: 'Type a ticker, get a 3-statement model, DCF and comps in Excel plus a written memo. You describe what you want, Claude Code builds it, you learn the finance it spits out. A finance tool with your name on it is the best line a finance student with your profile can have, and it feeds every other line below.',
    attrs: { hits: ['IB', 'Corp fin', 'AI / ops'], odds: 'Fully in your control', pay: 'Unpaid, but makes the next 3 lines easy', interview: 'You demo it live. Bankers remember that.' },
    section: 'proj', at: 0,
    item: { id: 'edgar', org: 'EDGAR-to-Excel Model Builder', role: 'Creator (built with Claude Code; SEC EDGAR data, Excel)', where: 'New Brunswick, NJ', dates: '(month year)', bullets: [
      { id: 'e1', text: 'Built a tool that turns any ticker\'s SEC 10-K data into a linked three-statement model, DCF and comparable-company analysis in Excel.' },
      { id: 'e2', text: 'Added an AI memo generator that summarizes margins, cash flow and valuation into a 1-page investment view; shared with (N) students in LIBOR and Scholars of Finance.' },
    ] },
    steps: [
      { id: 'edgar-1', who: 'claude', t: 'Scaffold the project and pull 10-K numbers from SEC EDGAR', h: 2, prompt: P(`
        Create a Python project "edgar-model". Use the free SEC EDGAR companyfacts API (https://data.sec.gov/api/xbrl/companyfacts/CIK##########.json,
        set a User-Agent header with a generic app name) to pull the last 5 fiscal years of income statement, balance sheet and cash flow line items for a ticker
        (map ticker to CIK with https://www.sec.gov/files/company_tickers.json). Normalize common us-gaap tags (Revenues, CostOfRevenue, OperatingIncomeLoss,
        NetIncomeLoss, Assets, Liabilities, StockholdersEquity, NetCashProvidedByUsedInOperatingActivities, PaymentsToAcquirePropertyPlantAndEquipment, etc.)
        with fallbacks. Cache responses. CLI: python edgar_model.py COST. Print a clean table. Add tests.`) },
      { id: 'edgar-2', who: 'claude', t: 'Write the linked 3-statement model to Excel with live formulas', h: 3, prompt: P(`
        In edgar-model, add an Excel writer (openpyxl) that builds a linked three-statement model: historical columns from the EDGAR data, 5 forecast years
        driven by an Assumptions tab (revenue growth, gross margin, opex % of revenue, capex % of revenue, D&A, working capital days, tax rate).
        Use real Excel formulas, not pasted values, so changing an assumption flows through. Balance sheet must balance (cash as the plug). Blue font for inputs,
        black for formulas. Output COST_model.xlsx.`) },
      { id: 'edgar-3', who: 'claude', t: 'Add a DCF tab and a comps tab', h: 3, prompt: P(`
        In edgar-model, add a DCF tab (unlevered free cash flow from the model, WACC inputs, terminal value by both perpetuity growth and exit multiple,
        implied share price, a sensitivity table of WACC vs growth) and a Comps tab that pulls the same EDGAR data for 4-6 peer tickers passed on the CLI
        (--peers WMT,TGT,BJ) and computes EV/EBITDA, EV/Revenue and P/E with mean/median. Share price can be an input cell.`) },
      { id: 'edgar-4', who: 'claude', t: 'Add the AI memo and a one-command demo', h: 2, prompt: P(`
        In edgar-model, add memo.py: read the generated model numbers and ask Claude (Anthropic API, key from env ANTHROPIC_API_KEY, latest Claude model)
        to write a 1-page investment memo: business summary, margin and cash flow trends, valuation vs comps, 3 risks, a buy/hold/sell view. Save as Markdown and
        .docx. Add a README with screenshots and a 60-second demo script. Run it end to end on COST, CELH and PEP.`) },
      { id: 'edgar-5', who: 'you', t: 'Open the Costco output and explain each tab out loud for 5 minutes', h: 1, why: 'The only way the line holds up in an interview. Record yourself on your phone.' },
      { id: 'edgar-6', who: 'you', t: 'Post a 60-second demo on LinkedIn and send it to LIBOR and Scholars of Finance group chats', h: 1, why: 'Turns a repo into proof people saw. Count who uses it for the (N) in the bullet.' },
    ],
  },
  {
    id: 'costco-real', kind: 'Make it real', title: 'Costco FP&A project, done for real',
    hook: 'It is already on your resume. Run your builder on Costco, add the scenarios, and write the report so every word of that block is true and you can walk through it.',
    attrs: { hits: ['Corp fin', 'IB'], odds: 'Fully in your control', pay: 'Unpaid', interview: '"Walk me through your model" becomes your best answer.' },
    verifies: ['costco'], section: 'proj',
    item: { id: 'costco', org: 'Costco Wholesale FP&A Dashboard', role: 'Financial Planning & Analysis Project', where: 'Remote', dates: '(month year)', bullets: [
      { id: 'c1', text: 'Built a 3-statement financial model and Excel dashboard forecasting revenue, expenses, and operating income over five years.' },
      { id: 'c2', text: 'Forecasted revenue, operating expenses, and operating income under base, upside, and downside scenarios using driver-based assumptions.' },
      { id: 'c3', text: 'Analyzed revenue growth, gross margin, operating margin, and free cash flow trends to identify operational performance drivers.' },
      { id: 'c4', text: 'Summarized findings in a written report recommending cost-saving opportunities based on KPI analysis.' },
    ] },
    steps: [
      { id: 'cr-1', who: 'claude', t: 'Run the builder on COST and add base / upside / downside scenarios plus a dashboard tab', h: 2, needs: 'edgar', prompt: P(`
        Using edgar-model, generate COST_model.xlsx, then add a Scenarios switch (base, upside, downside) on the Assumptions tab that changes revenue growth,
        gross margin and opex %, and a Dashboard tab with charts for revenue, operating income, margins and free cash flow by scenario.`) },
      { id: 'cr-2', who: 'claude', t: 'Draft the KPI report with cost-saving ideas', h: 1, prompt: P(`
        From COST_model.xlsx, draft a 2-page report on Costco's revenue growth, gross and operating margin, and free cash flow trends with 3 cost-saving
        recommendations tied to specific KPIs. Plain language. Mark every number with the cell it came from.`) },
      { id: 'cr-3', who: 'you', t: 'Change one assumption in Excel yourself and explain why the output moved', h: 1, why: 'Proves you can drive it, not just own it.' },
      { id: 'cr-4', who: 'you', t: 'Read the report, rewrite the recommendations in your own words', h: 1 },
    ],
  },
  {
    id: 'pepsi-real', kind: 'Make it real', title: 'PepsiCo / Celsius deal analysis, done for real',
    hook: 'Also already on your resume. Comps, precedents and a 12-slide deck with your builder doing the number crunching. This is the closest thing to real banker work you can do alone.',
    attrs: { hits: ['IB'], odds: 'Fully in your control', pay: 'Unpaid', interview: 'M&A questions turn into your home turf.' },
    verifies: ['pepsi'], section: 'proj',
    item: { id: 'pepsi', org: 'PepsiCo Acquisition Analysis – Celsius Holdings', role: 'Corporate Finance / Valuation Project', where: 'Remote', dates: '(month year)', bullets: [
      { id: 'p1', text: 'Evaluated the strategic and financial rationale for a potential acquisition using public filings, investor presentations, and market data.' },
      { id: 'p2', text: 'Performed comparable company and precedent transaction valuation analyses to estimate an appropriate acquisition price.' },
      { id: 'p3', text: 'Prepared a 12-slide investment recommendation summarizing valuation, strategic rationale, and acquisition risks.' },
    ] },
    steps: [
      { id: 'pr-1', who: 'claude', t: 'Comps on Celsius vs 5 beverage peers', h: 1, needs: 'edgar', prompt: P(`
        Using edgar-model, run comps for CELH with peers MNST, KDP, PEP, KO, FIZZ. Add a premium-paid analysis and an implied acquisition price range.`) },
      { id: 'pr-2', who: 'claude', t: 'Precedent beverage deals table from public sources', h: 1, prompt: P(`
        Build a precedent transactions table of beverage/energy-drink acquisitions from the last 10 years (e.g. PepsiCo-Rockstar, PepsiCo-SodaStream,
        Keurig-Dr Pepper, Coca-Cola-BodyArmor) with deal value and EV/Revenue or EV/EBITDA where public, with a source link per row. Flag any number you could
        not confirm.`) },
      { id: 'pr-3', who: 'claude', t: 'Build the 12-slide deck', h: 2, prompt: P(`
        Make a 12-slide PowerPoint (python-pptx) recommending whether PepsiCo should acquire Celsius: situation, Celsius snapshot, strategic fit, comps,
        precedents, implied price football field, synergies, risks, recommendation. Clean banker style, every chart sourced.`) },
      { id: 'pr-4', who: 'you', t: 'Let Claude grill you on the deck for 20 minutes', h: 1, why: 'Ask Claude: "You are a VP. Grill me on this deck." Answer out loud.' },
    ],
  },
  {
    id: 'freelance', kind: 'Gig', title: 'Freelance AI automation for small businesses',
    hook: 'Paid experience you can start this week. Claude Code builds the automations, you just land the client. One paid job beats any club line, and it is a real Experience entry with real numbers.',
    attrs: { hits: ['AI / ops', 'Corp fin', 'Consulting'], odds: 'About 1 in 20 cold DMs reply', pay: '$150–$800 per job', interview: 'A client story with a number in it.' },
    section: 'exp', at: 0,
    item: { id: 'freelance', org: 'Freelance AI Automation Consultant', role: 'Self-employed', where: 'New Brunswick, NJ', dates: '(month year) – Present', bullets: [
      { id: 'f1', text: 'Built AI workflow automations for (N) small-business clients (bookkeeping intake, invoicing, lead follow-up), saving about (X) hours a week each.' },
      { id: 'f2', text: 'Scoped, priced and delivered each project end to end; earned $(amount) in (months).' },
    ] },
    steps: [
      { id: 'fl-1', who: 'claude', t: 'Build a demo: invoice/receipt PDFs to a clean Excel ledger with AI categories', h: 2, prompt: P(`
        Build a small web app (single page, deployable to Vercel or GitHub Pages plus a tiny backend) that takes uploaded receipt or invoice PDFs, extracts
        vendor, date, amount and category with Claude, and exports a clean Excel ledger with a monthly summary pivot. Include sample files and a 30-second
        demo flow. This is a sales demo for local small businesses.`) },
      { id: 'fl-2', who: 'claude', t: 'Write a one-page offer and 3 DM templates', h: 1, prompt: P(`
        Write a one-page offer for "AI bookkeeping and admin automations for local businesses" (3 fixed-price packages, $150 to $800) and 3 short cold DM
        templates for local accountants, real estate agents and restaurants. No hype, specific outcomes.`) },
      { id: 'fl-3', who: 'you', t: 'Make an Upwork profile and post the gig', h: 1, link: 'https://www.upwork.com/' },
      { id: 'fl-4', who: 'you', t: 'Send 20 DMs to local businesses (Instagram, email, Google Maps listings)', h: 2, why: 'Copy-paste the templates. No calls needed.' },
      { id: 'fl-5', who: 'you', t: 'Land and deliver one paid job (Claude Code does the build)', h: 6 },
      { id: 'fl-6', who: 'you', t: 'Ask for a one-line testimonial and the hours it saved them', h: 0.5, why: 'That is the (X) in the bullet.' },
    ],
  },
  {
    id: 'aitrainer', kind: 'Gig', title: 'AI trainer contract (finance and coding)',
    hook: 'Companies pay students to check and correct AI answers on finance and code. Remote, no interview with a human, $20–$40/hr, and it is a real job with a real company name.',
    attrs: { hits: ['AI / ops', 'Corp fin'], odds: 'Pass the online test and you are in', pay: '$20–$40/hr', interview: 'Shows you know finance well enough to grade an AI.' },
    section: 'exp', at: 1,
    item: { id: 'aitrainer', org: '(Company) – AI Training Contractor', role: 'Finance & Coding Evaluator (Remote)', where: 'Remote', dates: '(month year) – Present', bullets: [
      { id: 'at1', text: 'Evaluate and correct large language model answers on finance and coding tasks; (N)+ hours of reviewed work.' },
    ] },
    steps: [
      { id: 'at-1', who: 'you', t: 'Apply to DataAnnotation, Outlier and Handshake AI', h: 1, link: 'https://www.dataannotation.tech/' },
      { id: 'at-2', who: 'claude', t: 'Make a 1-hour cram sheet for the finance assessment', h: 0.5, prompt: P(`
        Write a cram sheet for an AI-trainer finance assessment: accounting basics (3 statements and how they link), time value of money, DCF steps,
        common ratios, and 10 practice questions with answers. Keep it to 2 pages.`) },
      { id: 'at-3', who: 'you', t: 'Take the online assessments', h: 2 },
      { id: 'at-4', who: 'you', t: 'Log 20 paid hours', h: 20 },
    ],
  },
  {
    id: 'parker', kind: 'Gig', title: 'Paid micro-internship (Parker Dewey)',
    hook: 'Short paid projects for real companies, 10 to 40 hours, applied for online. Gives you a real company name under Experience without a full internship process.',
    attrs: { hits: ['Corp fin', 'Consulting', 'AI / ops'], odds: 'Low per application, so apply to many', pay: '$200–$1,000 per project', interview: 'A real company project to talk about.' },
    section: 'exp', at: 1,
    item: { id: 'parker', org: '(Company) – Micro-Internship via Parker Dewey', role: 'Finance / Research Project', where: 'Remote', dates: '(month year)', bullets: [
      { id: 'pk1', text: '(What you delivered, e.g. built a market sizing model / competitor analysis) for (company); (result).' },
    ] },
    steps: [
      { id: 'pk-1', who: 'you', t: 'Make a Parker Dewey profile with your Rutgers email', h: 0.5, link: 'https://www.parkerdewey.com/' },
      { id: 'pk-2', who: 'claude', t: 'Write a reusable 3-sentence pitch for project applications', h: 0.5, prompt: P(`
        Write a reusable 3-sentence pitch for Parker Dewey micro-internship applications from a Rutgers finance student who builds AI tools fast
        (built an EDGAR-to-Excel model builder). Plus 3 variants: finance research, data/Excel, marketing analytics.`) },
      { id: 'pk-3', who: 'you', t: 'Apply to 10 projects', h: 2 },
      { id: 'pk-4', who: 'you', t: 'Finish one project (Claude Code does the heavy lifting)', h: 15 },
    ],
  },
  {
    id: 'certs', kind: 'Proof', title: 'Bloomberg BMC + JPMorgan job simulation + Excel cert',
    hook: 'Three free or cheap certificates that put real Excel, Bloomberg and banking lines on your resume, and make the Computer and Modeling lines you already have true.',
    attrs: { hits: ['IB', 'Corp fin'], odds: 'Fully in your control', pay: 'Free (BMC is free at the Rutgers library terminals)', interview: 'Recruiters scan for these words.' },
    verifies: ['a2', 'a3'], section: 'add',
    bulletAdd: { item: 'addl', bullet: { id: 'a6', text: 'Certifications: Bloomberg Market Concepts; JPMorgan Investment Banking Job Simulation (Forage); Excel crash course (CFI)' } },
    steps: [
      { id: 'ce-1', who: 'you', t: 'JPMorgan Investment Banking job simulation on Forage', h: 5, link: 'https://www.theforage.com/' },
      { id: 'ce-2', who: 'you', t: 'Free Excel crash course (CFI) and do every exercise with keyboard only', h: 6, link: 'https://corporatefinanceinstitute.com/' },
      { id: 'ce-3', who: 'claude', t: 'Make a blank-sheet DCF drill with an answer key', h: 0.5, prompt: P(`
        Make an Excel drill (openpyxl): a blank sheet with a company's 3 years of numbers and instructions to build a simple DCF by hand, plus a hidden answer
        key tab. Include a checklist of the 25 Excel shortcuts a banker uses most.`) },
      { id: 'ce-4', who: 'you', t: 'Build that DCF from blank without help', h: 2 },
      { id: 'ce-5', who: 'you', t: 'Bloomberg Market Concepts (Rutgers library terminal or BMC online)', h: 8, link: 'https://portal.bloombergforeducation.com/' },
    ],
  },
  {
    id: 'pitch', kind: 'Proof', title: 'Stock pitch competition entry',
    hook: 'Pick a stock, let your builder do the model, write a thesis, enter a pitch competition. "Finalist" or even "submitted" is an IB-flavored line and great interview material.',
    attrs: { hits: ['IB', 'Corp fin'], odds: 'Submitting is in your control; placing is a stretch', pay: 'Some have cash prizes', interview: '"Pitch me a stock" is a standard question. You will have one ready.' },
    section: 'proj',
    item: { id: 'pitch', org: 'Stock Pitch – (Company)', role: '(Competition name) (Finalist / Participant)', where: 'New Brunswick, NJ', dates: '(month year)', bullets: [
      { id: 'sp1', text: 'Built a valuation model and investment thesis on (company); pitched a (buy/sell) with (X)% upside to a panel of (judges).' },
    ] },
    steps: [
      { id: 'sp-1', who: 'claude', t: 'Find 5 open student stock pitch competitions and deadlines', h: 0.5, prompt: P(`
        Search the web for undergraduate stock pitch competitions open in Spring 2027 (national, online or NJ/NYC), with deadlines, team size, format and
        prize. Put them in a table with links. Note any run by Rutgers clubs.`) },
      { id: 'sp-2', who: 'claude', t: 'Model and draft the thesis for a stock you like', h: 2, needs: 'edgar', prompt: P(`
        Using edgar-model, build the model, DCF and comps for (ticker). Draft a 1-page thesis: 3 reasons, catalysts, valuation, risks, target price.`) },
      { id: 'sp-3', who: 'you', t: 'Pick the stock and the competition', h: 0.5 },
      { id: 'sp-4', who: 'you', t: 'Practice the 2-minute pitch out loud 5 times', h: 1 },
      { id: 'sp-5', who: 'you', t: 'Submit', h: 0.5 },
    ],
  },
  {
    id: 'hackwin', kind: 'Proof', title: 'Place at a finance or AI hackathon',
    hook: 'Claude Code does the building, you pick the idea and pitch it. Pick hackathons with a fintech or AI track and fewer entrants, and go for a placement you can put in bold.',
    attrs: { hits: ['AI / ops', 'IB'], odds: 'Smaller online hackathons: a real shot at a track prize', pay: 'Prizes from $100 to $5,000', interview: '"Won the fintech track" ends the experience question.' },
    section: 'add',
    bulletAdd: { item: 'addl', bullet: { id: 'a7', text: 'Hackathons: (Place) at (Hackathon) for (project); HackRU (RU Employed)' } },
    steps: [
      { id: 'hk-1', who: 'claude', t: 'Find online hackathons with fintech/AI tracks and low entrant counts', h: 0.5, prompt: P(`
        Search Devpost and MLH for hackathons open in the next 8 weeks with a fintech, finance or AI track. List entrant counts where shown, prizes, dates,
        and judging criteria. Rank by best odds for a solo builder.`) },
      { id: 'hk-2', who: 'you', t: 'Register for the best one', h: 0.5, link: 'https://devpost.com/hackathons' },
      { id: 'hk-3', who: 'claude', t: 'Build the project during the hackathon', h: 12, prompt: 'Paste the hackathon prompt and judging criteria into Claude Code and build to them. Reuse edgar-model if it fits a finance track.' },
      { id: 'hk-4', who: 'you', t: 'Record the 2-minute demo video and submit', h: 1 },
    ],
  },
];

export const sprintById = (id) => SPRINTS.find((s) => s.id === id);
export const sprintHours = (s) => s.steps.reduce((a, x) => a + x.h, 0);
export const sprintPoints = (s) => Math.round(sprintHours(s) * 3) + 60;
export const stepPoints = (x) => Math.max(3, Math.round(x.h * 4));

// 0..1 by hours done
export function heatOf(s, stepsDone = {}) {
  const tot = sprintHours(s);
  const got = s.steps.reduce((a, x) => a + (stepsDone[x.id] ? x.h : 0), 0);
  return tot ? got / tot : 0;
}
// cold blue -> red -> purple
export function heatColor(p) {
  const hue = p < 0.65 ? 205 + (355 - 205) * (p / 0.65) : 355 - (355 - 285) * ((p - 0.65) / 0.35);
  const sat = 55 + 30 * p, light = 58 - 10 * p;
  return `hsl(${Math.round(hue) % 360} ${Math.round(sat)}% ${Math.round(light)}%)`;
}
export function heatLabel(p) {
  if (p >= 1) return 'Ready to go on';
  if (p >= 0.8) return 'Almost real';
  if (p >= 0.5) return 'Hot';
  if (p >= 0.2) return 'Warming up';
  if (p > 0) return 'Cold, started';
  return 'Ice cold';
}
