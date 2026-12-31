import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ShoppingBag, Search, Store } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useShopCatalog } from "@/hooks/useShopCatalog";
import { rememberPostLoginPath } from "@/lib/postLoginPath";
import {
  MERCH_CATEGORY, MERCH_LABEL, inShopCategory, isSoldOut, matchesShopSearch, parseBuyKey, shopPath, type ShopItem,
} from "@/lib/shopCatalog";

const ksh = (n: number) => `KSh ${Number(n).toLocaleString("en-KE")}`;
const keyOf = (item: ShopItem) => `${item.kind}-${item.id}`;

export function PublicMarketScreen() {
  const navigate = useNavigate();
  usePageMeta("EcoMarket", "Shop vetted sustainable products, EcoMerch and Swarm Kits in Kenya. Pay securely with M-Pesa.");
  const { data: items = [], isLoading, isError } = useShopCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const [open, setOpen] = useState<ShopItem | null>(null);

  const cat = searchParams.get("category") || "";
  const update = (change: (params: URLSearchParams) => void) =>
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      change(next);
      return next;
    }, { replace: true });
  const setCat = (id: string) => update((p) => (id ? p.set("category", id) : p.delete("category")));

  // A link straight to one item (?buy=...) opens its details here; checkout needs an account.
  const buyParam = searchParams.get("buy");
  useEffect(() => {
    const wanted = parseBuyKey(buyParam);
    if (!wanted || isLoading) return;
    const match = items.find((i) => i.kind === wanted.kind && i.id === wanted.id);
    if (match) setOpen(match);
    update((p) => p.delete("buy"));
  }, [buyParam, items, isLoading]);

  const cats = useMemo(() => {
    const names = Array.from(new Set(items.filter((i) => i.kind === "product" && i.category).map((i) => i.category)));
    return [
      { id: "", label: "All" },
      ...names.map((n) => ({ id: n, label: n })),
      { id: MERCH_CATEGORY, label: MERCH_LABEL },
    ];
  }, [items]);

  const list = items
    .filter((i) => inShopCategory(i, cat) && matchesShopSearch(i, q))
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : (b.created_at || "").localeCompare(a.created_at || "")));

  // The chosen item is remembered so checkout opens on it right after sign-in or sign-up.
  const buy = (item: ShopItem) => {
    rememberPostLoginPath(shopPath({ buy: item }));
    navigate("/signup");
  };

  const buyLabel = (item: ShopItem) => (isSoldOut(item) ? "Out of stock" : "Buy with M-Pesa");

  return (
    <PublicLayout>
      <section className="border-b border-border/50 bg-muted/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary mb-3"><ShoppingBag className="w-4 h-4" /> EcoMarket</span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">Products that don't cost the planet</h1>
          <p className="text-muted-foreground mt-3 md:text-lg max-w-2xl">Vetted sustainable goods, EcoMerch and Swarm Kits in one shop. Pay securely with M-Pesa.</p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="pl-9" />
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" className="h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="new">Newest</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto hide-scrollbar" role="tablist" aria-label="Product categories">
            {cats.map((c) => (
              <button key={c.id || "all"} role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)}
                className={`px-3 py-1.5 rounded-full text-sm border whitespace-nowrap transition-colors ${cat === c.id ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:text-foreground"}`}>{c.label}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="aspect-square rounded-2xl bg-muted animate-pulse" />)}</div>
        ) : list.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">
              {isError ? "The shop is temporarily unavailable. Please try again shortly."
                : q || cat ? "No items match your search." : "New items are on their way. Check back soon."}
            </p>
            {!isError && (q || cat) && (
              <Button variant="outline" size="sm" className="mt-4" onClick={() => { setQ(""); setCat(""); }}>Clear filters</Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {list.map((p) => (
              <article key={keyOf(p)} className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col transition-shadow hover:shadow-md">
                <button onClick={() => setOpen(p)} aria-label={`View ${p.product_name}`} className="aspect-square bg-muted overflow-hidden">
                  {p.media_url ? <img src={p.media_url} alt={p.product_name} loading="lazy" className="w-full h-full object-cover" /> :
                    <div className="w-full h-full flex items-center justify-center"><Store className="w-10 h-10 text-muted-foreground" /></div>}
                </button>
                <div className="p-3 md:p-4 flex flex-col flex-1">
                  {p.category && <span className="text-[11px] text-muted-foreground mb-1">{p.category}</span>}
                  <h2 className="font-semibold text-sm md:text-base leading-snug line-clamp-2">{p.product_name}</h2>
                  <p className="font-bold text-primary mt-1">{ksh(p.price)}</p>
                  <div className="mt-auto pt-3 grid gap-2 md:grid-cols-2">
                    <Button variant="outline" size="sm" onClick={() => setOpen(p)}>Details</Button>
                    <Button size="sm" disabled={isSoldOut(p)} onClick={() => buy(p)}>{buyLabel(p)}</Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-lg">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle>{open.product_name}</DialogTitle>
                <DialogDescription>{open.kind === "merch" ? MERCH_LABEL : open.org_name ? `Sold by ${open.org_name}` : "EcoMarket"}</DialogDescription>
              </DialogHeader>
              {open.media_url && <img src={open.media_url} alt={open.product_name} className="w-full aspect-[4/3] object-cover rounded-xl" />}
              <p className="text-sm text-muted-foreground whitespace-pre-line max-h-48 overflow-y-auto">{open.description}</p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xl font-black text-primary">{ksh(open.price)}</span>
                <Button disabled={isSoldOut(open)} onClick={() => buy(open)}>{buyLabel(open)}</Button>
              </div>
              <p className="text-xs text-muted-foreground">Create a free account or sign in to check out securely with M-Pesa. We'll bring you straight back to this item.</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PublicLayout>
  );
}
