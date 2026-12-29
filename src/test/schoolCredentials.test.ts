// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { credentialTitle, defaultSchool, nextStepAfter, schoolProgress } from '@/lib/schoolCredentials';

const ESG = 'School of Green Enterprise and ESG';
const LITERACY = 'School of Climate Literacy and Action';
const courses = [
  { id: 'e1', title: 'Introduction to ESG', category: ESG },
  { id: 'e2', title: 'Carbon Accounting Fundamentals', category: ESG },
  { id: 'a1', title: 'Climate Basics', category: LITERACY },
  { id: 'x1', title: 'Unassigned course', category: null },
];
const pass = (id: string, date = '2026-12-01T10:00:00Z') => ({ module_id: id, completed_at: date });
const school = (name: string, completions: ReturnType<typeof pass>[]) =>
  schoolProgress(courses, completions).find((s) => s.name === name)!;

describe('School credentials', () => {
  it('awards the credential only when every course in the school is passed', () => {
    expect(school(ESG, [pass('e1')]).earned).toBe(false);
    const all = school(ESG, [pass('e1'), pass('e2', '2026-12-20T10:00:00Z')]);
    expect(all.earned).toBe(true);
    expect(all.percent).toBe(100);
    expect(all.earnedAt).toBe('2026-12-20T10:00:00Z');
  });
  it('reports partial progress without awarding', () => {
    const half = school(ESG, [pass('e1')]);
    expect([half.completed, half.total, half.percent, half.earnedAt]).toEqual([1, 2, 50, null]);
  });
  it('does not count passes from another school or unassigned courses', () => {
    expect(school(ESG, [pass('a1'), pass('x1')]).completed).toBe(0);
  });
  it('never awards a school that has no courses yet', () => {
    expect(school('School of Climate Policy and Governance', [pass('e1')]).earned).toBe(false);
  });
  it('names School E an Executive Credential and the others a Professional Certificate', () => {
    expect(credentialTitle(ESG)).toBe('Executive Credential in Green Enterprise and ESG');
    expect(credentialTitle(LITERACY)).toBe('Professional Certificate in Climate Literacy and Action');
  });
  it('sends a learner who passes a course to the next course of the same school', () => {
    const step = nextStepAfter(schoolProgress(courses, []), 'e1');
    expect(step).toMatchObject({ kind: 'next', course: { id: 'e2', title: 'Carbon Accounting Fundamentals' } });
  });
  it('goes back to an earlier unpassed course when the last course of the school is passed', () => {
    expect(nextStepAfter(schoolProgress(courses, []), 'e2')).toMatchObject({ kind: 'next', course: { id: 'e1' } });
  });
  it('offers the school credential once every course of the school is passed', () => {
    const step = nextStepAfter(schoolProgress(courses, [pass('e1')]), 'e2');
    expect(step).toMatchObject({ kind: 'claim', school: { credential: 'Executive Credential in Green Enterprise and ESG' } });
  });
  it('offers no next step for a course outside the schools', () => {
    expect(nextStepAfter(schoolProgress(courses, []), 'x1')).toBeNull();
  });
  it('shows the school being studied first, else one in progress', () => {
    const progress = schoolProgress(courses, [pass('e1')]);
    expect(defaultSchool(progress, LITERACY)?.name).toBe(LITERACY);
    expect(defaultSchool(progress)?.name).toBe(ESG);
  });
});
