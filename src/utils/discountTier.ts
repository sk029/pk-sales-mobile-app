import type { BrandGradient } from '@/utils/format';

export type DiscountTier = 't1' | 't2' | 't3' | 't4';

/** 1–30% green · 31–50% yellow · 51–60% orange · 60%+ red */
export function discountTier(pct: number | null | undefined): DiscountTier | null {
    if (pct == null || !Number.isFinite(pct) || pct <= 0) {
        return null;
    }

    if (pct <= 30) {
        return 't1';
    }

    if (pct <= 50) {
        return 't2';
    }

    if (pct <= 60) {
        return 't3';
    }

    return 't4';
}

const TIER_GRADIENTS: Record<DiscountTier, BrandGradient> = {
    t1: { colors: ['#065F46', '#10B981', '#6EE7B7'], locations: [0, 0.55, 1] },
    t2: { colors: ['#713F12', '#CA8A04', '#FACC15'], locations: [0, 0.55, 1] },
    t3: { colors: ['#9A3412', '#F59E0B', '#FCD34D'], locations: [0, 0.55, 1] },
    t4: { colors: ['#7F1D1D', '#EF4444', '#FB7185'], locations: [0, 0.55, 1] },
};

export function tierGradient(tier: DiscountTier): BrandGradient {
    return TIER_GRADIENTS[tier];
}
