// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { recommendForSchool } from '@/lib/schoolRecommendations';
import { issuingSchool } from '@/lib/courseCategories';

const items = [
  { name: 'Handwoven basket', description: 'Sisal basket', category: 'Home' },
  { name: 'Recycled executive notebook', description: 'For the office', category: 'Stationery' },
  { name: 'Clay pot', description: 'Decor', category: 'Home' },
  { name: 'Solar desk lamp', description: 'Lights a business desk', category: 'Energy' },
];

describe('recommendForSchool', () => {
  it('puts items that fit the finished course\'s school first', () => {
    const picks = recommendForSchool(items, 'School of Green Enterprise and ESG', 2);
    expect(picks.map((p) => p.name)).toEqual(['Recycled executive notebook', 'Solar desk lamp']);
  });

  it('keeps the shop order for a course without a school', () => {
    const picks = recommendForSchool(items, 'Renewable Energy', 2);
    expect(picks.map((p) => p.name)).toEqual(['Handwoven basket', 'Recycled executive notebook']);
  });
});

describe('issuingSchool', () => {
  it('names the school only for courses assigned to one of the five schools', () => {
    expect(issuingSchool('School of Climate Policy and Governance')).toBe('School of Climate Policy and Governance');
    expect(issuingSchool('Renewable Energy')).toBeNull();
    expect(issuingSchool(null)).toBeNull();
  });
});
