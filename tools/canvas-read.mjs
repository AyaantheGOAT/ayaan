// Read-only Canvas export for school mode. Only ever sends GET requests.
// Usage: CANVAS_TOKEN=... node tools/canvas-read.mjs [https://canvas.rutgers.edu] > school.json
// Output: { pulledAt, courses: [{ id, code, name, weighted, syllabus, groups, items }] }

const BASE = (process.argv[2] || 'https://canvas.rutgers.edu').replace(/\/$/, '');
const TOKEN = process.env.CANVAS_TOKEN;
if (!TOKEN) { console.error('Set CANVAS_TOKEN'); process.exit(1); }

async function get(path) {
  const out = [];
  let url = `${BASE}/api/v1${path}${path.includes('?') ? '&' : '?'}per_page=100`;
  while (url) {
    const res = await fetch(url, { method: 'GET', headers: { Authorization: `Bearer ${TOKEN}` } });
    if (!res.ok) throw new Error(`${res.status} on ${path}`);
    const body = await res.json();
    if (!Array.isArray(body)) return body;
    out.push(...body);
    const next = (res.headers.get('link') || '').split(',').find((l) => l.includes('rel="next"'));
    url = next ? next.slice(next.indexOf('<') + 1, next.indexOf('>')) : null;
  }
  return out;
}

const strip = (html) => (html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const courses = await get('/courses?enrollment_state=active&include[]=syllabus_body&include[]=term');
const result = [];
for (const c of courses) {
  if (!c.name) continue;
  const groups = await get(`/courses/${c.id}/assignment_groups?include[]=assignments`).catch(() => []);
  const modules = await get(`/courses/${c.id}/modules?include[]=items`).catch(() => []);
  const items = [];
  for (const g of groups) for (const a of g.assignments || []) {
    items.push({
      id: String(a.id), title: a.name, kind: a.is_quiz_assignment ? 'quiz' : 'assignment',
      description: strip(a.description).slice(0, 600), points: a.points_possible || 0,
      groupId: g.id, dueAt: a.due_at, url: a.html_url,
    });
  }
  result.push({
    id: c.id, code: c.course_code, name: c.name, term: c.term?.name,
    weighted: !!c.apply_assignment_group_weights,
    syllabus: strip(c.syllabus_body).slice(0, 8000),
    groups: groups.map((g) => ({ id: g.id, name: g.name, group_weight: g.group_weight })),
    modules: modules.map((m) => ({ name: m.name, items: (m.items || []).map((i) => ({ title: i.title, type: i.type })) })),
    items,
  });
}
process.stdout.write(JSON.stringify({ pulledAt: new Date().toISOString(), courses: result }, null, 2));
