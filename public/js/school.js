// School mode. Pure logic, no DOM, runs in Node tests.
//
// Every graded or ungraded piece of a course (assignment, quiz, exam topic,
// reading, module) gets one of four verdicts:
//
//   career   - learn it for real: it is used in finance jobs or interviews
//   college  - learn it for real: later Rutgers courses build on it
//   gpa      - only the grade matters. mode 'complete' = just get it done
//              (homework, posts, reflections); mode 'cram' = it is on a test,
//              so study it short-term for the exam and let it go
//   ignore   - no grade weight and no future value: skip it
//
// The verdict comes from three numbers per item:
//   weight   - share of the final grade (0-1), from Canvas assignment groups
//   career   - 0-10 how much a finance career uses it   (keyword guess, editable)
//   college  - 0-10 how much later courses build on it   (keyword guess, editable)
// Keyword scores are guesses. Anything Ayaan or the syllabus overrides wins.

export const VERDICTS = {
  career: { label: 'Learn it: career', short: 'Learn (career)', blurb: 'You will use this in finance jobs or interviews.' },
  college: { label: 'Learn it: later courses', short: 'Learn (college)', blurb: 'Later Rutgers courses build on this.' },
  gpa: { label: 'Grade only', short: 'Just complete', blurb: 'Only the grade matters. Get it done and move on.' },
  ignore: { label: 'Ignore', short: 'Ignore', blurb: 'No grade weight, no future value.' },
};

// Keyword hints: [regex, careerScore, collegeScore]. First strong match per
// axis wins (max). Tuned for a Rutgers Business School finance major.
export const CAREER_HINTS = [
  [/\b(dcf|discounted cash|valuation|npv|irr|wacc|capm|cost of capital)\b/i, 10],
  [/\b(financial statement|income statement|balance sheet|cash flow statement|three statement|3-statement)\b/i, 10],
  [/\b(accounting|accrual|depreciation|journal entr|ratio analysis|working capital)\b/i, 9],
  [/\b(excel|spreadsheet|vlookup|xlookup|pivot|financial model)/i, 9],
  [/\b(bond|yield|duration|interest rate|time value|annuit|perpetuit)/i, 9],
  [/\b(corporate finance|capital budget|m&a|merger|leveraged|lbo|equity|stock|portfolio|derivative|option pricing)/i, 9],
  [/\b(present|presentation|pitch|public speaking|case competition)/i, 8],
  [/\b(regression|statistic|hypothesis|probability|forecast|data analysis)/i, 7],
  [/\b(python|sql|programming|automation)\b/i, 6],
  [/\b(economics|macro|monetary|fed|gdp|inflation|supply and demand|elasticity)/i, 6],
  [/\b(business writing|memo|email etiquette|negotiat)/i, 6],
  [/\b(marketing|management|organizational behavior|supply chain|operations)/i, 3],
];

export const COLLEGE_HINTS = [
  [/\b(derivative|integral|calculus|limit|optimization)\b/i, 6],
  [/\b(statistic|regression|probability|distribution|hypothesis)/i, 8],
  [/\b(accounting|financial statement|balance sheet|journal)/i, 9],
  [/\b(time value|present value|npv|bond|interest)/i, 9],
  [/\b(micro|macro|economics|elasticity|marginal)/i, 7],
  [/\b(excel|spreadsheet)/i, 6],
];

// Things that are pure busywork no matter the course.
export const BUSYWORK = /\b(discussion post|discussion board|reflection|introduce yourself|attendance|participation|survey|syllabus quiz|check-?in|peer review|journal entry #?\d|weekly response|reading response|icebreaker)\b/i;
export const TEST = /\b(exam|midterm|final|test)\b/i;

function hintScore(text, hints) {
  let best = 0;
  for (const [re, score] of hints) if (re.test(text)) best = Math.max(best, score);
  return best;
}

// Course-level baseline: a finance-core course lifts every item in it.
export function courseBaseline(course) {
  const t = `${course.code || ''} ${course.name || ''}`;
  return {
    career: hintScore(t, CAREER_HINTS),
    college: hintScore(t, COLLEGE_HINTS),
  };
}

// item: { id, title, kind, description?, weight?, points?, groupName?, dueAt? }
// course: { code, name }
// overrides: { [itemId]: 'career'|'college'|'gpa'|'ignore' }
export function scoreItem(item, course = {}, overrides = {}) {
  const text = `${item.title || ''} ${item.groupName || ''} ${item.description || ''}`;
  const base = courseBaseline(course);
  const busy = BUSYWORK.test(text);
  const isTest = item.kind === 'exam' || TEST.test(`${item.title} ${item.groupName || ''}`);
  let career = Math.max(hintScore(text, CAREER_HINTS), Math.round(base.career * 0.6));
  let college = Math.max(hintScore(text, COLLEGE_HINTS), Math.round(base.college * 0.6));
  if (busy) { career = Math.min(career, 2); college = Math.min(college, 2); }
  const weight = item.weight ?? 0;
  const guessed = !(item.id in overrides);
  let verdict, mode = null, why;

  if (!guessed) {
    verdict = overrides[item.id];
    why = 'You set this.';
  } else if (career >= 7) {
    verdict = 'career'; why = 'Finance jobs and interviews use this.';
  } else if (college >= 7 && !busy) {
    verdict = 'college'; why = 'Later courses build on this.';
  } else if (weight >= 0.01 || isTest) {
    verdict = 'gpa'; why = isTest ? 'On a test, but not useful later. Study it for the exam only.' : 'Counts toward the grade, nothing to keep. Just finish it.';
  } else {
    verdict = 'ignore'; why = 'No grade weight and nothing to keep.';
  }
  if (verdict === 'gpa') mode = isTest ? 'cram' : 'complete';
  return { ...item, courseCode: course.code, verdict, mode, career, college, weight, guessed, why };
}

// Grade weight per item from Canvas assignment groups.
// groups: [{ id, name, group_weight (0-100) }]; items carry groupId and points.
export function attachWeights(items, groups = [], weighted = true) {
  const byGroup = new Map();
  for (const it of items) {
    const g = it.groupId;
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g).push(it);
  }
  const totalPts = items.reduce((s, i) => s + (i.points || 0), 0) || 1;
  return items.map((it) => {
    const g = groups.find((x) => x.id === it.groupId);
    let weight;
    if (weighted && g && g.group_weight) {
      const peers = byGroup.get(it.groupId);
      const groupPts = peers.reduce((s, i) => s + (i.points || 0), 0);
      weight = (g.group_weight / 100) * (groupPts ? (it.points || 0) / groupPts : 1 / peers.length);
    } else {
      weight = (it.points || 0) / totalPts;
    }
    return { ...it, weight, groupName: g ? g.name : it.groupName };
  });
}

export function classifyCourse(course, overrides = {}) {
  const items = attachWeights(course.items || [], course.groups || [], course.weighted !== false);
  const scored = items.map((i) => scoreItem(i, course, overrides));
  const share = (v) => scored.filter((s) => s.verdict === v).reduce((a, s) => a + s.weight, 0);
  return {
    code: course.code, name: course.name, items: scored,
    gradeShare: { career: share('career'), college: share('college'), gpa: share('gpa'), ignore: share('ignore') },
  };
}

// Turns classified items into plan tasks the daily briefing can place.
// Learn items get real study blocks; complete items get the smallest block
// that gets them done; cram items get a block in the 3 days before; ignore
// items get nothing.
export function schoolTasks(classified, now = new Date()) {
  const out = [];
  for (const c of classified) {
    for (const it of c.items) {
      if (it.verdict === 'ignore') continue;
      const due = it.dueAt ? new Date(it.dueAt) : null;
      if (due && due < now) continue;
      const learn = it.verdict === 'career' || it.verdict === 'college';
      const minutes = learn ? 60 : it.mode === 'cram' ? 90 : 30;
      out.push({
        id: `school:${c.code}:${it.id}`,
        kind: 'school',
        title: `${learn ? 'Learn' : it.mode === 'cram' ? 'Cram' : 'Finish'}: ${it.title}`,
        course: c.code,
        verdict: it.verdict,
        mode: it.mode,
        minutes,
        dueAt: it.dueAt || null,
        startBy: due ? new Date(due.getTime() - (it.mode === 'cram' ? 3 : learn ? 5 : 1) * 86400000).toISOString() : null,
        guessed: it.guessed,
        why: it.why,
      });
    }
  }
  return out.sort((a, b) => (a.dueAt || '9').localeCompare(b.dueAt || '9'));
}
