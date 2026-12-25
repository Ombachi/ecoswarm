import { z } from 'zod';
import { SCHOOLS } from '@/lib/courseCategories';

export const TRAINING_EMAIL = 'hello@ecoswarm.co.ke';
export const TEAM_SIZES = ['1–10', '11–50', '51–200', '200+'] as const;
export const TRAINING_REQUESTS = ['Group billing', 'Custom cohort', 'Invoice payment'] as const;
export const TRAINING_FOCUS_AREAS = [...SCHOOLS.map(school => school.name), 'Custom multi-school programme'];

const singleLine = (max: number) => z.string().trim().max(max).regex(/^[^\r\n\x00-\x1F\x7F]*$/, 'Use a single line without control characters.');

export const corporateTrainingSchema = z.object({
  contactName: singleLine(100).min(2, 'Enter your full name.'),
  company: singleLine(150).min(2, 'Enter your company name.'),
  email: singleLine(254).email('Enter a valid work email address.'),
  role: singleLine(100),
  phone: singleLine(30).refine(value => !value || /^[+\d\s().-]{7,30}$/.test(value), 'Enter a valid phone number or leave it blank.'),
  teamSize: z.enum(TEAM_SIZES, { errorMap: () => ({ message: 'Choose your estimated team size.' }) }),
  focus: singleLine(150).refine(value => TRAINING_FOCUS_AREAS.includes(value), 'Choose a training focus.'),
  requests: z.array(z.enum(TRAINING_REQUESTS)).min(1, 'Select at least one request.').max(3),
  notes: z.string().trim().max(1000, 'Keep your notes under 1,000 characters.').regex(/^[^\x00-\x08\x0B\x0C\x0E-\x1F\x7F]*$/, 'Remove unsupported control characters.'),
  consent: z.boolean().refine(value => value, 'Please agree to be contacted about this enquiry.'),
});

export type CorporateTrainingEnquiry = z.infer<typeof corporateTrainingSchema>;

/** An email draft only: this does not send or store the request. */
export function prepareTrainingEmail(input: CorporateTrainingEnquiry) {
  const data = corporateTrainingSchema.parse(input);
  const subject = `Corporate training enquiry — ${data.company}`;
  const body = [
    'Hello EcoSwarm,', '',
    'I would like to discuss climate and ESG training for our team.', '',
    `Company: ${data.company}`,
    `Contact: ${data.contactName}`,
    `Work email: ${data.email}`,
    `Role: ${data.role || 'Not provided'}`,
    `Phone: ${data.phone || 'Not provided'}`,
    `Estimated team size: ${data.teamSize}`,
    `Training focus: ${data.focus}`,
    `Requests: ${[...new Set(data.requests)].join(', ')}`,
    '', 'Notes:', data.notes || 'No additional notes.', '',
    'I agree to be contacted about this training enquiry. This is not a marketing subscription.',
  ].join('\n');
  return { subject, body, href: `mailto:${TRAINING_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}