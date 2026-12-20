// School mode data from Canvas + public syllabi (school thread, 2026-12-20). Items are guessed until Spring syllabi open.
export default {
 "version": 1,
 "asOf": "2026-12-20",
 "term": "Spring 2027",
 "status": "Spring Canvas sites are not published yet (Canvas returns 403). Plan built from Canvas course list + public RBS/SMLR syllabi of other sections. Every item is guessed:true until the real Canvas syllabi open (~Jan 19, 2027, guess). Fall 2026 is finished: last due items were 2026-12-17.",
 "verdicts": {
  "career": "Learn it: finance jobs/interviews use it",
  "college": "Learn it: later Rutgers courses build on it",
  "gpa": "Grade only. mode complete = just finish it; mode cram = on a test, study short-term",
  "ignore": "No grade weight, no future value"
 },
 "courses": [
  {
   "code": "33:390:300",
   "name": "Financial Management",
   "canvasId": 442616,
   "priority": 1,
   "source": "https://myrbs.business.rutgers.edu/sites/default/files/syllabi/390-finance/33_390_300.pdf",
   "grading": [
    [
     "Quizzes/assignments",
     25
    ],
    [
     "Midterm",
     25
    ],
    [
     "Final",
     50
    ]
   ],
   "summary": "Learn everything. This is the IB technical interview syllabus. Exception to the no-learning-from-homework rule: here the homework IS interview prep.",
   "hoursPerWeek": 6,
   "items": [
    {
     "id": "tvm",
     "title": "Time value of money, annuities, perpetuities, loan amortization, APR vs EAR",
     "verdict": "career",
     "why": "Base of every valuation question and DCF.",
     "weeks": [
      1,
      4
     ]
    },
    {
     "id": "bonds-stocks",
     "title": "Bond and stock valuation, IRR",
     "verdict": "career",
     "why": "Asked in IB/S&T interviews; needed for Investments later.",
     "weeks": [
      3,
      5
     ]
    },
    {
     "id": "risk",
     "title": "Risk and return, diversification, CAPM, efficient markets",
     "verdict": "career",
     "why": "CAPM feeds WACC; a standard interview question.",
     "weeks": [
      5,
      7
     ]
    },
    {
     "id": "midterm",
     "title": "Midterm (25%)",
     "kind": "exam",
     "verdict": "career",
     "why": "Covers TVM through CAPM, all keep-forever material.",
     "weeks": [
      7,
      8
     ]
    },
    {
     "id": "capbud",
     "title": "Capital budgeting: NPV, IRR, payback, cost of capital, cash flows",
     "verdict": "career",
     "why": "This is DCF. Walk-me-through-a-DCF comes from here.",
     "weeks": [
      9,
      12
     ]
    },
    {
     "id": "financing",
     "title": "Leverage and debt-equity mix, corporate bonds",
     "verdict": "career",
     "why": "Capital structure / LBO intuition.",
     "weeks": [
      12,
      14
     ]
    },
    {
     "id": "excel",
     "title": "Excel commands taught in class",
     "verdict": "career",
     "why": "Excel is your weakest skill (10/100). Rebuild every problem in Excel too.",
     "weeks": [
      1,
      14
     ]
    },
    {
     "id": "final",
     "title": "Final (50%)",
     "kind": "exam",
     "verdict": "career",
     "why": "Half the grade, all useful material.",
     "weeks": [
      15,
      16
     ]
    }
   ]
  },
  {
   "code": "33:011:302",
   "name": "Building Your Brand",
   "canvasId": 442920,
   "priority": 2,
   "source": "https://myrbs.business.rutgers.edu/sites/default/files/syllabi/011-administrative-studies/33_011_302.pdf",
   "grading": [
    [
     "Forage project",
     10
    ],
    [
     "Group project",
     10
    ],
    [
     "Company research",
     15
    ],
    [
     "Recorded mock interview (must pass)",
     25
    ],
    [
     "LinkedIn connections",
     10
    ],
    [
     "Career plan",
     10
    ],
    [
     "Group presentations",
     10
    ],
    [
     "Attendance/participation",
     10
    ]
   ],
   "summary": "Small course, big career value. The mock interview and presentations hit your two weakest scores (interview 20, social 40). Paperwork pieces: just complete, reuse Career Ledger output.",
   "hoursPerWeek": 2,
   "items": [
    {
     "id": "mock",
     "title": "Recorded mock interview (25%, must pass)",
     "verdict": "career",
     "why": "Interview is your lowest score. Treat it as real practice.",
     "weeks": [
      4,
      5
     ]
    },
    {
     "id": "present",
     "title": "Presentation skills + group presentations",
     "verdict": "career",
     "why": "Speaking reps for social score.",
     "weeks": [
      2,
      10
     ]
    },
    {
     "id": "forage",
     "title": "Forage project",
     "verdict": "career",
     "why": "Pick an IB/finance Forage sim: real resume line once finished.",
     "weeks": [
      1,
      8
     ]
    },
    {
     "id": "linkedin",
     "title": "LinkedIn connections",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Just do it, aim connections at finance alumni so it doubles as networking.",
     "weeks": [
      1,
      8
     ]
    },
    {
     "id": "career-plan",
     "title": "Career plan",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Export your Career Ledger path; no new thinking needed.",
     "weeks": [
      6,
      8
     ]
    },
    {
     "id": "company",
     "title": "Company research",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Pick a bank you will apply to so it is reusable.",
     "weeks": [
      3,
      4
     ]
    },
    {
     "id": "ats",
     "title": "Job search tools, ATS and AI lectures",
     "verdict": "ignore",
     "why": "Your auto-applier already covers this.",
     "weeks": [
      6,
      8
     ]
    }
   ]
  },
  {
   "code": "33:136:386",
   "name": "Business Operations Analytics",
   "canvasId": 443241,
   "priority": 3,
   "source": "https://myrbs.business.rutgers.edu/sites/default/files/syllabi/136-business-analytics-information-technology/33_136_386.pdf",
   "grading": [
    [
     "Online test 1",
     15
    ],
    [
     "Online test 2",
     15
    ],
    [
     "Online test 3",
     15
    ],
    [
     "Online test 4",
     15
    ],
    [
     "Final exam",
     40
    ]
   ],
   "summary": "Learn the Excel modeling (Solver, sensitivity, simulation); cram the formulation theory for tests.",
   "hoursPerWeek": 3,
   "items": [
    {
     "id": "lp-excel",
     "title": "LP computer solution in Excel Solver + sensitivity analysis",
     "verdict": "career",
     "why": "Excel modeling and sensitivity tables are analyst skills.",
     "weeks": [
      4,
      5
     ]
    },
    {
     "id": "sim",
     "title": "Monte Carlo simulation in Excel",
     "verdict": "career",
     "why": "Used in risk and valuation modeling.",
     "weeks": [
      12,
      13
     ]
    },
    {
     "id": "lp-graph",
     "title": "LP formulation and graphical solution",
     "verdict": "gpa",
     "mode": "cram",
     "why": "On tests, rarely used in finance jobs.",
     "weeks": [
      2,
      3
     ]
    },
    {
     "id": "ip-nlp",
     "title": "Integer and nonlinear programming",
     "verdict": "gpa",
     "mode": "cram",
     "why": "Test material only.",
     "weeks": [
      8,
      11
     ]
    },
    {
     "id": "ots",
     "title": "Online tests 1-4 (60%)",
     "kind": "exam",
     "verdict": "gpa",
     "mode": "cram",
     "why": "Study the week before each.",
     "weeks": [
      5,
      14
     ]
    },
    {
     "id": "final",
     "title": "Final exam (40%)",
     "kind": "exam",
     "verdict": "gpa",
     "mode": "cram",
     "why": "Comprehensive multiple choice, paper.",
     "weeks": [
      16,
      16
     ]
    }
   ]
  },
  {
   "code": "33:010:275",
   "name": "Intro to Managerial Accounting",
   "canvasId": 445737,
   "priority": 4,
   "source": "https://jack-pattarini.neocities.org/assets/Syllabi/mngrl-accounting_spring-2025.pdf",
   "grading": [
    [
     "Exam 1",
     22.5
    ],
    [
     "Exam 2",
     22.5
    ],
    [
     "Final",
     30
    ],
    [
     "Homework (MyLab)",
     10
    ],
    [
     "Online quizzes",
     10
    ],
    [
     "Data analytics group project",
     5
    ]
   ],
   "summary": "Mixed. Learn CVP, budgeting and variance analysis (FP&A/corporate finance use them). Cram costing mechanics. Homework: just complete.",
   "hoursPerWeek": 3,
   "items": [
    {
     "id": "cvp",
     "title": "Cost behavior and cost-volume-profit / break-even",
     "verdict": "career",
     "why": "Operating leverage and break-even show up in corporate finance and FP&A.",
     "weeks": [
      5,
      7
     ]
    },
    {
     "id": "budget",
     "title": "Budgeting and variance analysis",
     "verdict": "career",
     "why": "Core FP&A work.",
     "weeks": [
      9,
      13
     ]
    },
    {
     "id": "costing",
     "title": "Job-order, process and activity-based costing",
     "verdict": "gpa",
     "mode": "cram",
     "why": "On exams, rarely used outside cost accounting.",
     "weeks": [
      2,
      5
     ]
    },
    {
     "id": "hw",
     "title": "MyLab homework (10%)",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Just finish it.",
     "weeks": [
      1,
      15
     ]
    },
    {
     "id": "quizzes",
     "title": "Online quizzes (10%)",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Just finish it.",
     "weeks": [
      1,
      15
     ]
    },
    {
     "id": "project",
     "title": "Data analytics group project (5%)",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Small weight.",
     "weeks": [
      10,
      14
     ]
    },
    {
     "id": "exams",
     "title": "Exams 1, 2 and final (75%)",
     "kind": "exam",
     "verdict": "gpa",
     "mode": "cram",
     "why": "Most of the grade; study the CVP/budget parts for real, cram the rest.",
     "weeks": [
      6,
      16
     ]
    }
   ]
  },
  {
   "code": "33:620:369",
   "name": "International Business",
   "canvasId": 442927,
   "priority": 5,
   "source": "https://myrbs.business.rutgers.edu/sites/default/files/syllabi/620-management/33_620_369.pdf",
   "grading": [
    [
     "Participation",
     25
    ],
    [
     "Group case analysis",
     25
    ],
    [
     "Exam 1",
     25
    ],
    [
     "Exam 2",
     25
    ]
   ],
   "summary": "Grade only, except the FX/capital markets week (macro interview questions). Show up for the 25% participation.",
   "hoursPerWeek": 1.5,
   "items": [
    {
     "id": "fx",
     "title": "Foreign exchange market, monetary system, global capital markets (Ch 10-12)",
     "verdict": "career",
     "why": "Macro and markets questions in finance interviews.",
     "weeks": [
      7,
      8
     ]
    },
    {
     "id": "participation",
     "title": "Class participation (25%)",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Free points for showing up and talking; also speaking reps.",
     "weeks": [
      1,
      15
     ]
    },
    {
     "id": "case",
     "title": "Group case report + presentation (25%)",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Do your part, move on.",
     "weeks": [
      11,
      15
     ]
    },
    {
     "id": "theory",
     "title": "Political economy, culture, ethics, trade theory, strategy chapters",
     "verdict": "gpa",
     "mode": "cram",
     "why": "Exam-only material.",
     "weeks": [
      1,
      12
     ]
    },
    {
     "id": "discussions",
     "title": "Weekly discussion prompts",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Busywork if graded; ignore if ungraded (check real syllabus).",
     "weeks": [
      1,
      13
     ]
    }
   ]
  },
  {
   "code": "37:575:201",
   "name": "U.S. Labor and Work (online, sec 90)",
   "canvasId": 443439,
   "priority": 6,
   "source": "https://www.smlr.rutgers.edu/sites/default/files/Documents/LSER/syllabi/undergrad-fall25/37_575_201_93_SEIDMAN.pdf",
   "grading": [
    [
     "Discussion forums",
     20
    ],
    [
     "Paper 1",
     20
    ],
    [
     "Midterm",
     20
    ],
    [
     "Paper 2",
     20
    ],
    [
     "Final",
     20
    ]
   ],
   "summary": "Grade only. Lowest priority. Finish forums and papers, cram exams, skip ungraded readings and videos.",
   "hoursPerWeek": 2,
   "items": [
    {
     "id": "forums",
     "title": "Discussion forums (8)",
     "verdict": "gpa",
     "mode": "complete",
     "why": "Late posts lose points. Put them on a fixed weekly slot.",
     "weeks": [
      1,
      14
     ]
    },
    {
     "id": "papers",
     "title": "Papers 1 and 2 (drafts + peer review)",
     "verdict": "gpa",
     "mode": "complete",
     "why": "40% of grade; writing practice at best.",
     "weeks": [
      4,
      13
     ]
    },
    {
     "id": "exams",
     "title": "Midterm and final",
     "kind": "exam",
     "verdict": "gpa",
     "mode": "cram",
     "why": "Study the week before.",
     "weeks": [
      8,
      16
     ]
    },
    {
     "id": "readings",
     "title": "Weekly readings/videos not on exams",
     "verdict": "ignore",
     "why": "Skim only what forums or exams need.",
     "weeks": [
      1,
      14
     ]
    }
   ]
  }
 ],
 "winterBreak": {
  "why": "Spring starts ~Jan 19 (guess). Financial Management and Managerial Accounting both build on Fall's Financial Accounting, and Excel is your weakest skill. A light head start turns Fin Mgmt (50% final) into an easy A and interview prep at once.",
  "tasks": [
   {
    "id": "wb-statements",
    "title": "Refresh the 3 financial statements and how they link (from Fall accounting)",
    "verdict": "college",
    "minutes": 45,
    "sessions": 3
   },
   {
    "id": "wb-tvm-excel",
    "title": "TVM in Excel: PV, FV, PMT, RATE, NPV, IRR on 10 practice problems",
    "verdict": "career",
    "minutes": 45,
    "sessions": 4
   },
   {
    "id": "wb-forage",
    "title": "Start a finance Forage sim (counts for Building Your Brand)",
    "verdict": "career",
    "minutes": 60,
    "sessions": 2
   }
  ]
 },
 "rescan": "When Spring Canvas sites open, re-read each course's real syllabus, assignment groups and due dates, replace guessed items, keep overrides."
};
