// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { corporateTrainingSchema, prepareTrainingEmail, TRAINING_EMAIL, type CorporateTrainingEnquiry } from '@/lib/corporateTraining';

const enquiry: CorporateTrainingEnquiry = {
  contactName: 'Amina Otieno', company: 'Test & Learning Ltd', email: 'amina@example.org',
  role: 'HR Manager', phone: '+254 700 000 000', teamSize: '11–50',
  focus: 'School of Green Enterprise and ESG', requests: ['Group billing', 'Custom cohort', 'Invoice payment'],
  notes: 'Please discuss a June cohort & invoicing.\nNo payment requested yet.', consent: true,
};

describe('Corporate training enquiries', () => {
  it('includes company details and all requested arrangements in the email draft', () => {
    const draft = prepareTrainingEmail(enquiry);
    const url = new URL(draft.href);
    expect(url.pathname).toBe(TRAINING_EMAIL);
    expect(url.searchParams.get('subject')).toBe('Corporate training enquiry — Test & Learning Ltd');
    expect(url.searchParams.get('body')).toContain('Requests: Group billing, Custom cohort, Invoice payment');
    expect(url.searchParams.get('body')).toContain('Estimated team size: 11–50');
    expect(url.searchParams.get('body')).toContain(enquiry.notes);
    expect(url.searchParams.get('body')).toContain(enquiry.focus);
  });
  it('requires a valid email before preparing a request', () => {
    expect(corporateTrainingSchema.safeParse({ ...enquiry, email: 'not an email' }).success).toBe(false);
  });
  it('requires agreement to enquiry follow-up, without subscribing to marketing', () => {
    expect(corporateTrainingSchema.safeParse({ ...enquiry, consent: false }).success).toBe(false);
    expect(prepareTrainingEmail(enquiry).body).toContain('This is not a marketing subscription.');
  });
  it('requires at least one of the three request types', () => {
    expect(corporateTrainingSchema.safeParse({ ...enquiry, requests: [] }).success).toBe(false);
  });
  it('only accepts the listed team sizes and school or custom focus choices', () => {
    expect(corporateTrainingSchema.safeParse({ ...enquiry, teamSize: 'unknown' }).success).toBe(false);
    expect(corporateTrainingSchema.safeParse({ ...enquiry, focus: 'unknown' }).success).toBe(false);
    expect(corporateTrainingSchema.safeParse({ ...enquiry, focus: 'Custom multi-school programme' }).success).toBe(true);
  });
  it('rejects header injection and oversized notes', () => {
    expect(() => prepareTrainingEmail({ ...enquiry, company: 'Company\r\nBcc: other@example.org' })).toThrow();
    expect(corporateTrainingSchema.safeParse({ ...enquiry, notes: 'a'.repeat(1001) }).success).toBe(false);
  });
});