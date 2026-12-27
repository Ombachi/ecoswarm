import { z } from 'zod';
import { SCHOOLS } from '@/lib/courseCategories';

export const TRAINING_EMAIL = 'hello@ecoswarm.co.ke';
export const TEAM_SIZES = ['1–10', '11–50', '51–200', '200+'] as const;
export const TRAINING_FOCUS_AREAS = [...SCHOOLS.map(school => school.name), 'General climate training'];

const singleLine = (max: number) => z.string().trim().max(max).regex(/^[^\r\n\x00-\x1F\x7F]*$/, 'Use a single line without control characters.');

/** The homepage team-training contact form. The same rules are enforced again where the request is received. */
export const corporateTrainingSchema = z.object({
  contactName: singleLine(100).min(2, 'Enter your full name.'),
  company: singleLine(150).min(2, 'Enter your organisation name.'),
  email: singleLine(254).email('Enter a valid work email address.'),
  phone: singleLine(30).refine(value => !value || /^[+\d\s().-]{7,30}$/.test(value), 'Enter a valid phone number or leave it blank.'),
  teamSize: z.enum(TEAM_SIZES, { errorMap: () => ({ message: 'Choose your estimated team size.' }) }),
  focus: singleLine(150).refine(value => TRAINING_FOCUS_AREAS.includes(value), 'Choose a school of interest.'),
  message: z.string().trim().max(1000, 'Keep your message under 1,000 characters.').regex(/^[^\x00-\x08\x0B\x0C\x0E-\x1F\x7F]*$/, 'Remove unsupported control characters.'),
});

export type CorporateTrainingEnquiry = z.infer<typeof corporateTrainingSchema>;
