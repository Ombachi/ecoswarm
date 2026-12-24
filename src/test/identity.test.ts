// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { resolveIdentity } from '@/lib/identity';
import { SCHOOLS, COURSE_CATEGORIES, courseCategoryUrl } from '@/lib/courseCategories';

describe('resolveIdentity', () => {
  it('uses the saved profile name and county', () => {
    expect(resolveIdentity({ profileName: 'Abigail Moraa', profileCounty: 'Kisii', profileLocation: 'Kisii' }))
      .toEqual({ name: 'Abigail Moraa', location: 'Kisii' });
  });

  it('replaces the "EcoWarrior / Kenya" placeholders with the sign-up details', () => {
    expect(resolveIdentity({
      profileName: 'EcoWarrior', profileLocation: 'Kenya',
      metaName: 'Ombachi Enock', metaCounty: 'Nairobi', email: 'someone@example.com',
    })).toEqual({ name: 'Ombachi Enock', location: 'Nairobi' });
  });

  it('shows the country for people outside Kenya', () => {
    expect(resolveIdentity({
      profileName: '', metaName: 'Jane', metaCounty: 'International (Outside Kenya)', metaCountry: 'Uganda',
    }).location).toBe('Uganda');
  });

  it('falls back to the email name and no location, never "EcoWarrior" or "Kenya"', () => {
    expect(resolveIdentity({ profileName: 'EcoWarrior', profileLocation: 'Kenya', email: 'wanjiku@example.com' }))
      .toEqual({ name: 'wanjiku', location: '' });
  });
});

describe('Climate Academy schools', () => {
  it('lists Schools A to E as the course categories', () => {
    expect(SCHOOLS.map((s) => s.letter)).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(COURSE_CATEGORIES).toEqual([
      'School of Climate Literacy and Action',
      'School of Climate and Planetary Health',
      'School of Climate Education and Leadership',
      'School of Climate Policy and Governance',
      'School of Green Enterprise and ESG',
    ]);
  });

  it('links a school to its courses', () => {
    const url = courseCategoryUrl('School of Green Enterprise and ESG');
    expect(new URL(url, 'https://x.test').searchParams.get('category')).toBe('School of Green Enterprise and ESG');
  });
});
