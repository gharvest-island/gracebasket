import { useEffect, useState, useRef } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { CampaignData } from '../types';

export const CAMPAIGN_DEFAULTS: CampaignData = {
  fundraisingTarget: 3_000_000,
  amountContributed: 60_000,
  costPerBasket: 30_000,
};

export const CAMPAIGN_STORAGE_KEY = 'grace_basket_campaign_data';
export const CAMPAIGN_EVENT_KEY = 'grace_basket_campaign_update';
export const CAMPAIGN_DOC_PATH = ['campaign', 'graceBasket2026'] as const;

/** Coerce a field to a positive finite number, else fall back. */
function toPositiveNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Same as above but allows zero (e.g. nothing contributed yet). */
function toNonNegativeNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : fallback;
}

/** Retrieve locally cached campaign data if available */
export function getLocalCampaignData(): CampaignData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      fundraisingTarget: toPositiveNumber(parsed.fundraisingTarget, CAMPAIGN_DEFAULTS.fundraisingTarget),
      amountContributed: toNonNegativeNumber(parsed.amountContributed, CAMPAIGN_DEFAULTS.amountContributed),
      costPerBasket: toPositiveNumber(parsed.costPerBasket, CAMPAIGN_DEFAULTS.costPerBasket),
    };
  } catch {
    return null;
  }
}

export interface UpdateCampaignResult {
  success: boolean;
  savedToCloud: boolean;
  cloudError?: string;
  data: CampaignData;
}

/**
 * Updates the campaign data:
 * 1. Persists locally in localStorage & notifies all open tabs
 * 2. Persists to backend server (/api/campaign)
 * 3. Attempts to update Firebase Firestore
 */
export async function updateCampaign(data: Partial<CampaignData>): Promise<UpdateCampaignResult> {
  const current = getLocalCampaignData() || CAMPAIGN_DEFAULTS;
  const updated: CampaignData = {
    fundraisingTarget: toPositiveNumber(data.fundraisingTarget, current.fundraisingTarget),
    amountContributed: toNonNegativeNumber(data.amountContributed, current.amountContributed),
    costPerBasket: toPositiveNumber(data.costPerBasket, current.costPerBasket),
  };

  // 1. Local storage & window event
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify({ ...updated, updatedAt: Date.now() }));
      window.dispatchEvent(new CustomEvent(CAMPAIGN_EVENT_KEY, { detail: updated }));
    } catch {
      // ignore
    }
  }

  // 2. Server API persistence
  try {
    await fetch('/api/campaign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
  } catch {
    // ignore server API failures (e.g. pure static deployment)
  }

  // 3. Firebase Firestore update attempt
  let savedToCloud = false;
  let cloudError: string | undefined;

  try {
    const ref = doc(db, ...CAMPAIGN_DOC_PATH);
    await setDoc(ref, updated, { merge: true });
    savedToCloud = true;
  } catch (err: unknown) {
    const errObj = err as { code?: string; message?: string };
    cloudError = errObj?.message || 'Permission denied in Firestore rules';
  }

  return {
    success: true,
    savedToCloud,
    cloudError,
    data: updated,
  };
}

export interface CampaignState {
  data: CampaignData;
  loading: boolean;
}

/**
 * Live subscription to campaign data:
 * Combines local storage, server API, and Firebase Firestore.
 */
export function useCampaign(): CampaignState {
  const localInitial = getLocalCampaignData();
  const [data, setData] = useState<CampaignData>(localInitial || CAMPAIGN_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const hasLocalOverride = useRef(Boolean(localInitial));

  useEffect(() => {
    // 1. Fetch from server API if no local cache yet
    if (!localInitial) {
      fetch('/api/campaign')
        .then((res) => (res.ok ? res.json() : null))
        .then((serverData) => {
          if (serverData && typeof serverData === 'object') {
            const formatted: CampaignData = {
              fundraisingTarget: toPositiveNumber(serverData.fundraisingTarget, CAMPAIGN_DEFAULTS.fundraisingTarget),
              amountContributed: toNonNegativeNumber(serverData.amountContributed, CAMPAIGN_DEFAULTS.amountContributed),
              costPerBasket: toPositiveNumber(serverData.costPerBasket, CAMPAIGN_DEFAULTS.costPerBasket),
            };
            setData(formatted);
            setLoading(false);
          }
        })
        .catch(() => {});
    } else {
      setLoading(false);
    }

    // 2. Listen to local/tab update events
    const handleLocalUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<CampaignData>;
      if (customEvent.detail) {
        hasLocalOverride.current = true;
        setData(customEvent.detail);
        setLoading(false);
      }
    };

    window.addEventListener(CAMPAIGN_EVENT_KEY, handleLocalUpdate);
    window.addEventListener('storage', (e) => {
      if (e.key === CAMPAIGN_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setData({
            fundraisingTarget: toPositiveNumber(parsed.fundraisingTarget, CAMPAIGN_DEFAULTS.fundraisingTarget),
            amountContributed: toNonNegativeNumber(parsed.amountContributed, CAMPAIGN_DEFAULTS.amountContributed),
            costPerBasket: toPositiveNumber(parsed.costPerBasket, CAMPAIGN_DEFAULTS.costPerBasket),
          });
          setLoading(false);
        } catch {
          // ignore
        }
      }
    });

    // 3. Listen to Firebase Firestore in real time
    const ref = doc(db, ...CAMPAIGN_DOC_PATH);
    const unsubscribeFirestore = onSnapshot(
      ref,
      (snapshot) => {
        const raw = snapshot.data();
        if (raw) {
          const cloudValues: CampaignData = {
            fundraisingTarget: toPositiveNumber(raw.fundraisingTarget, CAMPAIGN_DEFAULTS.fundraisingTarget),
            amountContributed: toNonNegativeNumber(raw.amountContributed, CAMPAIGN_DEFAULTS.amountContributed),
            costPerBasket: toPositiveNumber(raw.costPerBasket, CAMPAIGN_DEFAULTS.costPerBasket),
          };

          // If local override is not active or matches cloud, accept cloud
          if (!hasLocalOverride.current) {
            setData(cloudValues);
          }
        }
        setLoading(false);
      },
      (error) => {
        console.warn('Firebase Firestore read notice:', error.message);
        setLoading(false);
      },
    );

    return () => {
      window.removeEventListener(CAMPAIGN_EVENT_KEY, handleLocalUpdate);
      unsubscribeFirestore();
    };
  }, []);

  return { data, loading };
}
