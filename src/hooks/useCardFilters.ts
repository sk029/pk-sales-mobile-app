import { useCallback, useState } from 'react';
import type { CardOffersQuery, CardOffersSort } from '@/api/endpoints';

export interface CardFiltersState {
    bankId: number | null;
    bankCardId: number | null;
    cardKind: 'credit' | 'debit' | null;
    category: string | null;
    search: string;
    sort: CardOffersSort;
    ownedOnly: boolean;
    watchlistOnly: boolean;
}

export const defaultCardFilters: CardFiltersState = {
    bankId: null,
    bankCardId: null,
    cardKind: null,
    category: null,
    search: '',
    sort: 'latest',
    ownedOnly: false,
    watchlistOnly: false,
};

export function toCardOffersQuery(filters: CardFiltersState): Omit<CardOffersQuery, 'page'> {
    return {
        bank_id: filters.bankId ?? undefined,
        bank_card_id: filters.bankCardId ?? undefined,
        card_kind: filters.cardKind ?? undefined,
        category: filters.category ?? undefined,
        search: filters.search.trim() || undefined,
        sort: filters.sort,
        owned_only: filters.ownedOnly || undefined,
        followed_only: filters.watchlistOnly || undefined,
        per_page: 15,
    };
}

function countCardFilters(filters: CardFiltersState): number {
    let count = 0;

    if (filters.bankId) count += 1;
    if (filters.bankCardId) count += 1;
    if (filters.cardKind) count += 1;
    if (filters.category) count += 1;
    if (filters.search.trim()) count += 1;
    if (filters.sort !== 'latest') count += 1;
    if (filters.ownedOnly) count += 1;
    if (filters.watchlistOnly) count += 1;

    return count;
}

export function useCardFilters() {
    const [applied, setApplied] = useState<CardFiltersState>(defaultCardFilters);
    const [draft, setDraft] = useState<CardFiltersState>(defaultCardFilters);
    const [sheetOpen, setSheetOpen] = useState(false);

    const openSheet = useCallback(() => {
        setDraft(applied);
        setSheetOpen(true);
    }, [applied]);

    const closeSheet = useCallback(() => {
        setSheetOpen(false);
    }, []);

    const updateDraft = useCallback((patch: Partial<CardFiltersState>) => {
        setDraft((current) => {
            const next = { ...current, ...patch };

            if ('bankId' in patch) {
                next.bankCardId = null;
            }

            return next;
        });
    }, []);

    const applyFilters = useCallback((nextFilters: CardFiltersState) => {
        setApplied(nextFilters);
        setSheetOpen(false);
    }, []);

    const clearAll = useCallback(() => {
        setApplied(defaultCardFilters);
        setDraft(defaultCardFilters);
    }, []);

    const removeFilter = useCallback((key: keyof CardFiltersState) => {
        setApplied((current) => {
            const next = { ...current };

            switch (key) {
                case 'bankId':
                    next.bankId = null;
                    next.bankCardId = null;
                    break;
                case 'bankCardId':
                    next.bankCardId = null;
                    break;
                case 'cardKind':
                    next.cardKind = null;
                    break;
                case 'category':
                    next.category = null;
                    break;
                case 'search':
                    next.search = '';
                    break;
                case 'sort':
                    next.sort = 'latest';
                    break;
                case 'ownedOnly':
                    next.ownedOnly = false;
                    break;
                case 'watchlistOnly':
                    next.watchlistOnly = false;
                    break;
                default:
                    break;
            }

            return next;
        });
    }, []);

    return {
        applied,
        draft,
        sheetOpen,
        activeCount: countCardFilters(applied),
        openSheet,
        closeSheet,
        updateDraft,
        applyFilters,
        clearAll,
        removeFilter,
    };
}
