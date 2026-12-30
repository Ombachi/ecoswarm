import { useState } from 'react';
import { Check, Loader2, Minus, Plus, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { usePurchase } from '@/hooks/usePurchase';
import { checkoutProblem, cleanPhone, MAX_QUANTITY, type ShopItem } from '@/lib/shopCatalog';

export interface StartedPayment {
  transactionId: string;
  phone: string;
  productName: string;
  amount: number;
}

interface CheckoutDialogProps {
  item: ShopItem;
  defaultName?: string;
  onClose: () => void;
  /** The M-Pesa prompt has been sent; the caller shows the waiting screen. */
  onStarted: (payment: StartedPayment) => void;
}

/** The single checkout for everything in the shop. EcoMerch items also ask for quantity and delivery. */
export function CheckoutDialog({ item, defaultName = '', onClose, onStarted }: CheckoutDialogProps) {
  const { processPurchase, isProcessing } = usePurchase();
  const isMerch = item.kind === 'merch';
  const stock = item.stock ?? 0;
  const maxQuantity = Math.max(1, Math.min(stock, MAX_QUANTITY));

  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState(defaultName);
  const [address, setAddress] = useState('');
  const [town, setTown] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [phone, setPhone] = useState('');

  const total = item.price * (isMerch ? quantity : 1);

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    const delivery = { fullName: fullName.trim(), address: address.trim(), town: town.trim() };
    const problem = checkoutProblem({ item, quantity, phone, delivery });
    if (problem) {
      toast.error(problem);
      return;
    }
    const result = await processPurchase({
      ...(isMerch ? { merchId: item.id, quantity, delivery } : { productId: item.id }),
      phoneNumber: phone,
      couponCode,
    });
    if (!result) return;
    onStarted({
      transactionId: result.transactionId,
      phone: cleanPhone(phone),
      productName: isMerch && quantity > 1 ? `${item.product_name} × ${quantity}` : item.product_name,
      amount: result.cashPaid,
    });
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !isProcessing) onClose(); }}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Checkout</DialogTitle>
          <DialogDescription>{item.product_name}</DialogDescription>
        </DialogHeader>

        <form onSubmit={pay} className="space-y-4" noValidate>
          {isMerch && (
            <>
              <div className="flex items-center justify-between rounded-xl bg-muted/50 p-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Quantity</p>
                  <p className="text-xs text-muted-foreground">{stock} in stock</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button type="button" variant="outline" size="icon" aria-label="Decrease quantity"
                    disabled={quantity <= 1} onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-6 text-center font-bold tabular-nums" aria-live="polite">{quantity}</span>
                  <Button type="button" variant="outline" size="icon" aria-label="Increase quantity"
                    disabled={quantity >= maxQuantity} onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <fieldset className="space-y-3">
                <legend className="flex items-center gap-2 text-sm font-semibold text-foreground mb-2">
                  <Truck className="w-4 h-4 text-primary" /> Delivery details
                </legend>
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-name">Full name</Label>
                  <Input id="checkout-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-address">Delivery address</Label>
                  <Textarea id="checkout-address" value={address} onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, building or pickup point" maxLength={200} rows={2} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-town">Town / City</Label>
                  <Input id="checkout-town" value={town} onChange={(e) => setTown(e.target.value)} placeholder="Nairobi" maxLength={80} />
                </div>
              </fieldset>
            </>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="checkout-coupon">Promo code (optional)</Label>
            <Input id="checkout-coupon" value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="e.g. WORLDENVDAY" className="uppercase" maxLength={40} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="checkout-phone">M-Pesa phone number</Label>
            <Input id="checkout-phone" type="tel" inputMode="numeric" autoComplete="tel" value={phone}
              onChange={(e) => setPhone(e.target.value)} placeholder="0712345678" />
            <p className="text-xs text-muted-foreground">You will get a payment prompt on this number.</p>
          </div>

          <div className="rounded-xl bg-muted/50 p-3 text-sm space-y-1.5">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">
                {item.product_name}{isMerch ? ` × ${quantity}` : ''}
              </span>
              <span className="font-semibold text-foreground whitespace-nowrap">KSh {total.toLocaleString()}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Paid in full via M-Pesa. A promo code discount is applied at payment. Delivery is arranged once payment is confirmed.
            </p>
          </div>

          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1" disabled={isProcessing} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={isProcessing}>
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Pay KSh {total.toLocaleString()}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
