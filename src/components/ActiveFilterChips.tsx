import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Brand, Branch, City } from '@/api/types';
import type { SalesFiltersPage, SalesFiltersState } from '@/hooks/useSalesFilters';
import { colors, radius, spacing } from '@/theme';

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

    if (page !== 'brands' && filters.sort !== 'latest') {
        const sortLabel =
            filters.sort === 'ending_soon' ? 'Ending soon' : 'Highest discount';
        chips.push({ key: 'sort', label: sortLabel, onRemove: () => onRemove('sort') });
    }

    if (filters.favoritedOnly) {
        chips.push({
            key: 'following',
            label: 'Following only',
            onRemove: () => onRemove('favoritedOnly'),
        });
    }

    if (page !== 'nearby' && page !== 'brands' && filters.nearMe) {
        chips.push({ key: 'near', label: 'Near me', onRemove: () => onRemove('nearMe') });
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

const styles = StyleSheet.create({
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
        backgroundColor: '#ccfbf1',
        borderRadius: radius.full,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
    },
    chipText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.primaryDark,
    },
    chipClose: {
        fontSize: 16,
        color: colors.primaryDark,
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
