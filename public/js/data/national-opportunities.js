// National (non-Rutgers) opportunities research (checked 2026-12-20), same shape as the Rutgers dataset.
export default {
 "meta": {
  "generated_at": "2026-12-20",
  "purpose": "National (non-Rutgers) early-insight programs, skill builders, competitions, pipeline orgs, AI-builder programs and NYC events, scored for Ayaan's current profile (RBS finance, GPA 3.01, little real experience, below-average communication, far-below-average interview, strong AI/Claude Code builder). Job postings excluded.",
  "scoring": "same as rutgers-opportunities.json (ratio = career_return * success_prob / effort * 10)",
  "profile_assumptions": {
   "gpa": 3.01,
   "grad_year_caveat": "Stated class of 2028, but many sophomore programs require expected grad Dec 2028-Jun 2029. Verify official expected grad date; it changes eligibility for ~20 items.",
   "comm": "below average",
   "interview": "far below average",
   "ai_building": "strong"
  },
  "cycle_note": "As of 2026-12-20 most fall sophomore programs (GS, MS, Moelis, Rothschild, Blackstone, D.E. Shaw, KeyBanc, Stifel) are closed; they are kept with success_prob_now 0 for next-cycle planning. Open/upcoming: SMBC Launch (Jan), MLT (Jan 15), JPMC Fellowship (~mid-Jan), Citi Early ID March (Feb), Citadel Discover (Mar 5), GSoC (Mar 15-30), DeveloperWeek hackathon (Jan 25).",
  "verification": "Items whose dates came from the official page say so in notes; otherwise dates come from Prospect Rock Partners' 2027 aggregator or are marked unverified."
 },
 "opportunities": [
  {
   "id": "jpmc-fellowship",
   "name": "JPMorganChase Fellowship (sophomore, 5-week paid summer)",
   "kind": "early_insight",
   "track": "ib",
   "org": "JPMorganChase",
   "url": "https://www.jpmorganchase.com/careers/explore-opportunities/programs/jpmcfellowship",
   "sources": [
    "https://www.jpmorganchase.com/careers/explore-opportunities/programs/jpmcfellowship",
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Five-week summer fellowship for sophomores across tracks (IB, markets, CCB, data science, finance). Pipeline to junior-summer internships.",
    "join": "Apply on JPMC careers site when the track opens (watch LinkedIn).",
    "gpa_min": "3.2 preferred (per aggregator)",
    "application": "Online application + HireVue-style video interview typical",
    "eligibility": "Sophomores, all majors, all backgrounds"
   },
   "dates": {
    "deadline": "Mid-Jan 2027 (expected; last cycle closed Jan 12-13, 2026)",
    "event": "Summer 2027, 5 weeks"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 8,
    "success_prob_now": 0.03,
    "success_prob_after_prep": 0.08,
    "weeks_to_ready": 4,
    "career_return": 9,
    "ratio_now": 0.54,
    "ratio_after_prep": 1.44,
    "prep_needed": [
     "Remove fabricated resume lines",
     "Build one real finance project (e.g. AI-built comps/DCF tool he can explain)",
     "Practice HireVue answers 10x"
    ],
    "useful_outcome": "Paid summer slot at a bulge bracket = strongest possible sophomore line"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Official page gives no date or GPA; deadline and 3.2 preference come from Prospect Rock aggregator. Video interview is his weak spot. Eligibility keyed to expected graduation date (typically Dec 2028-Jun 2029 for 'sophomore' programs). Confirm his official expected grad date first: 43 GPA credits + a withdrawn semester likely puts him at 2029 even if he says class of 2028."
  },
  {
   "id": "citi-early-id-march",
   "name": "Citi Early ID (March start, virtual)",
   "kind": "early_insight",
   "track": "ib",
   "org": "Citi",
   "url": "https://jobs.citi.com/early-career-programs-pre-internships",
   "sources": [
    "https://jobs.citi.com/early-career-programs-pre-internships",
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Three-week virtual program for sophomores across IB, corporate banking, markets, services, risk; top performers can be fast-tracked to summer analyst interviews.",
    "join": "Apply on jobs.citi.com when March-start postings open (February).",
    "gpa_min": null,
    "application": "Online application; possible video interview",
    "eligibility": "Sophomores"
   },
   "dates": {
    "deadline": "Applications open Feb 2027 (expected)",
    "event": "March 2027, 3 weeks virtual"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 7,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.12,
    "weeks_to_ready": 6,
    "career_return": 8,
    "ratio_now": 1.0,
    "ratio_after_prep": 2.4,
    "prep_needed": [
     "Clean resume",
     "BMC certificate",
     "Forage Citi/IB simulation",
     "Practice 'why banking' answer"
    ],
    "useful_outcome": "Fast-track into Citi summer analyst process; virtual format suits weaker networking"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Dates from aggregator; posting not live yet as of check. Eligibility keyed to expected graduation date (typically Dec 2028-Jun 2029 for 'sophomore' programs). Confirm his official expected grad date first: 43 GPA credits + a withdrawn semester likely puts him at 2029 even if he says class of 2028."
  },
  {
   "id": "smbc-launch",
   "name": "SMBC Launch (one-day virtual)",
   "kind": "early_insight",
   "track": "ib",
   "org": "SMBC",
   "url": "https://www.smbcgroup.com/americas/careers/students",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/",
    "/mnt/project-files/career-map/README.md"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "One-day virtual insight session on SMBC's Americas banking businesses.",
    "join": "Register online.",
    "gpa_min": null,
    "application": "Registration",
    "eligibility": "Sophomores (freshman session separately)"
   },
   "dates": {
    "deadline": "2027-01-22 (sophomore registration, per project README; aggregator says mid-Feb)",
    "event": "Jan 29, 2027 virtual"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 1,
    "difficulty_now": 2,
    "success_prob_now": 0.6,
    "success_prob_after_prep": 0.75,
    "weeks_to_ready": 0,
    "career_return": 4,
    "ratio_now": 24.0,
    "ratio_after_prep": 30.0,
    "prep_needed": [
     "Register",
     "Have one question ready"
    ],
    "useful_outcome": "Low-stakes exposure + name on a bank's early-talent list"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Conflicting dates: project README says register by Jan 22 for Jan 29; Prospect Rock says mid-Feb. Verify on SMBC site. Official URL not verified."
  },
  {
   "id": "citadel-discover",
   "name": "Discover Citadel (NYC, 2 days)",
   "kind": "early_insight",
   "track": "finance_general",
   "org": "Citadel",
   "url": "https://www.citadel.com/careers/programs-and-events/discover-citadel/apply",
   "sources": [
    "https://www.citadel.com/careers/programs-and-events/discover-citadel/apply"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Two-day in-person exploration program in NYC on hedge fund investing, quant and engineering roles.",
    "join": "Apply on citadel.com.",
    "gpa_min": null,
    "application": "Online application; highly selective",
    "eligibility": "Undergrads 18+, US/Canada school, expected grad Dec 2028-Jun 2030"
   },
   "dates": {
    "deadline": "2027-03-05",
    "event": "Early April 2027, New York (notified by Mar 12)"
   },
   "hard_gate": "grad Dec 2028 - Jun 2030",
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 9,
    "success_prob_now": 0.02,
    "success_prob_after_prep": 0.05,
    "weeks_to_ready": 6,
    "career_return": 8,
    "ratio_now": 0.53,
    "ratio_after_prep": 1.33,
    "prep_needed": [
     "Build a visible quant/AI project (e.g. backtester) to stand out",
     "Clean resume"
    ],
    "useful_outcome": "Rare; mostly a lottery ticket. Value is the application practice."
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Verified on official page. Software/AI portfolio is the only angle that could beat GPA screen."
  },
  {
   "id": "hsbc-spring-insight",
   "name": "HSBC Spring Insight (US)",
   "kind": "early_insight",
   "track": "ib",
   "org": "HSBC",
   "url": "https://www.hsbc.com/careers/students-and-graduates",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Two-day spring insight program.",
    "join": "Apply online (rolling).",
    "gpa_min": "3.2",
    "application": "Online application",
    "eligibility": "Freshmen and sophomores"
   },
   "dates": {
    "deadline": "Rolling, spring 2027 (expected)",
    "event": "March 2027 (expected)"
   },
   "hard_gate": "GPA >= 3.2",
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 8,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.0,
    "weeks_to_ready": 0,
    "career_return": 6,
    "ratio_now": 0.0,
    "ratio_after_prep": 0.0,
    "prep_needed": [
     "Raise GPA above 3.2"
    ],
    "useful_outcome": "N/A at current GPA"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "3.2 floor per aggregator; hard fail at 3.01. URL not verified."
  },
  {
   "id": "nomura-explore",
   "name": "Explore Nomura",
   "kind": "early_insight",
   "track": "ib",
   "org": "Nomura",
   "url": "https://www.nomura.com/americas/careers/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "In-person NYC program for freshmen/sophomores; underrepresented groups encouraged.",
    "join": "Apply online.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Freshmen and sophomores"
   },
   "dates": {
    "deadline": "Feb 2027 (unverified; last listed 2023)",
    "event": "March, NYC"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 7,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.1,
    "weeks_to_ready": 4,
    "career_return": 6,
    "ratio_now": 1.0,
    "ratio_after_prep": 2.0,
    "prep_needed": [
     "Resume cleanup",
     "BMC"
    ],
    "useful_outcome": "Exposure + Nomura contact"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Aggregator says last listed in 2023; may not run. Verify."
  },
  {
   "id": "capital-one-summits",
   "name": "Capital One Summits (Analyst / Finance / Commercial Banking)",
   "kind": "early_insight",
   "track": "corporate_finance",
   "org": "Capital One",
   "url": "https://www.capitalonecareers.com/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Freshman/sophomore summits introducing Capital One analyst and finance tracks; pipeline to its well-paid business analyst internships.",
    "join": "Apply on Capital One careers site.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Freshmen and sophomores"
   },
   "dates": {
    "deadline": "Spring 2027 (expected)",
    "event": "May and August 2027"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 5,
    "success_prob_now": 0.12,
    "success_prob_after_prep": 0.25,
    "weeks_to_ready": 6,
    "career_return": 7,
    "ratio_now": 2.8,
    "ratio_after_prep": 5.83,
    "prep_needed": [
     "Learn basic Excel for real",
     "Case-interview basics (Capital One uses cases)"
    ],
    "useful_outcome": "Path to Capital One Business Analyst internship, which values analytics/tech skills over pure finance"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Good fit for his tech skills. Dates from aggregator, not verified."
  },
  {
   "id": "bain-first-forward",
   "name": "Bain First Forward",
   "kind": "early_insight",
   "track": "consulting",
   "org": "Bain & Company",
   "url": "https://www.bain.com/careers/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "1.5-day program for first-generation or low-income sophomores.",
    "join": "Apply on Bain careers site.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Sophomores who are first-gen or low-income"
   },
   "dates": {
    "deadline": "Spring 2027 (expected)",
    "event": "Late May 2027 (last cycle May 28-29)"
   },
   "hard_gate": "first-gen or low-income only",
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 8,
    "success_prob_now": 0.04,
    "success_prob_after_prep": 0.08,
    "weeks_to_ready": 6,
    "career_return": 7,
    "ratio_now": 0.93,
    "ratio_after_prep": 1.87,
    "prep_needed": [
     "Confirm eligibility",
     "Case basics"
    ],
    "useful_outcome": "MBB exposure"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Only if he is first-gen/low-income (unknown). Not verified on official page."
  },
  {
   "id": "ubs-tomorrows-talent",
   "name": "UBS Tomorrow's Talent IB Insights Day",
   "kind": "early_insight",
   "track": "ib",
   "org": "UBS",
   "url": "https://www.ubs.com/global/en/careers/early-careers.html",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "One-day NYC IB insight day in January.",
    "join": "Apply on UBS careers.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Sophomores"
   },
   "dates": {
    "deadline": "Late fall 2026 (expected; may be closed)",
    "event": "January 2027, NYC"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 7,
    "success_prob_now": 0.03,
    "success_prob_after_prep": 0.06,
    "weeks_to_ready": 2,
    "career_return": 6,
    "ratio_now": 0.9,
    "ratio_after_prep": 1.8,
    "prep_needed": [
     "Resume cleanup"
    ],
    "useful_outcome": "Exposure"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Deadline not verified; likely passed. Check UBS site this week."
  },
  {
   "id": "bofa-campus-insight",
   "name": "Bank of America Campus Insight Forum (US)",
   "kind": "early_insight",
   "track": "ib",
   "org": "Bank of America",
   "url": "https://careers.bankofamerica.com/en-us/students",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "US sophomore insight forum ('The Power to Lead').",
    "join": "Apply on BofA student careers site.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Sophomores"
   },
   "dates": {
    "deadline": "TBC (fall 2026 posting now 404)",
    "event": "TBC"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 7,
    "success_prob_now": 0.03,
    "success_prob_after_prep": 0.07,
    "weeks_to_ready": 2,
    "career_return": 6,
    "ratio_now": 0.9,
    "ratio_after_prep": 2.1,
    "prep_needed": [
     "Resume cleanup"
    ],
    "useful_outcome": "Exposure"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Fall 2026 posting link returns 404; status unknown."
  },
  {
   "id": "deloitte-discovery",
   "name": "Deloitte Discovery Internship (sophomore/junior)",
   "kind": "internship",
   "track": "corporate_finance",
   "org": "Deloitte",
   "url": "https://apply.deloitte.com/",
   "sources": [
    "https://apply.deloitte.com/en_US/careers/JobDetail/Audit-Assurance-Discovery-Intern-Sophomore-Junior-Business-Technology-Profile-Summer-2026/306703"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Paid summer internship for sophomores/juniors rotating through audit, tax, consulting or advisory; Business Technology profile fits tech-strong students.",
    "join": "Apply on apply.deloitte.com (also via Handshake).",
    "gpa_min": "3.0 typical (unverified)",
    "application": "Online application + interviews",
    "eligibility": "Sophomores/juniors"
   },
   "dates": {
    "deadline": "Summer 2028 postings expected ~fall 2027; summer 2027 postings likely closed",
    "event": "Summer"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 6,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.15,
    "weeks_to_ready": 8,
    "career_return": 7,
    "ratio_now": 0.7,
    "ratio_after_prep": 2.1,
    "prep_needed": [
     "Real Excel skill",
     "Behavioral interview practice",
     "Business Technology angle: show AI tools he built"
    ],
    "useful_outcome": "Big 4 brand + realistic route into corporate finance/advisory"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Only 2026 postings verified. Big 4 GPA screens are usually ~3.0-3.2, so he is borderline."
  },
  {
   "id": "big4-sophomore-leadership",
   "name": "EY / PwC / KPMG sophomore leadership & discovery programs",
   "kind": "early_insight",
   "track": "corporate_finance",
   "org": "EY, PwC, KPMG",
   "url": "https://career.cornell.edu/blog/2026/07/14/sophomore-summer-2027-internships-for-consulting/",
   "sources": [
    "https://career.cornell.edu/blog/2026/07/14/sophomore-summer-2027-internships-for-consulting/",
    "https://connections.villanova.edu/resources/sophomore-programs/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Big 4 run short sophomore leadership/discovery programs and early internships (names vary by year, e.g. EY Launch, PwC Start, KPMG early programs).",
    "join": "Check each firm's campus page and Handshake.",
    "gpa_min": "~3.0-3.2 typical (unverified)",
    "application": "Online application",
    "eligibility": "Sophomores (some first-years)"
   },
   "dates": {
    "deadline": "Mostly fall/winter; check now for spring 2027 events",
    "event": "Varies"
   },
   "hard_gate": "GPA ~3.0-3.2 (unverified)",
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 6,
    "success_prob_now": 0.06,
    "success_prob_after_prep": 0.15,
    "weeks_to_ready": 6,
    "career_return": 6,
    "ratio_now": 0.9,
    "ratio_after_prep": 2.25,
    "prep_needed": [
     "Clean resume",
     "Attend a Big 4 virtual info session first"
    ],
    "useful_outcome": "Big 4 early-ID; feeds junior-summer internships"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Program names/dates not verified for 2026-27; treat as a search lead."
  },
  {
   "id": "gs-emerging-leaders",
   "name": "Goldman Sachs Emerging Leaders Series",
   "kind": "early_insight",
   "track": "ib",
   "org": "Goldman Sachs",
   "url": "https://www.goldmansachs.com/careers/students",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Sophomore series (NYC/Dallas/SLC) introducing Goldman divisions.",
    "join": "Apply on GS careers.",
    "gpa_min": null,
    "application": "Online application + HireVue",
    "eligibility": "Sophomores, grad Dec 2028-Jun 2029"
   },
   "dates": {
    "deadline": "2026-10-04 (passed)",
    "event": "Fall 2026-Spring 2027"
   },
   "hard_gate": "sophomores only",
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 9,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.03,
    "weeks_to_ready": 8,
    "career_return": 8,
    "ratio_now": 0.0,
    "ratio_after_prep": 0.8,
    "prep_needed": [
     "n/a this cycle"
    ],
    "useful_outcome": "Closed"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "ms-early-insights",
   "name": "Morgan Stanley Early Insights",
   "kind": "early_insight",
   "track": "ib",
   "org": "Morgan Stanley",
   "url": "https://www.morganstanley.com/careers/students-graduates",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/",
    "https://careerhub.students.duke.edu/blog/2025/12/04/early-insight-programs-for-first-year-and-sophomore-students/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Virtual sophomore sessions on MS divisions.",
    "join": "Apply on MS careers.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Sophomores, grad Dec 2028-Jun 2029"
   },
   "dates": {
    "deadline": "2026-10-30 (passed)",
    "event": "Nov 2 and 5, 2026"
   },
   "hard_gate": "sophomores only",
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 6,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.15,
    "weeks_to_ready": 4,
    "career_return": 6,
    "ratio_now": 0.0,
    "ratio_after_prep": 4.5,
    "prep_needed": [
     "n/a this cycle"
    ],
    "useful_outcome": "Closed"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "moelis-ldp",
   "name": "Moelis Leadership Development Program",
   "kind": "early_insight",
   "track": "ib",
   "org": "Moelis",
   "url": "https://www.moelis.com/careers/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Sophomore program in NYC (early Jan) with path to summer analyst.",
    "join": "Apply online.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Sophomores"
   },
   "dates": {
    "deadline": "Late Oct 2026 (passed)",
    "event": "Jan 2027 NYC"
   },
   "hard_gate": "sophomores only",
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 9,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.03,
    "weeks_to_ready": 8,
    "career_return": 8,
    "ratio_now": 0.0,
    "ratio_after_prep": 0.8,
    "prep_needed": [
     "n/a"
    ],
    "useful_outcome": "Closed"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "rothschild-sophomore",
   "name": "Rothschild & Co US Global Advisory 2027 Sophomore Leadership Program",
   "kind": "early_insight",
   "track": "ib",
   "org": "Rothschild & Co",
   "url": "https://www.rothschildandco.com/en/careers/students-and-graduates/opportunities/us-global-advisory--2027-sophomore-leadership-program2/",
   "sources": [
    "https://www.rothschildandco.com/en/careers/students-and-graduates/opportunities/us-global-advisory--2027-sophomore-leadership-program2/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Virtual + in-person January program in NYC; participants can interview for 2028 Summer Analyst (NY/Santa Monica).",
    "join": "Rothschild careers site.",
    "gpa_min": "'academic excellence'",
    "application": "Online application",
    "eligibility": "Grad no later than May 2029"
   },
   "dates": {
    "deadline": "2026-11-15 (passed)",
    "event": "January 2027, NYC"
   },
   "hard_gate": "sophomores; academic excellence",
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 9,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.02,
    "weeks_to_ready": 8,
    "career_return": 8,
    "ratio_now": 0.0,
    "ratio_after_prep": 0.53,
    "prep_needed": [
     "n/a"
    ],
    "useful_outcome": "Closed"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Verified on official page. CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "blackstone-brel",
   "name": "Blackstone Real Estate Leaders (BREL)",
   "kind": "early_insight",
   "track": "finance_general",
   "org": "Blackstone",
   "url": "https://www.blackstone.com/careers/students/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Sophomore real estate program.",
    "join": "Apply online.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Sophomores"
   },
   "dates": {
    "deadline": "Early Oct 2026 (passed)",
    "event": "January 2027"
   },
   "hard_gate": "sophomores only",
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 10,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.01,
    "weeks_to_ready": 8,
    "career_return": 8,
    "ratio_now": 0.0,
    "ratio_after_prep": 0.27,
    "prep_needed": [
     "n/a"
    ],
    "useful_outcome": "Closed"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "keybanc-sophomore-series",
   "name": "KeyBanc IB Sophomore Series",
   "kind": "early_insight",
   "track": "ib",
   "org": "KeyBanc Capital Markets",
   "url": "https://www.key.com/about/careers/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Virtual sophomore IB series mid-Dec to early Feb.",
    "join": "Apply online.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Sophomores"
   },
   "dates": {
    "deadline": "Early Nov 2026 (passed)",
    "event": "Dec 2026-Feb 2027 virtual"
   },
   "hard_gate": "sophomores only",
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 6,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.12,
    "weeks_to_ready": 4,
    "career_return": 6,
    "ratio_now": 0.0,
    "ratio_after_prep": 3.6,
    "prep_needed": [
     "n/a"
    ],
    "useful_outcome": "Closed"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Middle-market bank, lower GPA bar than BBs; worth calendaring if eligible next year. CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "stifel-sophomore-explorers",
   "name": "Stifel Sophomore Explorers",
   "kind": "early_insight",
   "track": "ib",
   "org": "Stifel",
   "url": "https://www.stifel.com/careers",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Four-day NYC program in January.",
    "join": "Apply online.",
    "gpa_min": null,
    "application": "Online application",
    "eligibility": "Sophomores"
   },
   "dates": {
    "deadline": "Mid-Nov 2026 (passed)",
    "event": "Jan 2027 NYC"
   },
   "hard_gate": "sophomores only",
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 6,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.1,
    "weeks_to_ready": 4,
    "career_return": 6,
    "ratio_now": 0.0,
    "ratio_after_prep": 2.0,
    "prep_needed": [
     "n/a"
    ],
    "useful_outcome": "Closed"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "deshaw-fellowships",
   "name": "D. E. Shaw Fellowships (Discovery, Latitude, Momentum, Nexus)",
   "kind": "early_insight",
   "track": "finance_general",
   "org": "D. E. Shaw",
   "url": "https://fellowships.deshaw.com",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Three-day NYC fellowships in January for second-years.",
    "join": "Apply online.",
    "gpa_min": null,
    "application": "Application + essays",
    "eligibility": "Second-year students"
   },
   "dates": {
    "deadline": "Mid-Nov 2026 (passed)",
    "event": "Jan 2027 NYC"
   },
   "hard_gate": "sophomores only",
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 10,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.01,
    "weeks_to_ready": 8,
    "career_return": 8,
    "ratio_now": 0.0,
    "ratio_after_prep": 0.27,
    "prep_needed": [
     "n/a"
    ],
    "useful_outcome": "Closed"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "lincoln-job-shadow",
   "name": "Lincoln International Sophomore Job Shadow",
   "kind": "early_insight",
   "track": "ib",
   "org": "Lincoln International",
   "url": "https://www.lincolninternational.com/careers/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "One-day Chicago job shadow.",
    "join": "Apply online.",
    "gpa_min": "3.5",
    "application": "Online application",
    "eligibility": "Sophomores"
   },
   "dates": {
    "deadline": "Early Dec 2026 (passed)",
    "event": "Jan 2027 Chicago"
   },
   "hard_gate": "GPA >= 3.5",
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 10,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.0,
    "weeks_to_ready": 0,
    "career_return": 6,
    "ratio_now": 0.0,
    "ratio_after_prep": 0.0,
    "prep_needed": [
     "n/a"
    ],
    "useful_outcome": "N/A"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "3.5 floor: hard fail. CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "bcg-launch",
   "name": "BCG Launch",
   "kind": "early_insight",
   "track": "consulting",
   "org": "BCG",
   "url": "https://careers.bcg.com/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Undergrad exploration program.",
    "join": "BCG careers.",
    "gpa_min": null,
    "application": "Registration",
    "eligibility": "US/Canada undergrads"
   },
   "dates": {
    "deadline": "Registration currently closed",
    "event": "TBC"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 7,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.05,
    "weeks_to_ready": 4,
    "career_return": 7,
    "ratio_now": 0.0,
    "ratio_after_prep": 1.75,
    "prep_needed": [
     "Watch for reopening"
    ],
    "useful_outcome": "MBB exposure"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Registration closed per aggregator; no 2027 date."
  },
  {
   "id": "forage-jpm-ib",
   "name": "Forage: J.P. Morgan Investment Banking job simulation",
   "kind": "skill_builder",
   "track": "ib",
   "org": "Forage / J.P. Morgan",
   "url": "https://www.theforage.com/simulations/J.P.%20Morgan/investment-banking-hkyd",
   "sources": [
    "https://www.theforage.com/simulations/J.P.%20Morgan/investment-banking-hkyd",
    "https://www.theforage.com/simulations"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free self-paced IB simulation (client research, company profile, valuation basics) with completion certificate.",
    "join": "Sign up free on theforage.com.",
    "gpa_min": null,
    "application": "None",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Self-paced, ~3-5 hours"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 2,
    "success_prob_now": 0.95,
    "success_prob_after_prep": 0.98,
    "weeks_to_ready": 0,
    "career_return": 3,
    "ratio_now": 14.25,
    "ratio_after_prep": 14.7,
    "prep_needed": [
     "Do it himself (not AI-generated) so he can talk about it"
    ],
    "useful_outcome": "Vocabulary + a line under 'Certifications'; recruiters weight it lightly"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Low resume value alone; real value is learning IB tasks. Several other bank sims (GS, Citi, BofA, Lazard?) exist on Forage; catalog varies."
  },
  {
   "id": "forage-bank-sims-bundle",
   "name": "Forage: other bank/consulting simulations (Citi, GS, BCG, Deloitte etc.)",
   "kind": "skill_builder",
   "track": "finance_general",
   "org": "Forage",
   "url": "https://www.theforage.com/simulations",
   "sources": [
    "https://www.theforage.com/simulations"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Catalog of free employer-built simulations across IB, markets, consulting, audit, data.",
    "join": "Free signup.",
    "gpa_min": null,
    "application": "None",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Self-paced"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 2,
    "success_prob_now": 0.95,
    "success_prob_after_prep": 0.98,
    "weeks_to_ready": 0,
    "career_return": 2,
    "ratio_now": 9.5,
    "ratio_after_prep": 9.8,
    "prep_needed": [
     "Pick 1-2 tied to firms he applies to"
    ],
    "useful_outcome": "Talking point in applications to that firm"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Diminishing returns past 2; exact employer list not verified."
  },
  {
   "id": "bloomberg-market-concepts",
   "name": "Bloomberg Market Concepts (BMC) certificate",
   "kind": "skill_builder",
   "track": "finance_general",
   "org": "Bloomberg",
   "url": "https://portal.bloombergforeducation.com/",
   "sources": [
    "https://guides.nyu.edu/bloombergguide/bloomberg-certification",
    "https://www.bentley.edu/centers/trading-room/certification-programs/bloomberg-certification"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "~8-10 hour self-paced course (economics, currencies, fixed income, equities) with certificate; free through university Bloomberg terminals.",
    "join": "Use a Rutgers Bloomberg terminal or university access code.",
    "gpa_min": null,
    "application": "None",
    "eligibility": "Students with university access"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Self-paced"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 3,
    "success_prob_now": 0.9,
    "success_prob_after_prep": 0.95,
    "weeks_to_ready": 1,
    "career_return": 4,
    "ratio_now": 12.0,
    "ratio_after_prep": 12.67,
    "prep_needed": [
     "Book terminal time at RBS",
     "Actually do it: his resume currently claims Bloomberg falsely"
    ],
    "useful_outcome": "Makes the Bloomberg line on his resume TRUE"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Pricing outside university access not verified. Highest-priority honesty fix."
  },
  {
   "id": "sie-exam",
   "name": "FINRA SIE exam (self-enrolled)",
   "kind": "skill_builder",
   "track": "finance_general",
   "org": "FINRA",
   "url": "https://www.finra.org/registration-exams-ce/qualification-exams/securities-industry-essentials-exam",
   "sources": [
    "https://open-exam-prep.com/blog/sie-exam-without-firm-sponsorship-guide-2026.md"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Securities Industry Essentials exam; no sponsor needed; pass valid 4 years; signals commitment for wealth/S&T/AM roles.",
    "join": "Enroll in FINRA TESS as individual, schedule at Prometric (in person or online).",
    "gpa_min": null,
    "application": "$100 fee, 120-day window",
    "eligibility": "18+"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "~40-60 hrs study"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 5,
    "success_prob_now": 0.65,
    "success_prob_after_prep": 0.85,
    "weeks_to_ready": 6,
    "career_return": 5,
    "ratio_now": 5.42,
    "ratio_after_prep": 7.08,
    "prep_needed": [
     "Study guide + practice tests (AI-generated quizzes help)"
    ],
    "useful_outcome": "Certification line + real markets knowledge; strongest in wealth management and S&T"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Fee per secondary blog; confirm on FINRA. Validity commonly cited as 4 years."
  },
  {
   "id": "wsp-free-excel-crash",
   "name": "Wall Street Prep free Excel Crash Course / free modules",
   "kind": "skill_builder",
   "track": "finance_general",
   "org": "Wall Street Prep",
   "url": "https://www.wallstreetprep.com/",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free introductory Excel for finance content (shortcuts, functions, formatting).",
    "join": "Free signup.",
    "gpa_min": null,
    "application": "None",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Self-paced"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 3,
    "success_prob_now": 0.9,
    "success_prob_after_prep": 0.95,
    "weeks_to_ready": 2,
    "career_return": 5,
    "ratio_now": 15.0,
    "ratio_after_prep": 15.83,
    "prep_needed": [
     "Do it in real Excel, hands on keyboard"
    ],
    "useful_outcome": "Real Excel competence (his current level is ~zero)"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Free-offer availability not re-verified this run; check site."
  },
  {
   "id": "cfi-free-courses",
   "name": "CFI free courses (Excel Fundamentals, Accounting Fundamentals, Reading Financial Statements)",
   "kind": "skill_builder",
   "track": "finance_general",
   "org": "Corporate Finance Institute",
   "url": "https://corporatefinanceinstitute.com/",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free entry-level courses with completion certificates.",
    "join": "Free account.",
    "gpa_min": null,
    "application": "None",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Self-paced"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 3,
    "success_prob_now": 0.9,
    "success_prob_after_prep": 0.95,
    "weeks_to_ready": 3,
    "career_return": 5,
    "ratio_now": 15.0,
    "ratio_after_prep": 15.83,
    "prep_needed": [
     "Do accounting first, then Excel"
    ],
    "useful_outcome": "Foundations for the 3-statement/DCF skills he falsely listed"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Which courses remain free changes; not verified this run."
  },
  {
   "id": "mos-excel",
   "name": "Microsoft Office Specialist: Excel Associate certification",
   "kind": "skill_builder",
   "track": "finance_general",
   "org": "Microsoft / Certiport",
   "url": "https://certiport.pearsonvue.com/Certifications/Microsoft/MOS/Overview",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Proctored Excel certification; many universities offer free vouchers.",
    "join": "Check Rutgers for free vouchers; otherwise pay via Certiport.",
    "gpa_min": null,
    "application": "Exam fee (often free via school)",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "~20-30 hrs prep"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 4,
    "success_prob_now": 0.75,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 4,
    "career_return": 4,
    "ratio_now": 7.5,
    "ratio_after_prep": 9.0,
    "prep_needed": [
     "Finish WSP/CFI Excel first"
    ],
    "useful_outcome": "Verifiable Excel credential"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Fee/voucher availability at Rutgers not verified."
  },
  {
   "id": "damodaran-valuation",
   "name": "Aswath Damodaran free valuation course (NYU Stern)",
   "kind": "skill_builder",
   "track": "finance_general",
   "org": "NYU Stern / Damodaran",
   "url": "https://pages.stern.nyu.edu/~adamodar/",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free recorded valuation lectures and spreadsheets from the leading valuation professor.",
    "join": "Free online.",
    "gpa_min": null,
    "application": "None",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Self-paced"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 5,
    "success_prob_now": 0.8,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 6,
    "career_return": 5,
    "ratio_now": 8.0,
    "ratio_after_prep": 9.0,
    "prep_needed": [
     "Pair with building his own valuation tool"
    ],
    "useful_outcome": "Real valuation understanding for a stock pitch"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Not re-verified this run."
  },
  {
   "id": "ib-technicals-guide",
   "name": "Free IB technicals guides (BIWS/M&I/WSO free guides)",
   "kind": "skill_builder",
   "track": "ib",
   "org": "Breaking Into Wall Street / Mergers & Inquisitions",
   "url": "https://mergersandinquisitions.com/",
   "sources": [
    "https://mergersandinquisitions.com/low-gpa-investment-banking/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free articles/guides on accounting, valuation, DCF, LBO interview questions; M&I has a low-GPA strategy article.",
    "join": "Free online.",
    "gpa_min": null,
    "application": "None",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Self-paced"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 4,
    "success_prob_now": 0.85,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 6,
    "career_return": 6,
    "ratio_now": 12.75,
    "ratio_after_prep": 13.5,
    "prep_needed": [
     "Make Claude quiz him daily on the 400 questions"
    ],
    "useful_outcome": "Interview-ready technicals (his weakest area besides talking)"
   },
   "safe_to_suggest_without_asking": true,
   "notes": ""
  },
  {
   "id": "toastmasters",
   "name": "Toastmasters club (public, NJ)",
   "kind": "skill_builder",
   "track": "comm_skills",
   "org": "Toastmasters International",
   "url": "https://www.toastmasters.org/find-a-club",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Weekly public-speaking practice in a low-stakes group.",
    "join": "Find a club near New Brunswick; visit free as a guest.",
    "gpa_min": null,
    "application": "Small dues",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Weekly"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 4,
    "success_prob_now": 0.85,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 0,
    "career_return": 6,
    "ratio_now": 12.75,
    "ratio_after_prep": 13.5,
    "prep_needed": [
     "Show up as guest once"
    ],
    "useful_outcome": "Directly attacks his below-average communication score"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Local club availability not verified."
  },
  {
   "id": "hirevue-practice",
   "name": "Self-run AI mock interviews (Claude voice / Big Interview via career center)",
   "kind": "skill_builder",
   "track": "comm_skills",
   "org": "Various",
   "url": "https://careers.rutgers.edu/",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Record answers to behavioral and 'why finance' questions, get AI feedback, repeat.",
    "join": "Free with tools he already uses.",
    "gpa_min": null,
    "application": "None",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "15 min/day"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 2,
    "success_prob_now": 0.95,
    "success_prob_after_prep": 0.95,
    "weeks_to_ready": 0,
    "career_return": 7,
    "ratio_now": 22.17,
    "ratio_after_prep": 22.17,
    "prep_needed": [
     "Daily 15 minutes for 4 weeks"
    ],
    "useful_outcome": "Interview score from far-below-average toward average"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Rutgers career center may provide Big Interview; not verified."
  },
  {
   "id": "cfa-research-challenge",
   "name": "CFA Institute Research Challenge (CFA Society New York local)",
   "kind": "event",
   "track": "finance_general",
   "org": "CFA Institute / CFA Society New York",
   "url": "https://cfany.org/cfa-institute-research-challenge/",
   "sources": [
    "https://cfany.org/cfa-institute-research-challenge/",
    "https://www.cfainstitute.org/researchchallenge"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Teams of 3-5 write an equity research report and present on an assigned company; Rutgers has competed in the NY local.",
    "join": "Through a school faculty advisor; check if Rutgers team has a slot.",
    "gpa_min": null,
    "application": "Team selected by school",
    "eligibility": "Full-time students at participating schools, never competed before, no investment-management job"
   },
   "dates": {
    "deadline": "Registration was due 2026-11-17; substitutions until 2026-12-15 (passed)",
    "event": "Reports due Jan 15, 2027; local final Feb 24; regionals Apr 6-9; global May 2027"
   },
   "hard_gate": "must be on school team",
   "estimates": {
    "is_estimate": true,
    "effort": 8,
    "difficulty_now": 8,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.3,
    "weeks_to_ready": 8,
    "career_return": 8,
    "ratio_now": 0.0,
    "ratio_after_prep": 3.0,
    "prep_needed": [
     "Ask RBS finance faculty about joining next fall's team",
     "Learn equity research report format"
    ],
    "useful_outcome": "Strong finance resume line; top schools treat it as elite"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Verified NY timeline. Rutgers involvement is through RBS; it counts as national competition. 2027-28 cycle registration likely ~Nov 2027."
  },
  {
   "id": "rotman-itc",
   "name": "Rotman International Trading Competition (RITC)",
   "kind": "event",
   "track": "finance_general",
   "org": "University of Toronto Rotman",
   "url": "https://inside.rotman.utoronto.ca/financelab/",
   "sources": [
    "https://www.heysuccess.com/opportunity/The-Rotman-International-Trading-Competition-(RITC)-57279"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Team trading competition (algorithmic and manual cases) in Toronto, usually late Feb/March.",
    "join": "School team, often via finance/trading club.",
    "gpa_min": null,
    "application": "School team registration",
    "eligibility": "Students on a university team"
   },
   "dates": {
    "deadline": "Unverified for 2027 (usually team registration in fall)",
    "event": "Feb/Mar 2027 typically"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 7,
    "difficulty_now": 7,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.2,
    "weeks_to_ready": 8,
    "career_return": 7,
    "ratio_now": 0.5,
    "ratio_after_prep": 2.0,
    "prep_needed": [
     "Find out if Rutgers sends a team; algo case suits his coding"
    ],
    "useful_outcome": "Algo trading case is a natural fit for an AI builder"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "2027 dates not verified."
  },
  {
   "id": "rotman-online-trading",
   "name": "Rotman Online Trading Competition (RIT, online)",
   "kind": "event",
   "track": "finance_general",
   "org": "Rotman Finance Lab",
   "url": "https://www.utsc.utoronto.ca/thebridge/rotman-online-trading-competition-rotc",
   "sources": [
    "https://www.utsc.utoronto.ca/thebridge/rotman-online-trading-competition-rotc"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free online simulated trading competition on the RIT platform.",
    "join": "Register individually online.",
    "gpa_min": null,
    "application": "Free registration",
    "eligibility": "Students"
   },
   "dates": {
    "deadline": "Unverified (usually fall)",
    "event": "Online"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 4,
    "success_prob_now": 0.6,
    "success_prob_after_prep": 0.7,
    "weeks_to_ready": 1,
    "career_return": 4,
    "ratio_now": 8.0,
    "ratio_after_prep": 9.33,
    "prep_needed": [
     "Learn the RIT platform basics"
    ],
    "useful_outcome": "Low-cost trading competition line"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Dates not verified for 2027."
  },
  {
   "id": "imc-prosperity",
   "name": "IMC Prosperity (algorithmic trading challenge)",
   "kind": "event",
   "track": "ai_tech",
   "org": "IMC Trading",
   "url": "https://prosperity.imc.com/",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free global online algorithmic+manual trading game over ~2 weeks; teams write Python bots. Top teams get recruited.",
    "join": "Register online when it opens.",
    "gpa_min": null,
    "application": "Free",
    "eligibility": "Students worldwide"
   },
   "dates": {
    "deadline": "Typically opens ~March-April (unverified for 2027)",
    "event": "~2-3 weeks online"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 5,
    "success_prob_now": 0.4,
    "success_prob_after_prep": 0.6,
    "weeks_to_ready": 2,
    "career_return": 7,
    "ratio_now": 4.67,
    "ratio_after_prep": 7.0,
    "prep_needed": [
     "Python + Claude Code; read last year's write-ups"
    ],
    "useful_outcome": "Shows he can build trading systems; a top ranking is a real resume line for quant/S&T"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Exact 2027 dates not verified. Plays directly to his AI-coding strength."
  },
  {
   "id": "correlation-one-datathons",
   "name": "Correlation One / Citadel datathons",
   "kind": "event",
   "track": "ai_tech",
   "org": "Correlation One",
   "url": "https://www.correlation-one.com/",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Data science competitions sponsored by trading firms; top finishers get interviews.",
    "join": "Apply online.",
    "gpa_min": null,
    "application": "Online assessment",
    "eligibility": "Students"
   },
   "dates": {
    "deadline": "Unverified",
    "event": "Varies"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 7,
    "success_prob_now": 0.1,
    "success_prob_after_prep": 0.25,
    "weeks_to_ready": 4,
    "career_return": 7,
    "ratio_now": 1.17,
    "ratio_after_prep": 2.92,
    "prep_needed": [
     "Basic pandas/statistics practice"
    ],
    "useful_outcome": "Interviews at quant firms"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Program status for 2027 not verified."
  },
  {
   "id": "uchicago-stock-pitch",
   "name": "UChicago Intercollegiate Stock Pitch Competition",
   "kind": "event",
   "track": "finance_general",
   "org": "UChicago Trading/Business Club",
   "url": "https://www.tbc.uchicago.edu/pitch-competition",
   "sources": [
    "https://www.tbc.uchicago.edu/pitch-competition",
    "https://careeradvancement.uchicago.edu/student-opportunities/month-long-programs/uchicago-stock-pitch-competition/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Intercollegiate stock pitch competition; written pitch round then finals.",
    "join": "Submit pitch online as team.",
    "gpa_min": null,
    "application": "Written submission",
    "eligibility": "Undergrads"
   },
   "dates": {
    "deadline": "Spring 2027 (unverified; 2026 event was April 24)",
    "event": "~April 2027"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 7,
    "difficulty_now": 7,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.2,
    "weeks_to_ready": 8,
    "career_return": 7,
    "ratio_now": 0.5,
    "ratio_after_prep": 2.0,
    "prep_needed": [
     "Build one honest stock pitch with Damodaran-style valuation"
    ],
    "useful_outcome": "Stock pitch is the single best interview story for a low-GPA finance student"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "2027 dates not posted when checked."
  },
  {
   "id": "georgetown-stock-pitch",
   "name": "Georgetown Undergraduate Stock Pitch Competition",
   "kind": "event",
   "track": "finance_general",
   "org": "Georgetown Psaros Center",
   "url": "https://finpolicy.georgetown.edu/?p=5245",
   "sources": [
    "https://finpolicy.georgetown.edu/?p=5245"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Intercollegiate undergraduate stock pitch competition.",
    "join": "Online submission.",
    "gpa_min": null,
    "application": "Written submission",
    "eligibility": "Undergrads"
   },
   "dates": {
    "deadline": "Unverified for 2027",
    "event": "Unverified"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 7,
    "difficulty_now": 7,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.2,
    "weeks_to_ready": 8,
    "career_return": 7,
    "ratio_now": 0.5,
    "ratio_after_prep": 2.0,
    "prep_needed": [
     "Same pitch as above"
    ],
    "useful_outcome": "Reuse one pitch across competitions"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "2027 details not verified."
  },
  {
   "id": "cornell-stock-pitch",
   "name": "Cornell Undergraduate Stock Pitch Challenge",
   "kind": "event",
   "track": "finance_general",
   "org": "Cornell SC Johnson",
   "url": "https://business.cornell.edu/article/2025/10/behind-the-curtain",
   "sources": [
    "https://business.cornell.edu/article/2025/10/behind-the-curtain"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Fall intercollegiate stock pitch challenge.",
    "join": "Online submission.",
    "gpa_min": null,
    "application": "Written submission",
    "eligibility": "Undergrads"
   },
   "dates": {
    "deadline": "Fall 2027 (expected)",
    "event": "Oct (2025 event Oct 20)"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 7,
    "difficulty_now": 7,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.2,
    "weeks_to_ready": 10,
    "career_return": 7,
    "ratio_now": 0.5,
    "ratio_after_prep": 2.0,
    "prep_needed": [
     "Prepare pitch over spring/summer"
    ],
    "useful_outcome": "Resume line"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Fall-only; plan for Fall 2027."
  },
  {
   "id": "developerweek-hackathon",
   "name": "DeveloperWeek 2027 Hackathon (online + Santa Clara)",
   "kind": "event",
   "track": "ai_tech",
   "org": "DevNetwork",
   "url": "https://www.developerweek.com/NYC/hackathon/",
   "sources": [
    "https://www.developerweek.com/NYC/hackathon/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Open hackathon; online Jan 25-Feb 11, 2027, in-person finals Feb 10-11 in Santa Clara; ~$12.5k prizes.",
    "join": "Pre-register on Devpost.",
    "gpa_min": null,
    "application": "Free registration",
    "eligibility": "Open to everyone"
   },
   "dates": {
    "deadline": "Devpost pre-registration before Jan 25, 2027",
    "event": "Jan 25-Feb 11, 2027 online"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 3,
    "success_prob_now": 0.85,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 0,
    "career_return": 5,
    "ratio_now": 10.62,
    "ratio_after_prep": 11.25,
    "prep_needed": [
     "Pick a finance+AI idea"
    ],
    "useful_outcome": "Shipped project + possible prize, remote"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Verified dates. Participation is near-certain; winning ~10-15%."
  },
  {
   "id": "mlh-global-hack-week",
   "name": "MLH Global Hack Week + MLH season hackathons",
   "kind": "event",
   "track": "ai_tech",
   "org": "Major League Hacking",
   "url": "https://ghw.mlh.com/events",
   "sources": [
    "https://ghw.mlh.com/events",
    "https://mlh.com/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free week-long online hack weeks (AI, API, etc.) plus a season calendar of in-person student hackathons (Jan-Apr spring season).",
    "join": "Register free on mlh.com.",
    "gpa_min": null,
    "application": "Free",
    "eligibility": "Students"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Monthly"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 2,
    "success_prob_now": 0.95,
    "success_prob_after_prep": 0.95,
    "weeks_to_ready": 0,
    "career_return": 4,
    "ratio_now": 19.0,
    "ratio_after_prep": 19.0,
    "prep_needed": [
     "Ship something small each week"
    ],
    "useful_outcome": "Fast portfolio items + hackathon wins"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Spring 2027 calendar not individually verified."
  },
  {
   "id": "hackprinceton",
   "name": "HackPrinceton (spring 2027 edition)",
   "kind": "event",
   "track": "ai_tech",
   "org": "Princeton University",
   "url": "https://hackprinceton.com/",
   "sources": [
    "https://hackprinceton.com/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "36-hour in-person hackathon at Princeton, NJ (Fall 2026 was Nov 13-15). Runs fall and spring.",
    "join": "Apply on site.",
    "gpa_min": null,
    "application": "Application",
    "eligibility": "Enrolled undergrad/grad students"
   },
   "dates": {
    "deadline": "Spring 2027 application dates unverified",
    "event": "Spring 2027 (unverified)"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 3,
    "success_prob_now": 0.75,
    "success_prob_after_prep": 0.85,
    "weeks_to_ready": 0,
    "career_return": 5,
    "ratio_now": 7.5,
    "ratio_after_prep": 8.5,
    "prep_needed": [
     "Team up; pre-plan a fintech AI hack"
    ],
    "useful_outcome": "Hackathon win in NJ; recruiters sponsor"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Only fall 2026 dates verified (closed). Spring edition historically in April."
  },
  {
   "id": "nyc-student-hackathons",
   "name": "NYC student hackathons (HackNYU, Columbia DevFest, Cornell Tech AI hackathon)",
   "kind": "event",
   "track": "ai_tech",
   "org": "NYU / Columbia / Cornell Tech",
   "url": "https://hackathon.cornell.edu/ai",
   "sources": [
    "https://hackathon.cornell.edu/ai"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Spring student hackathons in NYC, often with fintech/AI tracks and bank/fund sponsors.",
    "join": "Apply on each site.",
    "gpa_min": null,
    "application": "Application",
    "eligibility": "Students (some school-restricted)"
   },
   "dates": {
    "deadline": "Spring 2027, dates unverified",
    "event": "Feb-Apr 2027 typically"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 3,
    "success_prob_now": 0.7,
    "success_prob_after_prep": 0.8,
    "weeks_to_ready": 0,
    "career_return": 6,
    "ratio_now": 8.4,
    "ratio_after_prep": 9.6,
    "prep_needed": [
     "Prepare a fintech idea + demo script"
    ],
    "useful_outcome": "Meet sponsor engineers/recruiters from banks while doing what he is good at"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Dates and open-eligibility not verified per event."
  },
  {
   "id": "kaggle-competitions",
   "name": "Kaggle competitions (finance/time-series)",
   "kind": "event",
   "track": "ai_tech",
   "org": "Kaggle",
   "url": "https://www.kaggle.com/competitions",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Always-on data science competitions, some sponsored by trading firms.",
    "join": "Free account.",
    "gpa_min": null,
    "application": "None",
    "eligibility": "Anyone"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Rolling"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 5,
    "success_prob_now": 0.5,
    "success_prob_after_prep": 0.6,
    "weeks_to_ready": 2,
    "career_return": 4,
    "ratio_now": 4.0,
    "ratio_after_prep": 4.8,
    "prep_needed": [
     "Pick a finance competition"
    ],
    "useful_outcome": "Public ranking/notebooks as proof of skill"
   },
   "safe_to_suggest_without_asking": true,
   "notes": ""
  },
  {
   "id": "seo-career",
   "name": "SEO Career (Sponsors for Educational Opportunity)",
   "kind": "program",
   "track": "ib",
   "org": "SEO",
   "url": "https://career.seo-usa.org/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Training + summer internship placement at banks/funds for underrepresented students.",
    "join": "Online application.",
    "gpa_min": "3.2 (3.0 may be considered)",
    "application": "Application + interviews",
    "eligibility": "Freshman-junior, all majors"
   },
   "dates": {
    "deadline": "Summer class closes mid-April 2027 (expected)",
    "event": "Multi-phase"
   },
   "hard_gate": "GPA 3.2 (3.0 maybe)",
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 8,
    "success_prob_now": 0.04,
    "success_prob_after_prep": 0.1,
    "weeks_to_ready": 6,
    "career_return": 9,
    "ratio_now": 0.6,
    "ratio_after_prep": 1.5,
    "prep_needed": [
     "Confirm demographic eligibility",
     "Raise GPA after Fall 2026 grades"
    ],
    "useful_outcome": "Best-in-class placement if admitted"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Listed for completeness (caller excluded SEO/MLT/Greenwood as 'known'). At 3.01 he is under the stated floor."
  },
  {
   "id": "mlt-career-prep",
   "name": "MLT Career Prep",
   "kind": "program",
   "track": "finance_general",
   "org": "Management Leadership for Tomorrow",
   "url": "https://mlt.org/career-prep",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "20+ month coaching program for underrepresented sophomores; strong bank/consulting placement.",
    "join": "Online application.",
    "gpa_min": "No minimum; ~3.0 competitive",
    "application": "Application + interview",
    "eligibility": "Sophomores, grad Fall 2028-Summer 2029, US citizen/PR/DACA"
   },
   "dates": {
    "deadline": "2027-01-15 (final)",
    "event": "Multi-year"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 7,
    "success_prob_now": 0.08,
    "success_prob_after_prep": 0.15,
    "weeks_to_ready": 3,
    "career_return": 9,
    "ratio_now": 1.2,
    "ratio_after_prep": 2.25,
    "prep_needed": [
     "Confirm eligibility",
     "Honest resume",
     "Essays"
    ],
    "useful_outcome": "Coaching + firm access"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Deadline 3.5 weeks away. Only if underrepresented; demographics unknown. Listed although caller considers MLT known."
  },
  {
   "id": "inroads",
   "name": "INROADS paid internship program",
   "kind": "program",
   "track": "corporate_finance",
   "org": "INROADS",
   "url": "https://inroads.org/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Multi-year paid internships with corporate partners, plus training.",
    "join": "Online application.",
    "gpa_min": "~3.0 (unverified)",
    "application": "Application + interviews",
    "eligibility": "Underrepresented students encouraged"
   },
   "dates": {
    "deadline": "Priority deadlines historically Nov 1 and Mar 1 (next: ~2027-03-01, unverified)",
    "event": "Summer internships"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 5,
    "success_prob_now": 0.15,
    "success_prob_after_prep": 0.3,
    "weeks_to_ready": 6,
    "career_return": 7,
    "ratio_now": 2.1,
    "ratio_after_prep": 4.2,
    "prep_needed": [
     "Polish resume",
     "Behavioral prep"
    ],
    "useful_outcome": "Paid corporate internship; lower bar than banks"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Dates historical, unverified."
  },
  {
   "id": "girls-who-invest-scholars",
   "name": "Girls Who Invest Scholars Program (now all genders)",
   "kind": "program",
   "track": "finance_general",
   "org": "Girls Who Invest",
   "url": "https://girlswhoinvest.org/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free asset-management curriculum + intensive; open to all genders per aggregator.",
    "join": "Online application.",
    "gpa_min": "None required",
    "application": "Application",
    "eligibility": "Freshmen/sophomores grad fall 2028-spring 2030"
   },
   "dates": {
    "deadline": "2026-10-15 (passed)",
    "event": "Through April 2027"
   },
   "hard_gate": "class-year window",
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 5,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.3,
    "weeks_to_ready": 4,
    "career_return": 7,
    "ratio_now": 0.0,
    "ratio_after_prep": 5.25,
    "prep_needed": [
     "Apply next cycle if still in class-year window"
    ],
    "useful_outcome": "Asset management pipeline"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Aggregator says all genders now; verify. CLOSED for the 2026-27 cycle; kept for calendar planning. If he is still sophomore-eligible next fall it reopens ~Sep-Oct 2027, otherwise not applicable."
  },
  {
   "id": "wall-street-bound",
   "name": "Wall Street Bound - Wall Street Direct",
   "kind": "program",
   "track": "ib",
   "org": "Wall Street Bound",
   "url": "https://wallstreetbound.org/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Four-month finance training program for underrepresented students.",
    "join": "Online application.",
    "gpa_min": null,
    "application": "Application",
    "eligibility": "Varies"
   },
   "dates": {
    "deadline": "Next cohort TBD",
    "event": "Four months"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 5,
    "success_prob_now": 0.15,
    "success_prob_after_prep": 0.3,
    "weeks_to_ready": 4,
    "career_return": 7,
    "ratio_now": 2.1,
    "ratio_after_prep": 4.2,
    "prep_needed": [
     "Watch for cohort opening"
    ],
    "useful_outcome": "Technical training + network"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Cohort timing unknown."
  },
  {
   "id": "extern-externships",
   "name": "Extern remote externships (finance/consulting projects)",
   "kind": "program",
   "track": "finance_general",
   "org": "Extern",
   "url": "https://www.extern.com/",
   "sources": [
    "https://www.extern.com/post/investment-banking-internships-2028-guide"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Short remote project-based 'externships' with companies; open-access, some free.",
    "join": "Apply online.",
    "gpa_min": null,
    "application": "Light application",
    "eligibility": "Students"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "4-8 week remote projects"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 3,
    "success_prob_now": 0.6,
    "success_prob_after_prep": 0.75,
    "weeks_to_ready": 0,
    "career_return": 4,
    "ratio_now": 6.0,
    "ratio_after_prep": 7.5,
    "prep_needed": [
     "Pick a finance/valuation externship"
    ],
    "useful_outcome": "Experience line with real deliverables"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Pricing/free status varies; recruiters weigh lightly."
  },
  {
   "id": "future-founders-fellowship",
   "name": "Future Founders Fellowship",
   "kind": "program",
   "track": "ai_tech",
   "org": "Future Founders",
   "url": "https://www.futurefounders.com/fellowship",
   "sources": [
    "https://hub.causo.ai/guides/fellowships-for-young-founders"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Year-long coaching for US founders 18-30 who own equity in a business.",
    "join": "Online application.",
    "gpa_min": null,
    "application": "Application; $250 retreat fee",
    "eligibility": "US founders 18-30, must own/run a business"
   },
   "dates": {
    "deadline": "Regular decision 2027-01-10 (early was Dec 6, 2026)",
    "event": "Mar-Nov 2027"
   },
   "hard_gate": "must have a business",
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 6,
    "success_prob_now": 0.1,
    "success_prob_after_prep": 0.25,
    "weeks_to_ready": 3,
    "career_return": 5,
    "ratio_now": 1.0,
    "ratio_after_prep": 2.5,
    "prep_needed": [
     "Incorporate/launch a real product with users first"
    ],
    "useful_outcome": "Founder network"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Dates from secondary guide, not official page."
  },
  {
   "id": "claude-builder-club",
   "name": "Claude Builder Club / Claude Campus Program (Anthropic)",
   "kind": "program",
   "track": "ai_tech",
   "org": "Anthropic",
   "url": "https://claude.com/programs/campus",
   "sources": [
    "https://claude.com/programs/campus"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Undergrad leads a campus AI-builder club (workshops, hackathons, demo nights, API credits) with a USD 3,600 stipend.",
    "join": "Application form on claude.com/programs/campus.",
    "gpa_min": null,
    "application": "Free application; AI fluency/Claude proficiency expected",
    "eligibility": "18+, undergrad, work authorization"
   },
   "dates": {
    "deadline": "Fall 2026 cohort closed; window was Sep 1-12; next likely ~Sep 2027",
    "event": "Sep-Jun"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 5,
    "success_prob_now": 0.25,
    "success_prob_after_prep": 0.45,
    "weeks_to_ready": 8,
    "career_return": 7,
    "ratio_now": 3.5,
    "ratio_after_prep": 6.3,
    "prep_needed": [
     "Build a public portfolio of Claude Code projects",
     "Start running informal AI workshops at RBS now as proof"
    ],
    "useful_outcome": "Paid leadership role, Anthropic network, and a 'founded AI club' line that differentiates a low-GPA finance student"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Verified on official page. If Rutgers already has a club, offer to co-run or help."
  },
  {
   "id": "openai-student-collective",
   "name": "OpenAI Student Collective - Campus Lead",
   "kind": "program",
   "track": "ai_tech",
   "org": "OpenAI",
   "url": "https://openai.com/student-collective/",
   "sources": [
    "https://openai.com/student-collective/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Paired campus leads run ChatGPT/Codex workshops and studio hours; stipend each semester.",
    "join": "Form + two 60-sec videos.",
    "gpa_min": null,
    "application": "Written + video application",
    "eligibility": "18+, undergrad, grad after Dec 2027, 4-6 hrs/wk, not ambassador for another AI company"
   },
   "dates": {
    "deadline": "US Fall 2026 cohort closed; next cohort likely summer 2027",
    "event": "Aug-Jun"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 5,
    "success_prob_now": 0.2,
    "success_prob_after_prep": 0.4,
    "weeks_to_ready": 8,
    "career_return": 7,
    "ratio_now": 2.8,
    "ratio_after_prep": 5.6,
    "prep_needed": [
     "Same portfolio as Claude club"
    ],
    "useful_outcome": "Paid leadership + OpenAI network"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Verified. Exclusivity rule: cannot also be an Anthropic ambassador; choose one."
  },
  {
   "id": "yc-summer-fellows",
   "name": "YC Summer Fellows Grants",
   "kind": "program",
   "track": "ai_tech",
   "org": "Y Combinator",
   "url": "https://www.ycombinator.com/blog/summer-fellows",
   "sources": [
    "https://www.ycombinator.com/blog/summer-fellows"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "$20k cash + ~$90k compute credits for undergrads to build their own (AI-focused) technical project over summer; Demo Day in August.",
    "join": "Apply online.",
    "gpa_min": null,
    "application": "Application + 15-min video interview (end of March)",
    "eligibility": "Undergrad CS or engineering students (individuals)"
   },
   "dates": {
    "deadline": "Applications open; shortlist interviews end of March (year on page unverified)",
    "event": "Jun 15 kickoff - Aug 22 Demo Day"
   },
   "hard_gate": "CS/engineering students",
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 8,
    "success_prob_now": 0.03,
    "success_prob_after_prep": 0.08,
    "weeks_to_ready": 8,
    "career_return": 9,
    "ratio_now": 0.54,
    "ratio_after_prep": 1.44,
    "prep_needed": [
     "Ship an impressive public AI project with real users before applying",
     "Frame as technical builder despite finance major"
    ],
    "useful_outcome": "Life-changing if won; even the application forces a strong project"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Page says 'applications open now' but the year is not stated; verify it is the 2027 cycle. Business majors may be outside 'CS or engineering' wording."
  },
  {
   "id": "neo-scholars",
   "name": "Neo Scholars",
   "kind": "program",
   "track": "ai_tech",
   "org": "Neo",
   "url": "https://neo.com/scholars",
   "sources": [
    "https://hub.causo.ai/guides/how-to-apply-to-neo-scholars"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Mentorship + startup recruiting access for top technical undergrads; optional residency with $40k grant.",
    "join": "Technical assessment + live technical interviews.",
    "gpa_min": null,
    "application": "Technical assessment",
    "eligibility": "Undergrads graduating Winter 2026 or later, US/Canada"
   },
   "dates": {
    "deadline": "May-Jun 2027 window (expected; be ready by May 1)",
    "event": "Scholars announced Sep 2027"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 9,
    "success_prob_now": 0.02,
    "success_prob_after_prep": 0.05,
    "weeks_to_ready": 12,
    "career_return": 8,
    "ratio_now": 0.27,
    "ratio_after_prep": 0.67,
    "prep_needed": [
     "Real CS fundamentals; assessments are coding tests, not AI-assisted"
    ],
    "useful_outcome": "Elite startup network"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Hard for a non-CS student; dates from secondary guide."
  },
  {
   "id": "z-fellows",
   "name": "Z Fellows",
   "kind": "program",
   "track": "ai_tech",
   "org": "Z Fellows",
   "url": "https://www.zfellows.com/",
   "sources": [
    "https://hub.causo.ai/guides/fellowships-for-young-founders"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "One-week builder program; optional $10k investment.",
    "join": "Rolling online application.",
    "gpa_min": null,
    "application": "Short application",
    "eligibility": "No age limit; students welcome"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "1 week"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 7,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.15,
    "weeks_to_ready": 6,
    "career_return": 7,
    "ratio_now": 1.17,
    "ratio_after_prep": 3.5,
    "prep_needed": [
     "Have a shipped product with traction"
    ],
    "useful_outcome": "Founder network + small check"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Terms from secondary source."
  },
  {
   "id": "emergent-ventures",
   "name": "Emergent Ventures grant (Mercatus)",
   "kind": "program",
   "track": "ai_tech",
   "org": "Mercatus Center",
   "url": "https://www.mercatus.org/emergent-ventures",
   "sources": [
    "https://hub.causo.ai/guides/fellowships-for-young-founders"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Grants for ambitious individuals/projects; simple application.",
    "join": "Online application.",
    "gpa_min": null,
    "application": "Short application",
    "eligibility": "Worldwide, 13+"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "n/a"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 6,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.12,
    "weeks_to_ready": 4,
    "career_return": 6,
    "ratio_now": 1.5,
    "ratio_after_prep": 3.6,
    "prep_needed": [
     "Clear project pitch"
    ],
    "useful_outcome": "Small grant + notable line"
   },
   "safe_to_suggest_without_asking": true,
   "notes": ""
  },
  {
   "id": "1517-medici",
   "name": "1517 Medici Project grant",
   "kind": "program",
   "track": "ai_tech",
   "org": "1517 Fund",
   "url": "https://www.1517fund.com/medici",
   "sources": [
    "https://hub.causo.ai/guides/fellowships-for-young-founders"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Small no-equity grants (from $1k) for students' outside-of-school projects.",
    "join": "Apply by email.",
    "gpa_min": null,
    "application": "Email application",
    "eligibility": "North America HS/college students and dropouts"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "n/a"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 4,
    "success_prob_now": 0.15,
    "success_prob_after_prep": 0.3,
    "weeks_to_ready": 2,
    "career_return": 5,
    "ratio_now": 3.75,
    "ratio_after_prep": 7.5,
    "prep_needed": [
     "One-page project description + demo"
    ],
    "useful_outcome": "Funding for his AI project + credibility"
   },
   "safe_to_suggest_without_asking": true,
   "notes": ""
  },
  {
   "id": "gsoc-2027",
   "name": "Google Summer of Code 2027",
   "kind": "program",
   "track": "ai_tech",
   "org": "Google",
   "url": "https://developers.google.com/open-source/gsoc/timeline",
   "sources": [
    "https://opensource.googleblog.com/2026/12/collaborate-code-create-gsoc-2027-is-here.html"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Paid summer open-source contribution program for beginners to open source, mentored by orgs.",
    "join": "Pick an org (list announced after Feb 2), contribute early, submit proposal.",
    "gpa_min": null,
    "application": "Proposal",
    "eligibility": "18+, students or beginners to open source (see rules)"
   },
   "dates": {
    "deadline": "Contributor applications 2027-03-15 to 2027-03-30",
    "event": "Summer 2027"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 7,
    "difficulty_now": 7,
    "success_prob_now": 0.1,
    "success_prob_after_prep": 0.25,
    "weeks_to_ready": 10,
    "career_return": 6,
    "ratio_now": 0.86,
    "ratio_after_prep": 2.14,
    "prep_needed": [
     "Start contributing to a finance/AI open-source org in Feb (e.g. quant libraries)",
     "Must understand code, not just generate it"
    ],
    "useful_outcome": "Paid summer + public code record; a fintech-org project bridges finance and tech"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Verified dates on Google blog. Stipend not stated on that page."
  },
  {
   "id": "thiel-fellowship",
   "name": "Thiel Fellowship",
   "kind": "program",
   "track": "ai_tech",
   "org": "Thiel Foundation",
   "url": "https://thielfellowship.org/",
   "sources": [
    "https://hub.causo.ai/guides/fellowships-for-young-founders"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "$250k over two years to build instead of attending college.",
    "join": "Year-round application.",
    "gpa_min": null,
    "application": "Application",
    "eligibility": "22 or younger; must leave school"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "2 years"
   },
   "hard_gate": "must leave school",
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 10,
    "success_prob_now": 0.01,
    "success_prob_after_prep": 0.02,
    "weeks_to_ready": 20,
    "career_return": 5,
    "ratio_now": 0.17,
    "ratio_after_prep": 0.33,
    "prep_needed": [
     "n/a"
    ],
    "useful_outcome": "Not recommended"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Included only for completeness; requires dropping out."
  },
  {
   "id": "contrary-research",
   "name": "Contrary Research fellowship / student venture scout programs",
   "kind": "program",
   "track": "ai_tech",
   "org": "Contrary and similar VCs",
   "url": "https://contrary.com/",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Student venture scout/research roles writing startup memos; bridges finance and AI.",
    "join": "Online application.",
    "gpa_min": null,
    "application": "Application + writing sample",
    "eligibility": "Students"
   },
   "dates": {
    "deadline": "Rolling / cohort-based (unverified)",
    "event": "Part-time"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 6,
    "success_prob_now": 0.1,
    "success_prob_after_prep": 0.25,
    "weeks_to_ready": 4,
    "career_return": 7,
    "ratio_now": 1.75,
    "ratio_after_prep": 4.38,
    "prep_needed": [
     "Write 2 public startup deep-dives using AI research"
    ],
    "useful_outcome": "VC-adjacent experience line that uses both finance and AI interest"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Program details not verified this run."
  },
  {
   "id": "ai-engineer-nyc-2027",
   "name": "AI Engineer NYC 2027",
   "kind": "event",
   "track": "ai_tech",
   "org": "AI Engineer",
   "url": "https://www.ai.engineer/nyc/2027",
   "sources": [
    "https://www.ai.engineer/nyc/2027"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Large AI engineering conference at Javits Center.",
    "join": "Buy ticket or volunteer.",
    "gpa_min": null,
    "application": "Ticket (price TBA)",
    "eligibility": "Open"
   },
   "dates": {
    "deadline": "TBA",
    "event": "October 2027 (dates TBC), Javits Center NYC"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 3,
    "success_prob_now": 0.7,
    "success_prob_after_prep": 0.8,
    "weeks_to_ready": 0,
    "career_return": 5,
    "ratio_now": 8.75,
    "ratio_after_prep": 10.0,
    "prep_needed": [
     "Ask organizers about volunteer/student tickets"
    ],
    "useful_outcome": "Meet AI engineers/startups hiring"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Student pricing not listed."
  },
  {
   "id": "ny-tech-week",
   "name": "NY Tech Week (a16z-organized, hundreds of free events)",
   "kind": "event",
   "track": "ai_tech",
   "org": "Tech Week / a16z",
   "url": "https://www.tech-week.com/",
   "sources": [
    "https://www.tech-week.com/calendar/nyc/tracks/students"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Week of mostly free startup/AI/fintech events across NYC, including a student track.",
    "join": "RSVP to individual events (many via Luma/Partiful).",
    "gpa_min": null,
    "application": "RSVP; some events selective",
    "eligibility": "Open"
   },
   "dates": {
    "deadline": "2027 calendar TBA",
    "event": "Usually early June (unverified for 2027)"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 3,
    "success_prob_now": 0.8,
    "success_prob_after_prep": 0.85,
    "weeks_to_ready": 0,
    "career_return": 6,
    "ratio_now": 16.0,
    "ratio_after_prep": 17.0,
    "prep_needed": [
     "Pick 3 small events; prepare a 20-second self-intro"
    ],
    "useful_outcome": "Startup internship leads + low-pressure networking practice"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "2027 dates not published."
  },
  {
   "id": "ny-fintech-week",
   "name": "New York FinTech Week",
   "kind": "event",
   "track": "finance_general",
   "org": "NY FinTech Week",
   "url": "https://infosec-conferences.com/event/20260427-new-york-fintech-week-2026/",
   "sources": [
    "https://infosec-conferences.com/event/20260427-new-york-fintech-week-2026/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Annual fintech conference week in NYC (2026 edition started Apr 27).",
    "join": "Register; look for student passes.",
    "gpa_min": null,
    "application": "Ticket",
    "eligibility": "Open"
   },
   "dates": {
    "deadline": "2027 dates unverified",
    "event": "Late April (2026 pattern)"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 4,
    "success_prob_now": 0.6,
    "success_prob_after_prep": 0.7,
    "weeks_to_ready": 0,
    "career_return": 6,
    "ratio_now": 9.0,
    "ratio_after_prep": 10.5,
    "prep_needed": [
     "Ask about student/volunteer passes"
    ],
    "useful_outcome": "Fintech startup and bank-innovation contacts"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Official site not verified; source is an event aggregator."
  },
  {
   "id": "gdg-nyc-build-with-ai",
   "name": "GDG NYC Build with AI hackathons/meetups",
   "kind": "event",
   "track": "ai_tech",
   "org": "Google Developer Group NYC",
   "url": "https://gdg.community.dev/events/details/google-gdg-nyc-presents-nyc-build-with-ai-hackathon-nyu-tandon-engineering-school-part-of-nyc-open-data-week-day-i/",
   "sources": [
    "https://gdg.community.dev/events/details/google-gdg-nyc-presents-nyc-build-with-ai-hackathon-nyu-tandon-engineering-school-part-of-nyc-open-data-week-day-i/",
    "https://www.meetup.com/gdgnyc/events/313516042/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free community AI hackathons and meetups (e.g. at NYU Tandon during NYC Open Data Week, March).",
    "join": "RSVP on GDG/Meetup.",
    "gpa_min": null,
    "application": "Free RSVP",
    "eligibility": "Open"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "NYC Open Data Week typically March"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 2,
    "success_prob_now": 0.9,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 0,
    "career_return": 5,
    "ratio_now": 15.0,
    "ratio_after_prep": 15.0,
    "prep_needed": [
     "RSVP"
    ],
    "useful_outcome": "Easy builder networking"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "2027 specific dates not verified."
  },
  {
   "id": "luma-nyc-ai-meetups",
   "name": "NYC AI builder meetups (Claude/Anthropic community, Cursor, AI Tinkerers on Luma)",
   "kind": "event",
   "track": "ai_tech",
   "org": "Various",
   "url": "https://luma.com/",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Frequent free demo nights and meetups in NYC where builders show projects.",
    "join": "Follow NYC AI calendars on Luma; RSVP.",
    "gpa_min": null,
    "application": "Free RSVP",
    "eligibility": "Open"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Weekly"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 3,
    "success_prob_now": 0.85,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 0,
    "career_return": 5,
    "ratio_now": 14.17,
    "ratio_after_prep": 15.0,
    "prep_needed": [
     "Bring a 2-minute demo of something he built"
    ],
    "useful_outcome": "Demo-first networking that suits weak small-talk skills"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Specific event series not verified."
  },
  {
   "id": "cfany-student-events",
   "name": "CFA Society New York student events",
   "kind": "event",
   "track": "finance_general",
   "org": "CFA Society New York",
   "url": "https://cfany.org/",
   "sources": [
    "https://cfany.org/cfa-institute-research-challenge/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Finance society events, some open to students (career panels, Research Challenge finals audience).",
    "join": "Check cfany.org calendar.",
    "gpa_min": null,
    "application": "Registration",
    "eligibility": "Students (some events)"
   },
   "dates": {
    "deadline": "Rolling",
    "event": "Varies"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 4,
    "success_prob_now": 0.6,
    "success_prob_after_prep": 0.7,
    "weeks_to_ready": 0,
    "career_return": 5,
    "ratio_now": 10.0,
    "ratio_after_prep": 11.67,
    "prep_needed": [
     "Attend as listener"
    ],
    "useful_outcome": "Exposure to asset management professionals"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Student access per event not verified."
  },
  {
   "id": "out-for-undergrad",
   "name": "Out for Undergrad (O4U) Business/Tech conferences",
   "kind": "event",
   "track": "finance_general",
   "org": "Out for Undergrad",
   "url": "https://www.outforundergrad.org/",
   "sources": [
    "https://prospectrockpartners.com/early-insight-programs-for-2027/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "LGBTQ+ undergrad conferences with banks/consulting firms (NYC Oct 2026).",
    "join": "Application.",
    "gpa_min": null,
    "application": "Application",
    "eligibility": "LGBTQ+ undergrads"
   },
   "dates": {
    "deadline": "Next cycle early 2027",
    "event": "Fall 2027 conference"
   },
   "hard_gate": "LGBTQ+ only",
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 5,
    "success_prob_now": 0.0,
    "success_prob_after_prep": 0.3,
    "weeks_to_ready": 4,
    "career_return": 7,
    "ratio_now": 0.0,
    "ratio_after_prep": 5.25,
    "prep_needed": [
     "Only if applicable"
    ],
    "useful_outcome": "Strong firm access"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Identity-gated; include only if applicable."
  }
 ]
};
