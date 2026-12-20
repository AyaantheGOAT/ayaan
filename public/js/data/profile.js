// Starting profile. EVERYTHING here is a placeholder until real data plugs in:
//  - communication comes from the mock firm interview (another thread is running it)
//  - gpa, coursework and experience come from Ayaan's transcripts and resume
// Each field carries a `source` so the UI can show what is real vs. guessed.
//
// Skill scale is 0-100 for every dimension:
//   0-20 none · 20-40 beginner · 40-60 working · 60-80 strong · 80-100 elite
// To plug in results, call importAssessment() in store.js with an object shaped like
//   { skills: { communication: 31 }, gpa: 2.9, experience: [...], source: 'mock-interview-2026-12-20' }

export const DIMENSIONS = {
  communication: { label: 'Communication', hint: 'Interviews, small talk, pitching yourself, calling out your own BS before others do' },
  finance:       { label: 'Finance knowledge', hint: 'Accounting, valuation, markets, technicals' },
  technical:     { label: 'Technical', hint: 'Excel, coding, data, modeling tools' },
  experience:    { label: 'Experience', hint: 'Jobs, internships, projects, leadership that goes on a resume' },
  network:       { label: 'Network', hint: 'People who know you and would answer a message' },
  academics:     { label: 'Academics', hint: 'Derived from GPA and coursework' },
};

export const defaultProfile = () => ({
  name: 'Ayaan Shah',
  school: 'Rutgers University–New Brunswick',
  major: 'Undeclared (placeholder)',
  gradYear: 2028, // guess
  gpa: 2.7,       // guess: "low GPA" — replace from transcript
  skills: {
    communication: 22, // placeholder until the mock interview scores it
    finance: 15,
    technical: 35,     // guess: has shipped side-project web apps
    experience: 12,
    network: 8,
  },
  experience: [
    // { title, org, kind: 'job'|'project'|'club'|'internship', start, end, bullets: [] }
    { title: 'Side projects (web apps, games)', org: 'Self-directed', kind: 'project', start: '2025', end: 'present',
      bullets: ['Built and shipped several small web games and tools (placeholder: list them)'] },
  ],
  sources: {
    communication: 'placeholder — mock interview pending',
    gpa: 'guess — transcript pending',
    experience: 'guess — resume pending',
  },
  // Weekly hours Ayaan can put into prep beyond classes (editable in Profile)
  weeklyPrepHours: 8,
  // Fixed weekly schedule (classes, work). day: 0=Sun..6=Sat, times "HH:MM"
  schedule: [
    { day: 1, start: '10:20', end: '11:40', label: 'Class (placeholder)' },
    { day: 3, start: '10:20', end: '11:40', label: 'Class (placeholder)' },
    { day: 2, start: '14:00', end: '15:20', label: 'Class (placeholder)' },
    { day: 4, start: '14:00', end: '15:20', label: 'Class (placeholder)' },
  ],
});

// GPA → academics score. 4.0 → 100, 3.5 → 80, 3.0 → 60, 2.5 → 40, 2.0 → 20.
export function academicsFromGpa(gpa) {
  return Math.max(0, Math.min(100, Math.round((gpa - 1.5) * 40)));
}
