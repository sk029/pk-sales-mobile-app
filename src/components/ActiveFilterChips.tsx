import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import type { SalesSort } from '@/api/endpoints';
import type { Brand, Branch, City } from '@/api/types';
import { useBankCardsQuery, useBanksQuery } from '@/hooks/useApi';
import { getDefaultSort, type SalesFiltersPage, type SalesFiltersState } from '@/hooks/useSalesFilters';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, type AppColors } from '@/theme';

interface ActiveFilterChipsProps {
    filters: SalesFiltersState;
    brands: Brand[];
    cities: City[];
    branches: Branch[];
    page?: SalesFiltersPage;
    onRemove: (key: keyof SalesFiltersState) => void;
    onRemoveBrand: (brandId: string) => void;
    onClearAll: () => void;
}

const sortLabels: Record<SalesSort, string> = {
    popular: 'Most popular',
    latest: 'Latest',
    ending_soon: 'Ending soon',
    discount: 'Biggest discount',
};

export function ActiveFilterChips({
    filters,
    brands,
    cities,
    branches,
    page = 'home',
    onRemove,
    onRemoveBrand,
    onClearAll,
}: ActiveFilterChipsProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const banksQuery = useBanksQuery();
    const bankCardsQuery = useBankCardsQuery(filters.bankId ?? undefined);
    const chips: { key: string; label: string; onRemove: () => void }[] = [];

    if (page !== 'brand-sales') {
        filters.brandIds.forEach((brandId) => {
            const brand = brands.find((item) => item.id === brandId);
            chips.push({
                key: `brand-${brandId}`,
                label: brand?.name ?? 'Brand',
                onRemove: () => onRemoveBrand(brandId),
            });
        });
    }

    if (filters.category) {
        chips.push({ key: 'category', label: filters.category, onRemove: () => onRemove('category') });
    }

    if (filters.cityId) {
        const city = cities.find((item) => item.id === filters.cityId);
        chips.push({
            key: 'city',
            label: city?.name ?? 'City',
            onRemove: () => onRemove('cityId'),
        });
    }

    if (page !== 'brands' && filters.branchId) {
        const branch = branches.find((item) => item.id === filters.branchId);
        chips.push({
            key: 'branch',
            label: branch?.name ?? 'Branch',
            onRemove: () => onRemove('branchId'),
        });
    }

    if (filters.search.trim()) {
        chips.push({
            key: 'search',
            label: `"${filters.search.trim()}"`,
            onRemove: () => onRemove('search'),
        });
    }

    if (page !== 'brands' && filters.sort !== getDefaultSort(page)) {
        chips.push({
            key: 'sort',
            label: sortLabels[filters.sort],
            onRemove: () => onRemove('sort'),
        });
    }

    if (filters.favoritedOnly) {
        chips.push({
            key: 'following',
            label: 'Following',
            onRemove: () => onRemove('favoritedOnly'),
        });
    }

    if (page !== 'nearby' && page !== 'brands' && filters.nearMe) {
        chips.push({ key: 'near', label: 'Near me', onRemove: () => onRemove('nearMe') });
    }

    if (filters.hasCardOffers) {
        chips.push({
            key: 'has-card-offers',
            label: 'Has card offers',
            onRemove: () => onRemove('hasCardOffers'),
        });
    }

    if (filters.bankId) {
        const bank = banksQuery.data?.find((item) => item.id === filters.bankId);
        chips.push({
            key: 'card-bank',
            label: bank?.short_code ?? bank?.name ?? 'Bank',
            onRemove: () => onRemove('bankId'),
        });
    }

    if (filters.bankCardId) {
        const card = bankCardsQuery.data?.find((item) => item.id === filters.bankCardId);
        chips.push({
            key: 'card',
            label: card?.name ?? 'Card',
            onRemove: () => onRemove('bankCardId'),
        });
    }

    if (filters.cardKind) {
        chips.push({
            key: 'card-kind',
            label: filters.cardKind === 'credit' ? 'Credit cards' : 'Debit cards',
            onRemove: () => onRemove('cardKind'),
        });
    }

    if (filters.ownedCardsOnly) {
        chips.push({
            key: 'my-cards',
            label: 'My cards',
            onRemove: () => onRemove('ownedCardsOnly'),
        });
    }

    if (chips.length === 0) {
        return null;
    }

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
            style={styles.container}
        >
            {chips.map((chip) => (
                <Pressable key={chip.key} style={styles.chip} onPress={chip.onRemove}>
                    <Text style={styles.chipText}>{chip.label}</Text>
                    <Text style={styles.chipClose}>×</Text>
                </Pressable>
            ))}
            <Pressable style={styles.clearChip} onPress={onClearAll}>
                <Text style={styles.clearText}>Clear all</Text>
            </Pressable>
        </ScrollView>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        container: {
            marginBottom: spacing.md,
        },
        row: {
            gap: spacing.sm,
            paddingRight: spacing.lg,
        },
        chip: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.xs,
            backgroundColor: 'rgba(255, 77, 141, 0.1)',
            borderWidth: 1,
            borderColor: 'rgba(255, 77, 141, 0.35)',
            borderRadius: radius.full,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
        },
        chipText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.limeTxt,
        },
        chipClose: {
            fontSize: 16,
            color: colors.limeTxt,
            lineHeight: 16,
        },
        clearChip: {
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            justifyContent: 'center',
        },
        clearText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.textMuted,
        },
    });
}
