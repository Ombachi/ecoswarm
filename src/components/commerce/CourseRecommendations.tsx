import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Shirt } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { recommendForSchool } from '@/lib/schoolRecommendations';
import { MERCH_CATEGORY, shopPath } from '@/lib/shopCatalog';

interface CourseRecommendationsProps {
  /** The finished course's school, used to pick fitting items. */
  category?: string | null;
}

interface Suggestion {
  key: string;
  name: string;
  price: number;
  image: string | null;
  shop: 'EcoMarket' | 'EcoMerch';
  to: string;
}

async function loadShopItems() {
  const [productsRes, merchRes] = await Promise.all([
    supabase
      .from('products')
      .select('id,product_name,description,category,price,media_url')
      .order('created_at', { ascending: false })
      .order('id')
      .limit(40),
    supabase
      .from('merch_products')
      .select('id,name,description,category,price,image_url')
      .eq('is_active', true)
      .gt('stock', 0)
      .order('created_at', { ascending: false })
      .order('id')
      .limit(40),
  ]);
  if (productsRes.error && merchRes.error) throw productsRes.error;
  return { products: productsRes.data ?? [], merch: merchRes.data ?? [] };
}

/** Shop items suggested to a learner who has just finished a course. */
export function CourseRecommendations({ category }: CourseRecommendationsProps) {
  const { data } = useQuery({ queryKey: ['course-recommendations'], queryFn: loadShopItems, staleTime: 5 * 60 * 1000 });
  if (!data) return null;

  const tools = recommendForSchool(
    data.products.map((p) => ({ ...p, name: p.product_name })),
    category,
    2,
  );
  const kits = recommendForSchool(data.merch, category, 2);

  const suggestions: Suggestion[] = [
    ...tools.map((p) => ({
      key: `product-${p.id}`, name: p.product_name, price: p.price, image: p.media_url,
      shop: 'EcoMarket' as const, to: shopPath({ buy: { kind: 'product', id: p.id } }),
    })),
    ...kits.map((m) => ({
      key: `merch-${m.id}`, name: m.name, price: m.price, image: m.image_url,
      shop: 'EcoMerch' as const, to: shopPath({ buy: { kind: 'merch', id: m.id } }),
    })),
  ];
  if (suggestions.length === 0) return null;

  return (
    <section aria-labelledby="course-recommendations-title" className="w-full text-left">
      <h2 id="course-recommendations-title" className="font-bold text-foreground">
        Put your knowledge into practice
      </h2>
      <p className="text-sm text-muted-foreground mt-1 mb-4">
        Tools and kits that go with what you just learned.
      </p>

      <div className="grid grid-cols-2 gap-3">
        {suggestions.map((s) => (
          <Link
            key={s.key}
            to={s.to}
            className="eco-card overflow-hidden no-underline flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="w-full aspect-[4/3] bg-muted">
              {s.image ? (
                <img src={s.image} alt="" loading="lazy" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  {s.shop === 'EcoMerch' ? <Shirt className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
                </div>
              )}
            </div>
            <div className="p-3 flex flex-col flex-1">
              <p className="text-[11px] font-medium text-muted-foreground">{s.shop}</p>
              <h3 className="font-semibold text-sm text-foreground leading-snug line-clamp-2">{s.name}</h3>
              <p className="text-sm font-bold text-primary mt-auto pt-1">KSh {Number(s.price).toLocaleString()}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm font-medium">
        <Link to="/ecomarket" className="text-primary inline-flex items-center gap-1">
          Browse EcoMarket <ArrowRight className="w-4 h-4" />
        </Link>
        <Link to={shopPath({ category: MERCH_CATEGORY })} className="text-primary inline-flex items-center gap-1">
          Browse EcoMerch <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
