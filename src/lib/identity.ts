export const INTERNATIONAL_COUNTY = 'International (Outside Kenya)';

/** Values older versions stored when the real name or place was not captured. */
const PLACEHOLDER_NAMES = ['ecowarrior', 'activist', 'user'];
const PLACEHOLDER_LOCATIONS = ['kenya'];

const clean = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export const isPlaceholderName = (value: unknown) => {
  const name = clean(value);
  return !name || PLACEHOLDER_NAMES.includes(name.toLowerCase());
};

export const isPlaceholderLocation = (value: unknown) => {
  const location = clean(value);
  return !location || PLACEHOLDER_LOCATIONS.includes(location.toLowerCase());
};

/** The place to show for a county choice: the country for people outside Kenya. */
export const locationFor = (county: unknown, country?: unknown) => {
  const c = clean(county);
  if (c === INTERNATIONAL_COUNTY) return clean(country) || '';
  return c;
};

export interface IdentitySource {
  profileName?: string | null;
  profileLocation?: string | null;
  profileCounty?: string | null;
  metaName?: unknown;
  metaCounty?: unknown;
  metaCountry?: unknown;
  email?: string | null;
}

/**
 * Picks the name and place to show for a signed-in person: what they saved on
 * their profile first, then what they typed at sign-up, then their email name.
 */
export function resolveIdentity(source: IdentitySource): { name: string; location: string } {
  const emailName = clean(source.email).split('@')[0];
  const name = !isPlaceholderName(source.profileName)
    ? clean(source.profileName)
    : !isPlaceholderName(source.metaName)
      ? clean(source.metaName)
      : emailName || 'Member';

  const profileCounty = clean(source.profileCounty);
  const location = !isPlaceholderLocation(source.profileLocation)
    ? clean(source.profileLocation)
    : profileCounty && profileCounty !== INTERNATIONAL_COUNTY
      ? profileCounty
      : locationFor(source.metaCounty, source.metaCountry);

  return { name, location };
}
