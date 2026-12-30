import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useApp } from '@/context/AppContext';
import { toast } from 'sonner';
import { cleanPhone, type DeliveryDetails } from '@/lib/shopCatalog';

export interface PurchaseResult {
  success: boolean;
  transactionId: string;
  cashPaid: number;
  isPending: boolean;
}

/** One order: either an EcoMarket product or an EcoMerch item. Prices are set by the server. */
export interface PurchaseRequest {
  productId?: string;
  merchId?: string;
  quantity?: number;
  phoneNumber: string;
  couponCode?: string;
  delivery?: DeliveryDetails;
}

/** The checkout's own explanation when it refuses an order, instead of a generic failure. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function refusalReason(error: any): Promise<string> {
  try {
    const body = await error?.context?.json?.();
    if (typeof body?.error === 'string' && body.error) return body.error;
  } catch {
    /* no readable body */
  }
  return error?.message || 'Purchase failed';
}

export function usePurchase() {
  const { refreshUser } = useApp();
  const [isProcessing, setIsProcessing] = useState(false);

  const processPurchase = async (request: PurchaseRequest): Promise<PurchaseResult | null> => {
    setIsProcessing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Please sign in to complete your purchase');
      const { data, error } = await supabase.functions.invoke('process-purchase', {
        body: {
          productId: request.productId,
          merchId: request.merchId,
          quantity: request.merchId ? request.quantity ?? 1 : undefined,
          phoneNumber: cleanPhone(request.phoneNumber),
          couponCode: request.couponCode?.trim() || undefined,
          delivery: request.delivery,
        },
      });
      if (error) throw new Error(await refusalReason(error));
      if (!data?.success) throw new Error(data?.error || 'Purchase failed');
      return {
        success: true,
        transactionId: data.transactionId || data.transaction?.id,
        cashPaid: data.cashPaid,
        isPending: data.isPending || false,
      };
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Purchase failed');
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  /** Returns { status: 'verified' | 'pending' | 'failed', receipt? } */
  const verifyPayment = async (transactionId: string, action?: 'cancel') => {
    try {
      const { data, error } = await supabase.functions.invoke('verify-payment', {
        body: { transactionId, action },
      });
      if (error) throw error;
      if (data?.status === 'verified') await refreshUser();
      return data as { status: string; receipt?: string };
    } catch {
      return { status: 'pending' };
    }
  };

  return { processPurchase, verifyPayment, isProcessing };
}
