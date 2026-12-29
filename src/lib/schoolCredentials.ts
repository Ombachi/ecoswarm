import { SCHOOLS } from '@/lib/courseCategories';

export interface CredentialCourse { id: string; title: string; category: string | null }
export interface CourseCompletion { module_id: string; completed_at: string }

export interface SchoolProgress {
  letter: string;
  name: string;
  credential: string;
  courses: Array<CredentialCourse & { done: boolean }>;
  total: number;
  completed: number;
  percent: number;
  /** True only when the school has courses and every one of them is passed. */
  earned: boolean;
  /** Date the last course of the school was passed, when earned. */
  earnedAt: string | null;
}

/** School E awards an Executive Credential; the other schools award a Professional Certificate. */
export function credentialTitle(schoolName: string) {
  const subject = schoolName.replace(/^School of /, '');
  return schoolName === 'School of Green Enterprise and ESG'
    ? `Executive Credential in ${subject}`
    : `Professional Certificate in ${subject}`;
}

/** Progress toward each school's credential, from the active courses and the learner's passed courses. */
export function schoolProgress(courses: CredentialCourse[], completions: CourseCompletion[]): SchoolProgress[] {
  const passedAt = new Map<string, string>();
  completions.forEach((c) => {
    const previous = passedAt.get(c.module_id);
    if (!previous || c.completed_at < previous) passedAt.set(c.module_id, c.completed_at);
  });
  return SCHOOLS.map((school) => {
    const list = courses
      .filter((course) => course.category === school.name)
      .map((course) => ({ ...course, done: passedAt.has(course.id) }));
    const completed = list.filter((course) => course.done).length;
    const earned = list.length > 0 && completed === list.length;
    const dates = list.map((course) => passedAt.get(course.id)).filter(Boolean) as string[];
    return {
      letter: school.letter,
      name: school.name,
      credential: credentialTitle(school.name),
      courses: list,
      total: list.length,
      completed,
      percent: list.length ? Math.round((completed / list.length) * 100) : 0,
      earned,
      earnedAt: earned ? dates.sort().at(-1) ?? null : null,
    };
  });
}

/** `passed` counts the school's passed courses, including the one just passed. */
export type NextStep =
  | { kind: 'next'; school: SchoolProgress; course: CredentialCourse; passed: number }
  | { kind: 'claim'; school: SchoolProgress; passed: number };

/**
 * What a learner should do after passing a course: the next unpassed course of the same
 * school, in the school's order, or claim the school credential once every course is passed.
 * Null for a course that belongs to no school.
 */
export function nextStepAfter(schools: SchoolProgress[], courseId: string): NextStep | null {
  const school = schools.find((s) => s.courses.some((course) => course.id === courseId));
  if (!school) return null;
  const index = school.courses.findIndex((course) => course.id === courseId);
  const open = (course: SchoolProgress['courses'][number]) => !course.done && course.id !== courseId;
  const course = school.courses.slice(index + 1).find(open) ?? school.courses.slice(0, index).find(open);
  const passed = school.courses.filter((c) => c.done || c.id === courseId).length;
  return course ? { kind: 'next', school, course, passed } : { kind: 'claim', school, passed };
}

/** The school to show first: the one being studied, else one in progress, else the first with courses. */
export function defaultSchool(progress: SchoolProgress[], activeCategory?: string | null) {
  return (
    progress.find((s) => s.name === activeCategory) ??
    progress.find((s) => s.completed > 0 && !s.earned) ??
    progress.find((s) => s.total > 0) ??
    progress[0]
  );
}
