import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyCourse, schoolTasks, scoreItem } from '../public/js/school.js';

const fin = {
  code: '33:390:300', name: 'Financial Management', weighted: true,
  groups: [{ id: 1, name: 'Exams', group_weight: 60 }, { id: 2, name: 'Homework', group_weight: 30 }, { id: 3, name: 'Discussion', group_weight: 10 }],
  items: [
    { id: 'a', title: 'Midterm', kind: 'exam', points: 100, groupId: 1, dueAt: '2027-03-01T15:00:00Z' },
    { id: 'b', title: 'HW 3: NPV and IRR', points: 10, groupId: 2, dueAt: '2027-02-10T15:00:00Z' },
    { id: 'c', title: 'Discussion post: introduce yourself', points: 5, groupId: 3 },
  ],
};

test('finance core: NPV homework is career, intro post is grade only', () => {
  const r = classifyCourse(fin);
  const by = Object.fromEntries(r.items.map((i) => [i.id, i]));
  assert.equal(by.b.verdict, 'career');
  assert.equal(by.c.verdict, 'gpa');
  assert.equal(by.c.mode, 'complete');
  assert.ok(Math.abs(by.a.weight - 0.6) < 1e-9);
});

test('ungraded non-useful reading is ignored; exam in gen-ed is cram', () => {
  const course = { code: '01:082:105', name: 'Intro to Art History' };
  assert.equal(scoreItem({ id: 'r', title: 'Optional reading: Baroque', weight: 0 }, course).verdict, 'ignore');
  const e = scoreItem({ id: 'e', title: 'Final exam', weight: 0.3 }, course);
  assert.equal(e.verdict, 'gpa');
  assert.equal(e.mode, 'cram');
});

test('override wins and is not marked a guess', () => {
  const s = scoreItem({ id: 'x', title: 'Discussion post', weight: 0.02 }, {}, { x: 'career' });
  assert.equal(s.verdict, 'career');
  assert.equal(s.guessed, false);
});

test('schoolTasks skips ignore and past items', () => {
  const t = schoolTasks([classifyCourse(fin)], new Date('2027-01-20'));
  assert.ok(t.every((x) => x.kind === 'school'));
  assert.ok(t.find((x) => x.title.startsWith('Learn: HW 3')));
  assert.equal(schoolTasks([classifyCourse(fin)], new Date('2027-04-01')).filter((x) => x.dueAt).length, 0);
});
