import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Brand } from '@/api/types';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing } from '@/theme';

interface BrandMultiSelectProps {
    brands: Brand[];
    selectedIds: string[];
    onChange: (brandIds: string[]) => void;
    isLoading?: boolean;
}

export function BrandMultiSelect({
    brands,
    selectedIds,
    onChange,
    isLoading = false,
}: BrandMultiSelectProps) {
    const { colors } = useTheme();
    const [brandSearch, setBrandSearch] = useState('');
    const styles = useMemo(() => createStyles(colors), [colors]);

    const brandsById = useMemo(() => new Map(brands.map((brand) => [brand.id, brand])), [brands]);

    const selectedBrands = useMemo(
        () =>
            selectedIds
                .map((id) => brandsById.get(id))
                .filter((brand): brand is Brand => brand !== undefined),
        [brandsById, selectedIds],
    );

    const filteredBrands = useMemo(() => {
        const needle = brandSearch.trim().toLowerCase();

        if (!needle) {
            return brands;
        }

        return brands.filter((brand) => brand.name.toLowerCase().includes(needle));
    }, [brandSearch, brands]);

    const toggleBrand = (brandId: string) => {
        if (selectedIds.includes(brandId)) {
            onChange(selectedIds.filter((id) => id !== brandId));

            return;
        }

        onChange([...selectedIds, brandId]);
    };

    return (
        <View style={styles.wrap}>
            <View style={styles.labelRow}>
                <Text style={styles.label}>Brands</Text>
                {selectedIds.length > 0 ? (
                    <Pressable onPress={() => onChange([])}>
                        <Text style={styles.clearLink}>Clear brands</Text>
                    </Pressable>
                ) : null}
            </View>

            {selectedIds.length > 0 ? (
                <View style={styles.selectedBlock}>
                    <Text style={styles.selectedCount}>
                        {selectedIds.length} brand{selectedIds.length === 1 ? '' : 's'} selected
                    </Text>
                    <View style={styles.chipRow}>
                        {selectedBrands.map((brand) => (
                            <Pressable
                                key={brand.id}
                                style={styles.selectedChip}
                                onPress={() => onChange(selectedIds.filter((id) => id !== brand.id))}
                            >
                                <Text style={styles.selectedChipText}>{brand.name}</Text>
                                <Text style={styles.selectedChipText}>×</Text>
                            </Pressable>
                        ))}
                    </View>
                </View>
            ) : null}

            <TextInput
                value={brandSearch}
                onChangeText={setBrandSearch}
                placeholder="Search brands..."
                placeholderTextColor={colors.textLight}
                style={styles.input}
            />

            <ScrollView style={styles.list} nestedScrollEnabled keyboardShouldPersistTaps="handled">
                {isLoading ? (
                    <Text style={styles.muted}>Loading brands...</Text>
                ) : filteredBrands.length > 0 ? (
                    filteredBrands.map((brand) => {
                        const checked = selectedIds.includes(brand.id);

                        return (
                            <Pressable
                                key={brand.id}
                                style={styles.row}
                                onPress={() => toggleBrand(brand.id)}
                            >
                                <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                                    {checked ? <Text style={styles.checkMark}>✓</Text> : null}
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={styles.brandName} numberOfLines={1}>
                                        {brand.name}
                                    </Text>
                                    <Text style={styles.brandCategory} numberOfLines={1}>
                                        {brand.category}
                                    </Text>
                                </View>
                            </Pressable>
                        );
                    })
                ) : (
                    <Text style={styles.muted}>
                        {brands.length > 0 ? 'No brands match your search.' : 'No brands available.'}
                    </Text>
                )}
            </ScrollView>
        </View>
    );
}

function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
    return StyleSheet.create({
        wrap: {
            gap: spacing.sm,
        },
        labelRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        label: {
            fontSize: 11.5,
            fontWeight: '700',
            color: colors.textLight,
            textTransform: 'uppercase',
            letterSpacing: 0.6,
        },
        clearLink: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.limeTxt,
        },
        selectedBlock: {
            gap: spacing.sm,
        },
        selectedCount: {
            fontSize: 12,
            color: colors.textMuted,
        },
        chipRow: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: spacing.sm,
        },
        selectedChip: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            backgroundColor: 'rgba(201, 255, 46, 0.12)',
            borderRadius: radius.full,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs,
        },
        selectedChipText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.limeTxt,
        },
        input: {
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
            fontSize: 14,
            color: colors.text,
        },
        list: {
            maxHeight: 192,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            borderRadius: radius.md,
            padding: spacing.sm,
        },
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.sm,
        },
        checkbox: {
            width: 18,
            height: 18,
            borderRadius: 4,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card2,
            alignItems: 'center',
            justifyContent: 'center',
        },
        checkboxChecked: {
            backgroundColor: colors.lime,
            borderColor: colors.lime,
        },
        checkMark: {
            fontSize: 11,
            fontWeight: '700',
            color: colors.limeInk,
        },
        rowText: {
            flex: 1,
            minWidth: 0,
        },
        brandName: {
            fontSize: 14,
            color: colors.text,
        },
        brandCategory: {
            fontSize: 12,
            color: colors.textMuted,
        },
        muted: {
            fontSize: 14,
            color: colors.textMuted,
            padding: spacing.sm,
        },
    });
}
