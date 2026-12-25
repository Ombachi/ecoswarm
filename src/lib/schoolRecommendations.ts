import { schoolLetter } from '@/lib/courseCategories';

/** Words that tie a shop item to what each school teaches. */
const SCHOOL_KEYWORDS: Record<string, string[]> = {
  A: ['reusable', 'bottle', 'bag', 'tote', 'seed', 'tree', 'solar', 'cookstove', 'jiko', 'recycled', 'upcycled', 'kit', 'compost'],
  B: ['water', 'filter', 'organic', 'health', 'food', 'garden', 'seed', 'soap', 'natural', 'cookstove', 'clean', 'herbal'],
  C: ['notebook', 'book', 'journal', 'pen', 'poster', 'kit', 'tee', 't-shirt', 'hoodie', 'apparel', 'cap', 'tote', 'teaching'],
  D: ['notebook', 'journal', 'book', 'pen', 'tote', 'tee', 't-shirt', 'hoodie', 'apparel', 'cap', 'badge', 'advocacy'],
  E: ['notebook', 'journal', 'executive', 'office', 'business', 'solar', 'recycled', 'upcycled', 'laptop', 'bottle', 'packaging', 'kit'],
};

export interface Recommendable {
  name: string;
  description?: string | null;
  category?: string | null;
}

const relevance = (item: Recommendable, keywords: string[]) => {
  const text = `${item.name} ${item.description ?? ''} ${item.category ?? ''}`.toLowerCase();
  return keywords.filter((word) => text.includes(word)).length;
};

/**
 * Picks the shop items to suggest after a course: those that fit the course's
 * school come first, and the list's own order fills any places left.
 */
export function recommendForSchool<T extends Recommendable>(items: T[], category: string | null | undefined, limit: number): T[] {
  const keywords = SCHOOL_KEYWORDS[schoolLetter(category) ?? ''] ?? [];
  return items
    .map((item, index) => ({ item, index, score: relevance(item, keywords) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ item }) => item);
}
