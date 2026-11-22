import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { CampaignData } from '../types';

// Fallback values used when Firebase is unreachable or a field is
// missing/invalid, so the tracker always renders something sensible.
export const CAMPAIGN_DEFAULTS: CampaignData = {
  fundraisingTarget: 3_000_000,
  amountContributed: 0,
  costPerBasket: 30_000,
};

const CAMPAIGN_DOC_PATH = ['campaign', 'graceBasket2026'] as const;

/** Coerce a Firestore field to a positive finite number, else fall back. */
function toPositiveNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Same as above but allows zero (e.g. nothing contributed yet). */
function toNonNegativeNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : fallback;
}

export interface CampaignState {
  data: CampaignData;
  loading: boolean;
}

/**
 * Live subscription to the Grace Basket campaign document in Firestore.
 * Any change made in the Firebase console is reflected on the page in
 * real time without a redeploy. Invalid or missing values fall back to
 * CAMPAIGN_DEFAULTS.
 */
export function useCampaign(): CampaignState {
  const [data, setData] = useState<CampaignData>(CAMPAIGN_DEFAULTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ref = doc(db, ...CAMPAIGN_DOC_PATH);
    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        const raw = snapshot.data();
        setData({
          fundraisingTarget: toPositiveNumber(
            raw?.fundraisingTarget,
            CAMPAIGN_DEFAULTS.fundraisingTarget,
          ),
          amountContributed: toNonNegativeNumber(
            raw?.amountContributed,
            CAMPAIGN_DEFAULTS.amountContributed,
          ),
          costPerBasket: toPositiveNumber(
            raw?.costPerBasket,
            CAMPAIGN_DEFAULTS.costPerBasket,
          ),
        });
        setLoading(false);
      },
      (error) => {
        console.error('Failed to load campaign data from Firebase:', error);
        setData(CAMPAIGN_DEFAULTS);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, []);

  return { data, loading };
}
