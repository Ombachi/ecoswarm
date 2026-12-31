import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { fromMerchRow, fromProductRow, type ShopItem } from '@/lib/shopCatalog';

export const MERCH_QUERY_KEY = ['shop', 'merch'] as const;

/** Active EcoMerch items. An unavailable merch table leaves the rest of the shop working. */
async function fetchMerchItems(): Promise<ShopItem[]> {
  const { data, error } = await supabase
    .from('merch_products')
    .select('id,name,description,image_url,price,stock,created_at')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .order('id');
  if (error) {
    console.error('Could not load EcoMerch items:', error.message);
    return [];
  }
  return (data || []).map(fromMerchRow);
}

async function fetchProductItems(): Promise<ShopItem[]> {
  const { data, error } = await supabase
    .from('products')
    .select('id,user_id,org_name,product_name,category,description,media_url,media_type,media_urls,badges,price,contact_phone,created_at')
    .order('created_at', { ascending: false })
    .order('id')
    .limit(200);
  if (error) throw error;
  return (data || []).map(fromProductRow);
}

/** EcoMerch items on their own, for a screen that already loads products. */
export function useMerchItems() {
  return useQuery({ queryKey: MERCH_QUERY_KEY, queryFn: fetchMerchItems, staleTime: 60_000 });
}

/** The whole shop for visitors: products and EcoMerch items in one list. */
export function useShopCatalog() {
  return useQuery({
    queryKey: ['shop', 'catalog'],
    queryFn: async () => {
      const [products, merch] = await Promise.all([fetchProductItems(), fetchMerchItems()]);
      return [...products, ...merch];
    },
    staleTime: 60_000,
  });
}
