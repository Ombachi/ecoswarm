/** One shop: EcoMarket products and EcoMerch items share a catalogue and a checkout. */

export const MERCH_CATEGORY = 'merch';
export const MERCH_LABEL = 'EcoMerch & Swarm Kits';
/** EcoSwarm dispatch line, shown on items EcoSwarm sells itself. */
export const DISPATCH_PHONE = '0729304337';

export type ShopKind = 'product' | 'merch';

export interface ShopItem {
  kind: ShopKind;
  id: string;
  user_id: string;
  org_name: string;
  product_name: string;
  category: string;
  description: string;
  media_url?: string | null;
  media_type?: string | null;
  media_urls?: { url: string; type: string }[];
  badges: string[];
  price: number;
  contact_phone: string;
  location?: string;
  created_at: string;
  /** Units left; only EcoMerch items track stock. */
  stock?: number;
}

export interface DeliveryDetails {
  fullName: string;
  address: string;
  town: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PHONE_RE = /^(0[17]\d{8}|254[17]\d{8})$/;
export const MAX_QUANTITY = 20;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function fromProductRow(p: any): ShopItem {
  return {
    ...p,
    kind: 'product',
    description: p.description || '',
    price: Number(p.price) || 0,
    badges: p.badges || [],
    media_urls: Array.isArray(p.media_urls) ? p.media_urls : [],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function fromMerchRow(m: any): ShopItem {
  return {
    kind: 'merch',
    id: m.id,
    user_id: '',
    org_name: 'EcoSwarm',
    product_name: m.name,
    category: MERCH_LABEL,
    description: m.description || '',
    media_url: m.image_url || null,
    media_type: m.image_url ? 'image' : null,
    media_urls: [],
    badges: [],
    price: Number(m.price) || 0,
    contact_phone: DISPATCH_PHONE,
    created_at: m.created_at || '',
    stock: Number(m.stock) || 0,
  };
}

/** Value of the `buy` link parameter: a product id, or `merch:<id>` for an EcoMerch item. */
export function buyKey(item: Pick<ShopItem, 'kind' | 'id'>): string {
  return item.kind === 'merch' ? `merch:${item.id}` : item.id;
}

export function parseBuyKey(value: string | null | undefined): { kind: ShopKind; id: string } | null {
  if (!value) return null;
  const isMerch = value.startsWith('merch:');
  const id = isMerch ? value.slice('merch:'.length) : value;
  if (!UUID_RE.test(id)) return null;
  return { kind: isMerch ? 'merch' : 'product', id };
}

/** Link into the shop, optionally to one category or straight to an item's checkout. */
export function shopPath(opts: { category?: string; buy?: Pick<ShopItem, 'kind' | 'id'> } = {}): string {
  const params = new URLSearchParams();
  if (opts.category) params.set('category', opts.category);
  if (opts.buy) params.set('buy', buyKey(opts.buy));
  const qs = params.toString();
  return qs ? `/ecomarket?${qs}` : '/ecomarket';
}

/** '' shows everything, 'merch' the EcoMerch items, anything else that product category. */
export function inShopCategory(item: Pick<ShopItem, 'kind' | 'category'>, categoryId: string): boolean {
  if (!categoryId) return true;
  if (categoryId === MERCH_CATEGORY) return item.kind === 'merch';
  return item.kind === 'product' && item.category === categoryId;
}

export function matchesShopSearch(item: Pick<ShopItem, 'product_name' | 'description' | 'org_name'>, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return `${item.product_name} ${item.description} ${item.org_name}`.toLowerCase().includes(q);
}

export function isSoldOut(item: Pick<ShopItem, 'kind' | 'stock'>): boolean {
  return item.kind === 'merch' && (item.stock ?? 0) <= 0;
}

export function cleanPhone(phone: string): string {
  return phone.replace(/[\s+]/g, '');
}

/** What stops this order from being sent, in the buyer's words; null when it can go. */
export function checkoutProblem(input: {
  item: Pick<ShopItem, 'kind' | 'stock'>;
  quantity: number;
  phone: string;
  delivery: DeliveryDetails;
}): string | null {
  const { item, quantity, phone, delivery } = input;
  if (item.kind === 'merch') {
    const stock = item.stock ?? 0;
    if (stock <= 0) return 'This item is out of stock';
    if (!Number.isInteger(quantity) || quantity < 1) return 'Choose at least one item';
    if (quantity > stock) return `Only ${stock} left in stock`;
    if (quantity > MAX_QUANTITY) return `You can order up to ${MAX_QUANTITY} at a time`;
    if (delivery.fullName.trim().length < 2) return 'Enter the name of the person receiving the order';
    if (delivery.address.trim().length < 3) return 'Enter a delivery address';
    if (delivery.town.trim().length < 2) return 'Enter your town or city';
  }
  if (!PHONE_RE.test(cleanPhone(phone))) return 'Enter a valid M-Pesa number, e.g. 0712345678';
  return null;
}
