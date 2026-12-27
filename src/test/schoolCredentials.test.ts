// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { credentialTitle, defaultSchool, schoolProgress } from '@/lib/schoolCredentials';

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
  it('names School E an Executive Credential and the others a School Diploma', () => {
    expect(credentialTitle(ESG)).toBe('Executive Credential in Green Enterprise and ESG');
    expect(credentialTitle(LITERACY)).toBe('School Diploma in Climate Literacy and Action');
  });
  it('shows the school being studied first, else one in progress', () => {
    const progress = schoolProgress(courses, [pass('e1')]);
    expect(defaultSchool(progress, LITERACY)?.name).toBe(LITERACY);
    expect(defaultSchool(progress)?.name).toBe(ESG);
  });
});
