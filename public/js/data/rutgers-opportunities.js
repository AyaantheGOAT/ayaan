// Rutgers research dataset (checked 2026-12-20), as a JS module so it loads anywhere.
export default {
 "meta": {
  "generated_at": "2026-12-20",
  "purpose": "Dataset of Rutgers clubs, programs, events, skill builders and sample postings, scored for a student starting from zero (low GPA, little on resume, beginner communication).",
  "profile_assumptions": {
   "gpa": "below 3.0 (assumed; replace with real value)",
   "class_year": "unknown: eligibility is listed per item",
   "experience": "none in finance",
   "communication": "beginner; to be replaced by interview test score"
  },
  "scoring": {
   "effort": "1-10, time + stress for this profile",
   "difficulty_now": "1-10",
   "success_prob_now": "0-1 chance of a useful outcome today",
   "success_prob_after_prep": "0-1 after weeks_to_ready of listed prep",
   "career_return": "1-10 value toward finance/IB",
   "ratio": "return * probability / effort * 10",
   "note": "Everything under 'estimates' is a judgment call, not sourced data. 'facts' fields come from the cited pages as checked on generated_at."
  },
  "app_hooks": {
   "recompute": "When the real GPA and comm score arrive, zero out p_now for any item whose hard_gate fails and scale p_now for networking/interview items by comm score.",
   "safe_to_suggest_without_asking": "True means low-stakes (open meetings, free courses); false means ask before scheduling. Never auto-sign-up."
  }
 },
 "opportunities": [
  {
   "id": "libor-general",
   "name": "LIBOR general body meetings (listen only)",
   "kind": "club",
   "track": "ib",
   "org": "Little Investment Bankers of Rutgers",
   "url": "https://rulibor.com",
   "sources": [
    "https://myrbs.business.rutgers.edu/node/2121"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "RBS-NB club for front-office finance (IB, S&T, research, AM). Meetings, interview prep workshops, alumni and firm events. Claims 1,100+ alumni on Wall Street and 25+ partner firms.",
    "join": "Mailing list at rulibor.com/connect, Instagram @ru_libor, rulibor@gmail.com",
    "gpa_min": null,
    "application": "Not published for general meetings"
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 3,
    "success_prob_now": 0.9,
    "success_prob_after_prep": 0.95,
    "weeks_to_ready": 0,
    "career_return": 6,
    "ratio_now": 18.0,
    "ratio_after_prep": 19.0,
    "prep_needed": [
     "Join mailing list",
     "Sit in the back and take notes; no talking required"
    ],
    "useful_outcome": "Learn the recruiting calendar and vocabulary; get on the radar"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Lowest-stakes way into the most valuable finance club on campus. Membership mechanics are not published; confirm at the first meeting."
  },
  {
   "id": "libor-active",
   "name": "LIBOR active member: resume review, resume bundle, e-board chats",
   "kind": "club",
   "track": "ib",
   "org": "Little Investment Bankers of Rutgers",
   "url": "https://rulibor.com",
   "sources": [
    "https://myrbs.business.rutgers.edu/node/2121"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Members can submit resumes for bundles sent to senior alumni and get e-board help with resumes, networking and interviews.",
    "gpa_min": null,
    "application": "Not published"
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 8,
    "success_prob_now": 0.2,
    "success_prob_after_prep": 0.6,
    "weeks_to_ready": 10,
    "career_return": 8,
    "ratio_now": 2.7,
    "ratio_after_prep": 8.0,
    "prep_needed": [
     "A one-page resume with at least 2 real lines (see consulting CAP, Forage, part-time job)",
     "A 60-second 'why finance' story rehearsed out loud 20+ times",
     "Basic technicals: 3 statements, EV vs equity value, DCF in words",
     "6+ weeks of Toastmasters or mock interviews"
    ],
    "useful_outcome": "Resume in front of senior alumni; a few warm contacts"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "This is the 'LIBOR is turbo hard right now' step. Resume bundles go to senior alumni, so a weak resume wastes the shot. Wait until the resume has content."
  },
  {
   "id": "libor-summit",
   "name": "LIBOR Finance Summit (NYC alumni networking night)",
   "kind": "event",
   "track": "ib",
   "org": "LIBOR + Financial Alumni Network",
   "url": "https://rulibor.com",
   "sources": [
    "https://business.rutgers.edu/news/investment-alumni-connections-pays-student-club",
    "https://myrbs.business.rutgers.edu/node/2501"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Annual spring summit at a bank in Manhattan: panel plus networking reception. ~350 attendees in 2017 (Goldman Sachs HQ); 2019 edition at Credit Suisse, 11 Madison Ave.",
    "tickets": "Contact rulibor@gmail.com",
    "gpa_min": null
   },
   "dates": {
    "typical": "April (past: Apr 24 2017, Apr 11 2019); 2027 date not yet published"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 7,
    "difficulty_now": 9,
    "success_prob_now": 0.1,
    "success_prob_after_prep": 0.45,
    "weeks_to_ready": 14,
    "career_return": 8,
    "ratio_now": 1.1,
    "ratio_after_prep": 5.1,
    "prep_needed": [
     "Everything in libor-active",
     "Practice 3-minute networking conversations with 10+ people first (career fair is the rehearsal)",
     "Prepared questions for 3 named alumni you looked up on LinkedIn"
    ],
    "useful_outcome": "1-3 alumni who will take a follow-up call"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "High return but a networking room is the hardest format for someone still building communication skills. Target the spring 2027 one only if prep starts now; otherwise spring 2028."
  },
  {
   "id": "rtws",
   "name": "Rutgers Road to Wall Street (RTWS)",
   "kind": "program",
   "track": "ib",
   "org": "Rutgers Business School",
   "url": "https://myrbs.business.rutgers.edu/road-wall-street",
   "sources": [
    "https://myrbs.business.rutgers.edu/road-wall-street",
    "https://www.business.rutgers.edu/sites/default/files/documents/factsheet-road-to-wall-street.pdf"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "Current freshmen (page also says rising sophomores) at NB and Newark, any major, US work authorization",
    "gpa_min": 3.0,
    "process": "Online app (300-word essays, resume, video interview) -> in-person interview with RTWS seniors -> virtual interview with alumni",
    "structure": "Summer readings + Excel course, 3-credit fall course on modeling and valuation, 1:1 counseling, peer and alumni mentors, Bloomberg access, hardship fund",
    "outcomes": "~50 students per year; 95% got a junior internship or FT offer in 2018 (GS, Citi, Prudential named)",
    "contact": "Amy LaCorte, al1131@rutgers.edu"
   },
   "dates": {
    "next_cycle": "2027-28 recruiting info announced Spring 2027 (cohort 16 closed)"
   },
   "hard_gate": "GPA >= 3.0 and must be a current freshman when applying",
   "estimates": {
    "is_estimate": true,
    "effort": 8,
    "difficulty_now": 9,
    "success_prob_now": 0.03,
    "success_prob_after_prep": 0.35,
    "weeks_to_ready": 20,
    "career_return": 10,
    "ratio_now": 0.4,
    "ratio_after_prep": 4.4,
    "prep_needed": [
     "GPA at or above 3.0 (hard gate)",
     "Video-interview comfort",
     "Basic finance story"
    ],
    "useful_outcome": "The single best IB pipeline at Rutgers"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "If you are a freshman and can get to 3.0 by spring, this is worth everything. If you are past freshman year or below 3.0, it is closed to you; do not plan around it."
  },
  {
   "id": "road-to-consulting",
   "name": "Road to Consulting (RBS)",
   "kind": "program",
   "track": "consulting",
   "org": "Rutgers Business School",
   "url": "https://myrbs.business.rutgers.edu/node/4317",
   "sources": [
    "https://myrbs.business.rutgers.edu/node/4317"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "Rising sophomores and juniors, NB and Newark, all majors",
    "gpa_min": null,
    "process": "Application emailed/posted on socials in spring of freshman or sophomore year",
    "structure": "2-year pipeline: consulting class, case comps, Rocketblocks, mock interviews, mentors, office visits",
    "contact": "roadtoconsulting.rutgers@gmail.com"
   },
   "dates": {
    "apply": "Spring 2027 semester (exact date TBA)"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 7,
    "difficulty_now": 7,
    "success_prob_now": 0.15,
    "success_prob_after_prep": 0.4,
    "weeks_to_ready": 12,
    "career_return": 8,
    "ratio_now": 1.7,
    "ratio_after_prep": 4.6,
    "prep_needed": [
     "Case interview basics",
     "Structured speaking (Toastmasters)",
     "One real project on resume"
    ],
    "useful_outcome": "Consulting pipeline; skills transfer directly to finance interviews"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "No published GPA floor, unlike RTWS. Strong backup pipeline."
  },
  {
   "id": "rcg-cap",
   "name": "Rutgers Consulting Group: Consulting Analyst Program (CAP)",
   "kind": "club",
   "track": "consulting",
   "org": "Rutgers Consulting Group",
   "url": "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/rutgers-consulting",
   "sources": [
    "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/rutgers-consulting"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "General meetings/workshops open to all. CAP = pro-bono consulting projects for Fortune 500s, nonprofits, government, startups. RAP = research white papers.",
    "application": "CAP and RAP applications open at the start of each semester",
    "gpa_min": null,
    "contact": "eboard@rutgersconsulting.com"
   },
   "dates": {
    "apply": "Start of Spring 2027 semester (late Jan)"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 6,
    "success_prob_now": 0.3,
    "success_prob_after_prep": 0.55,
    "weeks_to_ready": 4,
    "career_return": 7,
    "ratio_now": 3.5,
    "ratio_after_prep": 6.4,
    "prep_needed": [
     "Attend 2 general meetings first",
     "Short practice of 'tell me about yourself'"
    ],
    "useful_outcome": "A real client project bullet on the resume within one semester"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Best ratio for turning 'nothing on my resume' into something. RAP (research) is the lower-talking alternative."
  },
  {
   "id": "rcg-rap",
   "name": "Rutgers Consulting Group: Research Analyst Program (RAP)",
   "kind": "club",
   "track": "consulting",
   "org": "Rutgers Consulting Group",
   "url": "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/rutgers-consulting",
   "sources": [
    "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/rutgers-consulting"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Members write white papers through research, surveys and expert interviews",
    "application": "Opens start of each semester",
    "gpa_min": null
   },
   "dates": {
    "apply": "Start of Spring 2027 semester"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 5,
    "success_prob_now": 0.4,
    "success_prob_after_prep": 0.6,
    "weeks_to_ready": 2,
    "career_return": 6,
    "ratio_now": 4.8,
    "ratio_after_prep": 7.2,
    "prep_needed": [
     "A writing sample helps"
    ],
    "useful_outcome": "Published research bullet; less live talking than CAP"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "scholars-of-finance",
   "name": "Scholars of Finance (Rutgers chapter)",
   "kind": "club",
   "track": "finance_general",
   "org": "Scholars of Finance",
   "url": "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/scholars-finance",
   "sources": [
    "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/scholars-finance"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "8-week Leadership Development Program for new members, 6-week Recruitment Bootcamp, 1:1 coaching with finance pros, technical workshops, speaker series, regional conferences",
    "application": "Not published; follow socials",
    "gpa_min": null,
    "contact": "rutgers@scholarsoffinance.org"
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 6,
    "success_prob_now": 0.3,
    "success_prob_after_prep": 0.55,
    "weeks_to_ready": 6,
    "career_return": 7,
    "ratio_now": 4.2,
    "ratio_after_prep": 7.7,
    "prep_needed": [
     "Watch for recruitment post on Instagram/LinkedIn",
     "Short written answers on why finance"
    ],
    "useful_outcome": "Structured onboarding built for people starting from zero"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "toastmasters",
   "name": "Rutgers Toastmasters (communication reps)",
   "kind": "skill_builder",
   "track": "comm_skills",
   "org": "Toastmasters International, Rutgers chapter",
   "url": "https://sites.google.com/view/rutoastmasters",
   "sources": [
    "https://sites.google.com/view/rutoastmasters",
    "https://www.toastmasters.org/Find-a-Club/00004646-Brunswick-Toastmasters-Club"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Weekly speaking practice; student chapter met Thursdays 7:45-8:45pm at College Ave Student Center (schedule last posted Fall 2021, may be stale). Brunswick Toastmasters (community) is the backup.",
    "join": "ru.toastmasters@gmail.com or @ru_toastmasters",
    "gpa_min": null
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 2,
    "success_prob_now": 0.9,
    "success_prob_after_prep": 0.95,
    "weeks_to_ready": 0,
    "career_return": 5,
    "ratio_now": 22.5,
    "ratio_after_prep": 23.8,
    "prep_needed": [],
    "useful_outcome": "Multiplier: raises success odds on every networking and interview item"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Direct career return is modest, but it is the cheapest way to move the communication score that gates LIBOR, the summit and interviews. Verify the student chapter is still active."
  },
  {
   "id": "corp-fin-society",
   "name": "Rutgers Corporate Finance Society",
   "kind": "club",
   "track": "corporate_finance",
   "org": "RBS-NB student org",
   "url": "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/student-organizations",
   "sources": [
    "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/student-organizations"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Listed RBS-NB finance org; details not published on the RBS page",
    "gpa_min": null
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 3,
    "success_prob_now": 0.8,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 0,
    "career_return": 5,
    "ratio_now": 13.3,
    "ratio_after_prep": 15.0,
    "prep_needed": [],
    "useful_outcome": "Exposure to corporate finance roles (J&J, Prudential type), which are realistic first internships"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Details unverified; treat as a low-stakes general-body option."
  },
  {
   "id": "real-estate-club",
   "name": "Rutgers Real Estate Club / Society",
   "kind": "club",
   "track": "finance_general",
   "org": "RBS-NB student org",
   "url": "https://myrbs.business.rutgers.edu/node/4238",
   "sources": [
    "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/student-organizations",
    "https://myrbs.business.rutgers.edu/node/4238"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Listed RBS finance org",
    "gpa_min": null
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 3,
    "success_prob_now": 0.8,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 0,
    "career_return": 5,
    "ratio_now": 13.3,
    "ratio_after_prep": 15.0,
    "prep_needed": [],
    "useful_outcome": "Niche with less competition; RE finance internships are often less GPA-screened"
   },
   "safe_to_suggest_without_asking": true,
   "notes": ""
  },
  {
   "id": "tamid",
   "name": "TAMID Group at Rutgers",
   "kind": "club",
   "track": "consulting",
   "org": "TAMID",
   "url": "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/student-organizations",
   "sources": [
    "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/student-organizations"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "National org: pro-bono consulting and investment fund work with Israeli startups. Usually application-based.",
    "gpa_min": null
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 6,
    "success_prob_now": 0.25,
    "success_prob_after_prep": 0.5,
    "weeks_to_ready": 6,
    "career_return": 6,
    "ratio_now": 2.5,
    "ratio_after_prep": 5.0,
    "prep_needed": [
     "Application + interview prep"
    ],
    "useful_outcome": "Consulting/fund bullet and a structured new-member education"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Rutgers-specific process not published; national model is application-based (estimate)."
  },
  {
   "id": "biz-frat",
   "name": "Professional business fraternity (Phi Chi Theta / Delta Sigma Pi)",
   "kind": "club",
   "track": "finance_general",
   "org": "RBS-NB student orgs",
   "url": "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/student-organizations",
   "sources": [
    "https://myrbs.business.rutgers.edu/undergraduate-new-brunswick/student-organizations"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Listed RBS orgs; rush/pledge model (general knowledge, not on RBS page)",
    "gpa_min": null
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 8,
    "difficulty_now": 7,
    "success_prob_now": 0.3,
    "success_prob_after_prep": 0.55,
    "weeks_to_ready": 8,
    "career_return": 6,
    "ratio_now": 2.2,
    "ratio_after_prep": 4.1,
    "prep_needed": [
     "Comfort in social group settings"
    ],
    "useful_outcome": "Built-in upperclassman network and resume help"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Heavy time and social load. Good later, not first."
  },
  {
   "id": "ssmf",
   "name": "Scarlet Student Managed Fund",
   "kind": "program",
   "track": "finance_general",
   "org": "RBS Whitcomb Center",
   "url": "https://www.business.rutgers.edu/whitcomb-center/student-managed-fund",
   "sources": [
    "https://www.business.rutgers.edu/whitcomb-center/student-managed-fund"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Two-semester course managing real money; MBAs plus 'select graduate and undergraduate honors students'",
    "gpa_min": "Honors standing (implied)",
    "contact": "Dr. Rose Liao, rliao@rutgers.edu"
   },
   "dates": {},
   "hard_gate": "Honors students only",
   "estimates": {
    "is_estimate": true,
    "effort": 8,
    "difficulty_now": 10,
    "success_prob_now": 0.02,
    "success_prob_after_prep": 0.1,
    "weeks_to_ready": 52,
    "career_return": 8,
    "ratio_now": 0.2,
    "ratio_after_prep": 1.0,
    "prep_needed": [
     "Honors standing"
    ],
    "useful_outcome": "Real investing bullet"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Effectively closed for now."
  },
  {
   "id": "ru-investment-office",
   "name": "Rutgers Investment Office internship",
   "kind": "internship",
   "track": "finance_general",
   "org": "Rutgers University Investment Office",
   "url": "https://finance.rutgers.edu/financial-services/investment/investment-internship-program",
   "sources": [
    "https://finance.rutgers.edu/financial-services/investment/investment-internship-program"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Started 2016; exposure to institutional investing; interns kept long-term, some until graduation; alumni went to banks, asset managers, consulting",
    "gpa_min": null,
    "application": "Not published on page"
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 9,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.25,
    "weeks_to_ready": 20,
    "career_return": 9,
    "ratio_now": 0.8,
    "ratio_after_prep": 3.8,
    "prep_needed": [
     "Finance technicals",
     "Some prior finance bullet"
    ],
    "useful_outcome": "On-campus endowment experience: very strong resume line"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "mega-fair-scout",
   "name": "Winter Career & Internship Mega Fair: scouting walk (no pitching)",
   "kind": "event",
   "track": "finance_general",
   "org": "Rutgers Career Exploration & Success",
   "url": "https://careers.rutgers.edu/fair",
   "sources": [
    "https://careers.rutgers.edu/fair"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "220+ employers. Feb 3 = business/HR/government day; Feb 4 = business + tech. Werblin Rec Center, Busch campus. Register on Handshake; walk-ins OK.",
    "gpa_min": null
   },
   "dates": {
    "event": "2027-02-03 to 2027-02-05, 11:30am-3:30pm"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 2,
    "success_prob_now": 0.9,
    "success_prob_after_prep": 0.95,
    "weeks_to_ready": 0,
    "career_return": 3,
    "ratio_now": 13.5,
    "ratio_after_prep": 14.2,
    "prep_needed": [
     "Print 10 resumes anyway"
    ],
    "useful_outcome": "List of 10 firms and recruiter names; rehearsal for the real thing"
   },
   "safe_to_suggest_without_asking": true,
   "notes": ""
  },
  {
   "id": "mega-fair-pitch",
   "name": "Winter Mega Fair: pitch 5 employers",
   "kind": "event",
   "track": "finance_general",
   "org": "Rutgers Career Exploration & Success",
   "url": "https://careers.rutgers.edu/fair",
   "sources": [
    "https://careers.rutgers.edu/fair"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Same fair; this version means actually pitching",
    "gpa_min": null
   },
   "dates": {
    "event": "2027-02-03 to 2027-02-05"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 7,
    "success_prob_now": 0.2,
    "success_prob_after_prep": 0.5,
    "weeks_to_ready": 6,
    "career_return": 6,
    "ratio_now": 3.0,
    "ratio_after_prep": 7.5,
    "prep_needed": [
     "30-second pitch rehearsed",
     "Resume with 2+ real lines",
     "Research 5 target booths"
    ],
    "useful_outcome": "1-2 interviews for part-time or summer roles"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "rbs-fair",
   "name": "RBS Career Fair & Alumni Alley",
   "kind": "event",
   "track": "finance_general",
   "org": "Rutgers Business School",
   "url": "https://myrbs.business.rutgers.edu/node/4332",
   "sources": [
    "https://myrbs.business.rutgers.edu/node/4332"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Students, alumni and employers; Rutgers Student Center, College Ave. Registration via 12twenty.",
    "gpa_min": null
   },
   "dates": {
    "last": "2026-02-11",
    "next": "Spring 2027 date not yet published (estimate: February)"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 6,
    "success_prob_now": 0.25,
    "success_prob_after_prep": 0.5,
    "weeks_to_ready": 6,
    "career_return": 6,
    "ratio_now": 3.8,
    "ratio_after_prep": 7.5,
    "prep_needed": [
     "Same as mega-fair-pitch"
    ],
    "useful_outcome": "Alumni conversations in a business-only room"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "smbc-launch-soph",
   "name": "SMBC Launch Sophomore Program 2027 (virtual)",
   "kind": "early_insight",
   "track": "ib",
   "org": "SMBC",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "Sophomores, grad Dec 2028-May 2029",
    "gpa_min": null
   },
   "dates": {
    "register_by": "2027-01-22",
    "event": "2027-01-29"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 4,
    "success_prob_now": 0.5,
    "success_prob_after_prep": 0.7,
    "weeks_to_ready": 1,
    "career_return": 5,
    "ratio_now": 12.5,
    "ratio_after_prep": 17.5,
    "prep_needed": [
     "Registration form"
    ],
    "useful_outcome": "Virtual exposure + name on SMBC early list"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "smbc-launch-fresh",
   "name": "SMBC Launch Freshman Program 2027 (virtual)",
   "kind": "early_insight",
   "track": "ib",
   "org": "SMBC",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "First-years, grad Dec 2029-May 2030",
    "gpa_min": null
   },
   "dates": {
    "register_by": "2027-03-12",
    "event": "2027-03-19"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 4,
    "success_prob_now": 0.5,
    "success_prob_after_prep": 0.7,
    "weeks_to_ready": 1,
    "career_return": 5,
    "ratio_now": 12.5,
    "ratio_after_prep": 17.5,
    "prep_needed": [
     "Registration form"
    ],
    "useful_outcome": "Virtual exposure"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "bnp-soph-summit",
   "name": "BNP Paribas Open Sophomore Opportunity Summit (virtual)",
   "kind": "early_insight",
   "track": "ib",
   "org": "BNP Paribas",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "Sophomores, grad Winter 2028-Spring 2029",
    "gpa_min": "3.3 preferred"
   },
   "dates": {
    "event": "2027-01-13 to 2027-01-14"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 7,
    "success_prob_now": 0.1,
    "success_prob_after_prep": 0.15,
    "weeks_to_ready": 4,
    "career_return": 6,
    "ratio_now": 2.0,
    "ratio_after_prep": 3.0,
    "prep_needed": [
     "Application"
    ],
    "useful_outcome": "Pipeline into BNP SA"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "nomura-discover",
   "name": "Discover Nomura Programme 2027",
   "kind": "early_insight",
   "track": "ib",
   "org": "Nomura",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "1st/2nd year, grad 2029",
    "gpa_min": null
   },
   "dates": {
    "deadline": "2027-01-10",
    "event": "2027-04-05 to 2027-04-06"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 3,
    "difficulty_now": 7,
    "success_prob_now": 0.1,
    "success_prob_after_prep": 0.2,
    "weeks_to_ready": 3,
    "career_return": 6,
    "ratio_now": 2.0,
    "ratio_after_prep": 4.0,
    "prep_needed": [
     "Application + online assessment"
    ],
    "useful_outcome": "2-day insight"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "jpm-emerging-talent",
   "name": "JPMorganChase 2027 Emerging Talent Summer Experience",
   "kind": "early_insight",
   "track": "ib",
   "org": "JPMorganChase",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "Sophomores, grad Dec 2028-Jun 2029",
    "gpa_min": null
   },
   "dates": {
    "deadline": "Postings end 2026-12-31 (rolling)",
    "start": "2027-06-07"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 9,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.1,
    "weeks_to_ready": 0,
    "career_return": 8,
    "ratio_now": 1.0,
    "ratio_after_prep": 2.0,
    "prep_needed": [
     "Application"
    ],
    "useful_outcome": "Summer at JPM"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Closing in 11 days; long shot but costs one application."
  },
  {
   "id": "ft-equity-externship",
   "name": "Franklin Templeton (Putnam) Equity Externship",
   "kind": "early_insight",
   "track": "finance_general",
   "org": "Franklin Templeton",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "Rising sophomores and juniors, all majors",
    "gpa_min": null
   },
   "dates": {
    "event": "2027-01-05 to 2027-01-07"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 7,
    "success_prob_now": 0.1,
    "success_prob_after_prep": 0.15,
    "weeks_to_ready": 0,
    "career_return": 6,
    "ratio_now": 1.5,
    "ratio_after_prep": 2.2,
    "prep_needed": [],
    "useful_outcome": "3-day externship in Boston"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "bcg-launch",
   "name": "BCG Launch",
   "kind": "early_insight",
   "track": "consulting",
   "org": "BCG",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "First-years and sophomores, US/Canada",
    "gpa_min": null
   },
   "dates": {
    "register_by": "2027-03-29"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 4,
    "success_prob_now": 0.6,
    "success_prob_after_prep": 0.7,
    "weeks_to_ready": 0,
    "career_return": 4,
    "ratio_now": 12.0,
    "ratio_after_prep": 14.0,
    "prep_needed": [
     "Registration"
    ],
    "useful_outcome": "Virtual sessions; exposure"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "seo-career",
   "name": "SEO Career (finance internship pipeline)",
   "kind": "program",
   "track": "ib",
   "org": "Sponsors for Educational Opportunity",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
    "https://career.seo-usa.org"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "1st-years, sophomores, juniors, any major; check SEO's own eligibility criteria",
    "gpa_min": "3.2 (3.0 may be considered)",
    "timing": "Reviewed year-round; internship reviews Oct-Apr"
   },
   "dates": {},
   "hard_gate": "GPA >= 3.0",
   "estimates": {
    "is_estimate": true,
    "effort": 7,
    "difficulty_now": 8,
    "success_prob_now": 0.05,
    "success_prob_after_prep": 0.3,
    "weeks_to_ready": 16,
    "career_return": 9,
    "ratio_now": 0.6,
    "ratio_after_prep": 3.9,
    "prep_needed": [
     "GPA to 3.0+",
     "Behavioral interview reps"
    ],
    "useful_outcome": "Placement into bank summer programs with training"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "mlt-career-prep",
   "name": "MLT Career Prep",
   "kind": "program",
   "track": "finance_general",
   "org": "Management Leadership for Tomorrow",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "Sophomores, grad Fall 2028-Summer 2029; check MLT's own eligibility criteria",
    "gpa_min": null
   },
   "dates": {
    "deadline": "2027-01-15"
   },
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 7,
    "difficulty_now": 8,
    "success_prob_now": 0.1,
    "success_prob_after_prep": 0.2,
    "weeks_to_ready": 3,
    "career_return": 8,
    "ratio_now": 1.1,
    "ratio_after_prep": 2.3,
    "prep_needed": [
     "Application essays"
    ],
    "useful_outcome": "Coaching + firm super days"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "greenwood",
   "name": "Greenwood Project Scholar Program (2029 cohort)",
   "kind": "program",
   "track": "finance_general",
   "org": "Greenwood Project",
   "url": "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs",
   "sources": [
    "https://www.meetpaperclip.com/guides/freshman-sophomore-finance-programs"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "eligibility": "First-years, grad 2030, US citizens",
    "gpa_min": "3.2 (3.5 for IB Academy)"
   },
   "dates": {
    "deadline": "2027-05-31"
   },
   "hard_gate": "GPA >= 3.2",
   "estimates": {
    "is_estimate": true,
    "effort": 6,
    "difficulty_now": 8,
    "success_prob_now": 0.03,
    "success_prob_after_prep": 0.25,
    "weeks_to_ready": 20,
    "career_return": 8,
    "ratio_now": 0.4,
    "ratio_after_prep": 3.3,
    "prep_needed": [
     "GPA 3.2"
    ],
    "useful_outcome": "12-month training from sophomore year"
   },
   "safe_to_suggest_without_asking": false,
   "notes": ""
  },
  {
   "id": "forage-jpm-ib",
   "name": "Forage: J.P. Morgan Investment Banking job simulation",
   "kind": "skill_builder",
   "track": "ib",
   "org": "Forage",
   "url": "https://www.theforage.com/simulations/J.P.%20Morgan/investment-banking-hkyd",
   "sources": [
    "https://www.theforage.com/simulations/J.P.%20Morgan/investment-banking-hkyd",
    "https://sbspathways.umass.edu/experiences/investment-banking-virtual-experience/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Free self-paced simulation recommended by several university career centers",
    "gpa_min": null,
    "cost": "Free"
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 2,
    "difficulty_now": 2,
    "success_prob_now": 0.95,
    "success_prob_after_prep": 0.95,
    "weeks_to_ready": 0,
    "career_return": 3,
    "ratio_now": 14.2,
    "ratio_after_prep": 14.2,
    "prep_needed": [],
    "useful_outcome": "Vocabulary + a small 'Projects' line; talking point at LIBOR"
   },
   "safe_to_suggest_without_asking": true,
   "notes": "Low weight with recruiters on its own; useful as a talking point."
  },
  {
   "id": "excel-modeling",
   "name": "Excel + 3-statement/DCF self-study (free or low-cost course)",
   "kind": "skill_builder",
   "track": "ib",
   "org": "Self-study",
   "url": "",
   "sources": [],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "RTWS itself requires an Excel prep course and a modeling class; same content is available online",
    "gpa_min": null
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 4,
    "difficulty_now": 4,
    "success_prob_now": 0.8,
    "success_prob_after_prep": 0.9,
    "weeks_to_ready": 6,
    "career_return": 6,
    "ratio_now": 12.0,
    "ratio_after_prep": 13.5,
    "prep_needed": [],
    "useful_outcome": "Can answer technical questions; unlocks LIBOR active + all interviews"
   },
   "safe_to_suggest_without_asking": true,
   "notes": ""
  },
  {
   "id": "gpa-repair",
   "name": "Raise cumulative GPA above 3.0 (then 3.2)",
   "kind": "skill_builder",
   "track": "all",
   "org": "Academic",
   "url": "",
   "sources": [
    "https://myrbs.business.rutgers.edu/road-wall-street",
    "https://www.careers.jnj.com/en/jobs/r-079030/summer-2027-finance-internship/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "3.0 is the hard floor for RTWS and J&J's finance internship; 3.2 for SEO, Greenwood, Citizens; 3.3-3.5 preferred at most banks",
    "gpa_min": null
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 8,
    "difficulty_now": 6,
    "success_prob_now": 0.5,
    "success_prob_after_prep": 0.7,
    "weeks_to_ready": 16,
    "career_return": 10,
    "ratio_now": 6.2,
    "ratio_after_prep": 8.8,
    "prep_needed": [
     "Know exact current GPA and credits to compute what's reachable"
    ],
    "useful_outcome": "Unlocks the gated half of this list"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Highest unlock value in the whole dataset. The app should compute exactly what semester grades get to 3.0 once the transcript is in."
  },
  {
   "id": "part-time-wm",
   "name": "Part-time wealth management / advisor office intern (local NJ)",
   "kind": "internship",
   "track": "wealth",
   "org": "Local Ameriprise / Edward Jones / independent RIA offices",
   "url": "",
   "sources": [
    "https://www.monmouth.edu/career-development/job/service-intern/",
    "https://www.monmouth.edu/career-development/job/2027-wealth-management-summer-internship/"
   ],
   "source_checked": "2026-12-20",
   "facts": {
    "what": "Archetype: 12-15 hrs/week in school year, client meeting prep, CRM, calls, scheduling. Example postings list no GPA.",
    "gpa_min": null
   },
   "dates": {},
   "hard_gate": null,
   "estimates": {
    "is_estimate": true,
    "effort": 5,
    "difficulty_now": 5,
    "success_prob_now": 0.35,
    "success_prob_after_prep": 0.6,
    "weeks_to_ready": 4,
    "career_return": 6,
    "ratio_now": 4.2,
    "ratio_after_prep": 7.2,
    "prep_needed": [
     "Resume",
     "Phone-call comfort"
    ],
    "useful_outcome": "First real finance job line + daily client communication reps"
   },
   "safe_to_suggest_without_asking": false,
   "notes": "Best 'get paid to build communication skills' option. Find via Handshake and cold emails to local offices."
  }
 ],
 "postings": [
  {
   "id": "jnj-fin-2027",
   "title": "Summer 2027 Finance Internship",
   "company": "Johnson & Johnson",
   "location": "New Brunswick NJ / Raritan NJ (+10 other sites)",
   "pay": "$25.50-28/hr",
   "class_year": "Grad 2028 or 2029",
   "gpa_min": 3.0,
   "gpa_pref": null,
   "skills": [
    "Intermediate Excel (preferred)",
    "Finance/Accounting/Econ/Analytics major"
   ],
   "duties": "10 weeks in FP&A, commercial, supply chain, R&D finance, audit or tax; feeds 2.5-yr Finance LDP",
   "status": "Anticipated close 2026-06-08, may be extended; reviewed early fall 2026. Likely closed for 2027; reopens for 2028 around spring/summer 2027 (estimate).",
   "url": "https://www.careers.jnj.com/en/jobs/r-079030/summer-2027-finance-internship/",
   "est": {
    "is_estimate": true,
    "fit_now": "blocked by GPA if below 3.0",
    "weeks_to_competitive": 16,
    "gaps": [
     "GPA 3.0",
     "Excel",
     "1-2 resume lines"
    ],
    "return_score": 8
   }
  },
  {
   "id": "citizens-ib-2027",
   "title": "2027 Investment Banking Summer Analyst",
   "company": "Citizens Capital Markets & Advisory",
   "location": "New York, NY",
   "pay": "Not listed",
   "class_year": "Grad Winter 2027-Spring 2028",
   "gpa_min": 3.2,
   "gpa_pref": 3.5,
   "skills": [
    "Excel, PowerPoint, Word",
    "Analytical + communication skills",
    "US work authorization"
   ],
   "duties": "Models, valuations, pitch books, transaction docs",
   "status": "No longer accepting applications (posted 6+ months ago)",
   "url": "https://careers.theadclub.org/companies/citizens-bank/jobs/71702409-2027-investment-banking-summer-analyst-new-york-ny",
   "est": {
    "is_estimate": true,
    "fit_now": "far",
    "weeks_to_competitive": 52,
    "gaps": [
     "GPA 3.2+",
     "Prior finance internship",
     "Technicals",
     "Networking"
    ],
    "return_score": 10
   }
  },
  {
   "id": "pwc-fdd-2027",
   "title": "Deals - Financial Due Diligence Intern - Summer 2027",
   "company": "PwC",
   "location": "New York, Philadelphia, + 8 cities",
   "pay": "$29.25-48.00/hr",
   "class_year": "Third year of 4-year degree when applying",
   "gpa_min": null,
   "gpa_pref": 3.3,
   "skills": [
    "Financial statement analysis",
    "Accounting/finance major preferred",
    "Valuation exposure"
   ],
   "duties": "M&A due diligence, financial models, quality of earnings, valuations",
   "status": "Summer 2027 cycle; check posting",
   "url": "https://jobs.us.pwc.com/job/-/-/932/85401452576",
   "est": {
    "is_estimate": true,
    "fit_now": "medium-far",
    "weeks_to_competitive": 30,
    "gaps": [
     "Accounting coursework",
     "GPA near 3.3",
     "Behavioral interview"
    ],
    "return_score": 8
   },
   "notes": "Deals/FDD is a known side door into IB after 1-2 years."
  },
  {
   "id": "merrill-wm-2027",
   "title": "Wealth Management Summer Analyst 2027 (CIO / Investment Solutions / Merrill Home Office)",
   "company": "Merrill (Bank of America), per posting text",
   "location": "Jersey City, NJ",
   "pay": "Competitive",
   "class_year": "Grad Nov 2027-Aug 2028",
   "gpa_min": null,
   "gpa_pref": 3.2,
   "skills": [
    "Finance principles",
    "Communication",
    "Excel/PowerPoint",
    "Bloomberg/FactSet/Python/R preferred"
   ],
   "duties": "Rotation across 3 teams; portfolio due diligence; investment strategy",
   "status": "Status not stated",
   "url": "https://www.talentify.io/job/wealth-management-summer-analyst-program-chief-investment-office-investment-solutions-group-and-merrill-home-office-2027-jersey-city-new-jersey-us-remote-jobs-x5yagnz8nlle",
   "est": {
    "is_estimate": true,
    "fit_now": "far",
    "weeks_to_competitive": 36,
    "gaps": [
     "GPA 3.2",
     "Excel",
     "Interview reps"
    ],
    "return_score": 7
   }
  },
  {
   "id": "edward-jones-ho-2027",
   "title": "Home Office Summer Internship (Undergraduate)",
   "company": "Edward Jones",
   "location": "St. Louis MO / Tempe AZ (4 days in office)",
   "pay": "$18/hr",
   "class_year": "Sophomore or junior (class of 2027/2028)",
   "gpa_min": null,
   "gpa_pref": null,
   "skills": [
    "Leadership, communication, teamwork",
    "Campus or community involvement",
    "Growth mindset"
   ],
   "duties": "10-week hybrid project, mentoring, final presentation to leadership; feeds rotational program",
   "status": "Opened 2026-09-08 for ~30 days; likely closed. Example of a no-GPA-listed finance internship.",
   "url": "https://careers.edwardjones.com/job/23843475/",
   "est": {
    "is_estimate": true,
    "fit_now": "medium",
    "weeks_to_competitive": 10,
    "gaps": [
     "Club involvement",
     "Interview reps"
    ],
    "return_score": 5
   }
  },
  {
   "id": "waggoner-wm-2027",
   "title": "2027 Wealth Management Summer Internship",
   "company": "Waggoner Financial",
   "location": "Not listed (posted on a NJ university board)",
   "pay": "Competitive hourly",
   "class_year": "Rising junior/senior preferred",
   "gpa_min": null,
   "gpa_pref": null,
   "skills": [
    "Excel, Word",
    "Written + verbal communication",
    "Discretion"
   ],
   "duties": "Client meeting prep, CRM, planning materials, research, observe client meetings",
   "status": "Expired 2026-09-11. Archetype of a small-RIA internship that rarely screens on GPA.",
   "url": "https://www.monmouth.edu/career-development/job/2027-wealth-management-summer-internship/",
   "est": {
    "is_estimate": true,
    "fit_now": "close",
    "weeks_to_competitive": 6,
    "gaps": [
     "Resume lines",
     "Interview reps"
    ],
    "return_score": 5
   }
  },
  {
   "id": "ameriprise-service-intern",
   "title": "Service Intern (part-time)",
   "company": "Envisage Wealth (Ameriprise practice)",
   "location": "Worthington, OH (archetype; find NJ equivalents)",
   "pay": "Paid, amount not listed",
   "class_year": "Any current student",
   "gpa_min": null,
   "gpa_pref": null,
   "skills": [
    "MS Office",
    "CRM",
    "Phone and front-desk communication"
   ],
   "duties": "Client meeting prep, scheduling, calls, compliance basics; 12-15 h/wk school year",
   "status": "Expired 2026-08-14. Archetype only.",
   "url": "https://www.monmouth.edu/career-development/job/service-intern/",
   "est": {
    "is_estimate": true,
    "fit_now": "close",
    "weeks_to_competitive": 3,
    "gaps": [
     "Resume"
    ],
    "return_score": 5
   }
  },
  {
   "id": "gs-2028-sa",
   "title": "2028 Investment Banking Summer Analyst",
   "company": "Goldman Sachs",
   "location": "Various (mostly NYC)",
   "pay": "Not listed",
   "class_year": "Grad Dec 2028-Jun 2029 (current sophomores)",
   "gpa_min": null,
   "gpa_pref": "~3.7 effective floor (third-party estimate)",
   "skills": [
    "Technicals",
    "Networking",
    "Prior finance experience"
   ],
   "duties": "10-week IB summer analyst",
   "status": "Expected open Dec 2026, rolling",
   "url": "https://www.wallstreetguide.net/post/10-investment-banking-internships-to-apply-to-in-2027",
   "est": {
    "is_estimate": true,
    "fit_now": "very far",
    "weeks_to_competitive": 52,
    "gaps": [
     "GPA",
     "Finance internship or strong club role",
     "Technicals",
     "Alumni contacts"
    ],
    "return_score": 10
   },
   "notes": "Source is a third-party roundup, not the firm's page; verify before relying on it."
  },
  {
   "id": "jpm-2028-sa",
   "title": "2028 Investment Banking Summer Analyst",
   "company": "JPMorgan",
   "location": "Various (mostly NYC)",
   "pay": "Not listed",
   "class_year": "Grad Dec 2028-Jun 2029 (current sophomores)",
   "gpa_min": null,
   "gpa_pref": "3.5 preferred",
   "skills": [
    "Technicals",
    "Networking",
    "Prior finance experience"
   ],
   "duties": "10-week IB summer analyst",
   "status": "Main SA app opens Dec 2026",
   "url": "https://www.wallstreetguide.net/post/10-investment-banking-internships-to-apply-to-in-2027",
   "est": {
    "is_estimate": true,
    "fit_now": "very far",
    "weeks_to_competitive": 52,
    "gaps": [
     "GPA",
     "Finance internship or strong club role",
     "Technicals",
     "Alumni contacts"
    ],
    "return_score": 10
   },
   "notes": "Source is a third-party roundup, not the firm's page; verify before relying on it."
  },
  {
   "id": "citi-2028-sa",
   "title": "2028 Investment Banking Summer Analyst",
   "company": "Citi",
   "location": "Various (mostly NYC)",
   "pay": "Not listed",
   "class_year": "Grad Dec 2028-Jun 2029 (current sophomores)",
   "gpa_min": null,
   "gpa_pref": "3.3+",
   "skills": [
    "Technicals",
    "Networking",
    "Prior finance experience"
   ],
   "duties": "10-week IB summer analyst",
   "status": "Expected open Dec 2026; Early ID participants fast-tracked",
   "url": "https://www.wallstreetguide.net/post/10-investment-banking-internships-to-apply-to-in-2027",
   "est": {
    "is_estimate": true,
    "fit_now": "very far",
    "weeks_to_competitive": 52,
    "gaps": [
     "GPA",
     "Finance internship or strong club role",
     "Technicals",
     "Alumni contacts"
    ],
    "return_score": 10
   },
   "notes": "Source is a third-party roundup, not the firm's page; verify before relying on it."
  },
  {
   "id": "bofa-2028-sa",
   "title": "2028 Investment Banking Summer Analyst",
   "company": "Bank of America",
   "location": "Various (mostly NYC)",
   "pay": "Not listed",
   "class_year": "Grad Dec 2028-Jun 2029 (current sophomores)",
   "gpa_min": null,
   "gpa_pref": "3.5 preferred",
   "skills": [
    "Technicals",
    "Networking",
    "Prior finance experience"
   ],
   "duties": "10-week IB summer analyst",
   "status": "Expected open late 2026",
   "url": "https://www.wallstreetguide.net/post/10-investment-banking-internships-to-apply-to-in-2027",
   "est": {
    "is_estimate": true,
    "fit_now": "very far",
    "weeks_to_competitive": 52,
    "gaps": [
     "GPA",
     "Finance internship or strong club role",
     "Technicals",
     "Alumni contacts"
    ],
    "return_score": 10
   },
   "notes": "Source is a third-party roundup, not the firm's page; verify before relying on it."
  },
  {
   "id": "stifel-2028-sa",
   "title": "2028 Investment Banking Summer Analyst",
   "company": "Stifel",
   "location": "Various (mostly NYC)",
   "pay": "Not listed",
   "class_year": "Grad Dec 2028-Jun 2029 (current sophomores)",
   "gpa_min": null,
   "gpa_pref": "Not stated",
   "skills": [
    "Technicals",
    "Networking",
    "Prior finance experience"
   ],
   "duties": "10-week IB summer analyst",
   "status": "Posts in fall; $110k base annualized listed",
   "url": "https://www.wallstreetguide.net/post/10-investment-banking-internships-to-apply-to-in-2027",
   "est": {
    "is_estimate": true,
    "fit_now": "very far",
    "weeks_to_competitive": 52,
    "gaps": [
     "GPA",
     "Finance internship or strong club role",
     "Technicals",
     "Alumni contacts"
    ],
    "return_score": 10
   },
   "notes": "Source is a third-party roundup, not the firm's page; verify before relying on it."
  },
  {
   "id": "solomon-2028-sa",
   "title": "2028 Investment Banking Summer Analyst",
   "company": "Solomon Partners",
   "location": "Various (mostly NYC)",
   "pay": "Not listed",
   "class_year": "Grad Dec 2028-Jun 2029 (current sophomores)",
   "gpa_min": null,
   "gpa_pref": "Not stated",
   "skills": [
    "Technicals",
    "Networking",
    "Prior finance experience"
   ],
   "duties": "10-week IB summer analyst",
   "status": "Expected open early 2027",
   "url": "https://www.wallstreetguide.net/post/10-investment-banking-internships-to-apply-to-in-2027",
   "est": {
    "is_estimate": true,
    "fit_now": "very far",
    "weeks_to_competitive": 52,
    "gaps": [
     "GPA",
     "Finance internship or strong club role",
     "Technicals",
     "Alumni contacts"
    ],
    "return_score": 10
   },
   "notes": "Source is a third-party roundup, not the firm's page; verify before relying on it."
  },
  {
   "id": "hl-2028-fr",
   "title": "2028 Investment Banking Summer Analyst",
   "company": "Houlihan Lokey (Financial Restructuring)",
   "location": "Various (mostly NYC)",
   "pay": "Not listed",
   "class_year": "Grad Dec 2028-Jun 2029 (current sophomores)",
   "gpa_min": null,
   "gpa_pref": "Not stated",
   "skills": [
    "Technicals",
    "Networking",
    "Prior finance experience"
   ],
   "duties": "10-week IB summer analyst",
   "status": "Postings refresh through summer 2027",
   "url": "https://www.wallstreetguide.net/post/10-investment-banking-internships-to-apply-to-in-2027",
   "est": {
    "is_estimate": true,
    "fit_now": "very far",
    "weeks_to_competitive": 52,
    "gaps": [
     "GPA",
     "Finance internship or strong club role",
     "Technicals",
     "Alumni contacts"
    ],
    "return_score": 10
   },
   "notes": "Source is a third-party roundup, not the firm's page; verify before relying on it."
  },
  {
   "id": "mm-2028-sa",
   "title": "2028 Investment Banking Summer Analyst",
   "company": "Lincoln Intl / Raymond James / Piper Sandler / Baird",
   "location": "Various (mostly NYC)",
   "pay": "Not listed",
   "class_year": "Grad Dec 2028-Jun 2029 (current sophomores)",
   "gpa_min": null,
   "gpa_pref": "3.3+ at most",
   "skills": [
    "Technicals",
    "Networking",
    "Prior finance experience"
   ],
   "duties": "10-week IB summer analyst",
   "status": "Rolling; cold-email analysts recommended",
   "url": "https://www.wallstreetguide.net/post/10-investment-banking-internships-to-apply-to-in-2027",
   "est": {
    "is_estimate": true,
    "fit_now": "very far",
    "weeks_to_competitive": 52,
    "gaps": [
     "GPA",
     "Finance internship or strong club role",
     "Technicals",
     "Alumni contacts"
    ],
    "return_score": 10
   },
   "notes": "Source is a third-party roundup, not the firm's page; verify before relying on it."
  }
 ]
};
