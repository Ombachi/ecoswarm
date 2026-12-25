export const SCHOOLS = [
  {
    letter: 'A',
    name: 'School of Climate Literacy and Action',
    focus: 'Understand the science of climate change and take practical action at home and in your community.',
  },
  {
    letter: 'B',
    name: 'School of Climate and Planetary Health',
    focus: 'Explore how climate and ecosystems shape human health, food, water and wellbeing.',
  },
  {
    letter: 'C',
    name: 'School of Climate Education and Leadership',
    focus: 'Build the skills to teach climate topics and lead others toward lasting change.',
  },
  {
    letter: 'D',
    name: 'School of Climate Policy and Governance',
    focus: 'Learn how climate laws, policy and public institutions work in Kenya and globally.',
  },
  {
    letter: 'E',
    name: 'School of Green Enterprise and ESG',
    focus: 'Measure environmental performance, manage sustainability risk and run a responsible business.',
  },
] as const;

/** Course categories are the five Climate Academy schools. */
export const COURSE_CATEGORIES: readonly string[] = SCHOOLS.map((school) => school.name);

export const schoolLetter = (category: string | null | undefined) =>
  SCHOOLS.find((school) => school.name === category)?.letter ?? null;

export const courseCategoryUrl = (category: string) => `/courses?${new URLSearchParams({ category })}`;

/** The school that issues a course's certificate, or null for a course not yet assigned to one. */
export const issuingSchool = (category: string | null | undefined) =>
  SCHOOLS.find((school) => school.name === category)?.name ?? null;
