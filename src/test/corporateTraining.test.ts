// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { corporateTrainingSchema, type CorporateTrainingEnquiry } from '@/lib/corporateTraining';

const enquiry: CorporateTrainingEnquiry = {
  contactName: 'Amina Otieno', company: 'Test & Learning Ltd', email: 'amina@example.org',
  phone: '+254 700 000 000', teamSize: '11–50',
  focus: 'School of Green Enterprise and ESG', message: 'We would like a June cohort.',
};
const ok = (changes: Record<string, unknown>) => corporateTrainingSchema.safeParse({ ...enquiry, ...changes }).success;

describe('Team training contact form', () => {
  it('accepts a complete request, with phone and message optional', () => {
    expect(ok({})).toBe(true);
    expect(ok({ phone: '', message: '' })).toBe(true);
  });
  it('requires a name, organisation and valid work email', () => {
    expect(ok({ contactName: '' })).toBe(false);
    expect(ok({ company: '' })).toBe(false);
    expect(ok({ email: 'not an email' })).toBe(false);
  });
  it('only accepts the listed team sizes and the five schools or general training', () => {
    expect(ok({ teamSize: 'unknown' })).toBe(false);
    expect(ok({ focus: 'unknown' })).toBe(false);
    expect(ok({ focus: 'General climate training' })).toBe(true);
  });
  it('rejects header injection and oversized messages', () => {
    expect(ok({ company: 'Company\r\nBcc: other@example.org' })).toBe(false);
    expect(ok({ message: 'a'.repeat(1001) })).toBe(false);
  });
});
