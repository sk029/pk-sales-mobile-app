import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import type { Brand, Branch, City } from '@/api/types';
import type { SalesSort } from '@/api/endpoints';
import type { SalesFiltersPage, SalesFiltersState } from '@/hooks/useSalesFilters';
import { useAuth } from '@/auth/AuthContext';
import { BrandMultiSelect } from '@/components/BrandMultiSelect';
import { CitySelect } from '@/components/CitySelect';
import { useCategoriesQuery } from '@/hooks/useApi';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, type AppColors } from '@/theme';

interface SalesFilterModalProps {
    visible: boolean;
    draft: SalesFiltersState;
    page?: SalesFiltersPage;
    brands: Brand[];
    cities: City[];
    branches: Branch[];
    onClose: () => void;
    onUpdate: (patch: Partial<SalesFiltersState>) => void;
    onApply: (filters: SalesFiltersState) => void;
    onClear: () => void;
}

const radiusOptions = [5, 10, 15, 25, 50];

const sortOptions: { value: SalesSort; label: string }[] = [
    { value: 'popular', label: '🔥 Most popular' },
    { value: 'latest', label: '🆕 Latest' },
    { value: 'ending_soon', label: '⚡ Ending soon' },
    { value: 'discount', label: '% Biggest discount' },
];

export function SalesFilterModal({
    visible,
    draft,
    page = 'home',
    brands,
    cities,
    branches,
    onClose,
    onUpdate,
    onApply,
    onClear,
}: SalesFilterModalProps) {
    const router = useRouter();
    const auth = useAuth();
    const geo = useGeolocation();
    const { colors } = useTheme();
    const categoriesQuery = useCategoriesQuery();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const handleApply = async () => {
        if (draft.favoritedOnly && !auth.isAuthenticated) {
            onClose();
            router.push('/login');

            return;
        }

        if (page === 'nearby' || page === 'brands') {
            onApply({
                ...draft,
                nearMe: false,
                latitude: null,
                longitude: null,
            });

            return;
        }

        if (draft.nearMe) {
            const coords = await geo.requestLocation();

            if (!coords) {
                return;
            }

            onApply({
                ...draft,
                latitude: coords.latitude,
                longitude: coords.longitude,
            });

            return;
        }

        onApply({
            ...draft,
            latitude: null,
            longitude: null,
        });
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
            <View style={styles.container}>
                <View style={styles.handleWrap}>
                    <View style={styles.handle} />
                </View>
                <View style={styles.header}>
                    <Text style={styles.title}>Filters</Text>
                    <Pressable onPress={onClose}>
                        <Text style={styles.close}>Close</Text>
                    </Pressable>
                </View>

                <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
                    <Text style={styles.label}>Search</Text>
                    <TextInput
                        value={draft.search}
                        onChangeText={(search) => onUpdate({ search })}
                        placeholder={
                            page === 'brands' ? 'Search brands or categories...' : 'Search sale text...'
                        }
                        style={styles.input}
                        placeholderTextColor={colors.textLight}
                    />

                    {page !== 'brand-sales' ? (
                        <BrandMultiSelect
                            brands={brands}
                            selectedIds={draft.brandIds}
                            onChange={(brandIds) => onUpdate({ brandIds, branchId: null })}
                        />
                    ) : null}

                    {page !== 'brands' ? (
                        <>
                            <Text style={styles.label}>Sort by</Text>
                            <View style={styles.optionRow}>
                                {sortOptions.map((option) => (
                                    <Pressable
                                        key={option.value}
                                        style={[
                                            styles.optionChip,
                                            draft.sort === option.value && styles.optionChipActive,
                                        ]}
                                        onPress={() => onUpdate({ sort: option.value })}
                                    >
                                        <Text
                                            style={[
                                                styles.optionText,
                                                draft.sort === option.value && styles.optionTextActive,
                                            ]}
                                        >
                                            {option.label}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </>
                    ) : null}

                    <Text style={styles.label}>Category</Text>
                    <View style={styles.optionRow}>
                        <Pressable
                            style={[styles.optionChip, !draft.category && styles.optionChipActive]}
                            onPress={() => onUpdate({ category: null })}
                        >
                            <Text style={[styles.optionText, !draft.category && styles.optionTextActive]}>
                                All categories
                            </Text>
                        </Pressable>
                        {(categoriesQuery.data ?? []).map((category) => (
                            <Pressable
                                key={category}
                                style={[
                                    styles.optionChip,
                                    draft.category === category && styles.optionChipActive,
                                ]}
                                onPress={() => onUpdate({ category })}
                            >
                                <Text
                                    style={[
                                        styles.optionText,
                                        draft.category === category && styles.optionTextActive,
                                    ]}
                                >
                                    {category}
                                </Text>
                            </Pressable>
                        ))}
                    </View>

                    <CitySelect
                        cities={cities}
                        value={draft.cityId}
                        isLoading={false}
                        onChange={(cityId) => onUpdate({ cityId, branchId: null })}
                    />

                    {page !== 'brands' ? (
                        <>
                            <Text style={styles.label}>Branch</Text>
                            <View style={styles.optionRow}>
                                <Pressable
                                    style={[
                                        styles.optionChip,
                                        !draft.branchId && styles.optionChipActive,
                                        draft.brandIds.length === 0 && !draft.cityId && styles.optionDisabled,
                                    ]}
                                    disabled={draft.brandIds.length === 0 && !draft.cityId}
                                    onPress={() => onUpdate({ branchId: null })}
                                >
                                    <Text
                                        style={[
                                            styles.optionText,
                                            !draft.branchId && styles.optionTextActive,
                                        ]}
                                    >
                                        {draft.brandIds.length === 0 && !draft.cityId
                                            ? 'Select brand or city first'
                                            : 'All branches'}
                                    </Text>
                                </Pressable>
                                {branches.map((branch) => (
                                    <Pressable
                                        key={branch.id}
                                        style={[
                                            styles.optionChip,
                                            draft.branchId === branch.id && styles.optionChipActive,
                                        ]}
                                        onPress={() => onUpdate({ branchId: branch.id })}
                                    >
                                        <Text
                                            style={[
                                                styles.optionText,
                                                draft.branchId === branch.id && styles.optionTextActive,
                                            ]}
                                        >
                                            {branch.name}
                                            {branch.city?.name ? ` · ${branch.city.name}` : ''}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </>
                    ) : null}

                    {page === 'nearby' ? (
                        <>
                            <Text style={styles.label}>Search radius</Text>
                            <View style={styles.optionRow}>
                                {radiusOptions.map((radiusKm) => (
                                    <Pressable
                                        key={radiusKm}
                                        style={[
                                            styles.optionChip,
                                            draft.radius === radiusKm && styles.optionChipActive,
                                        ]}
                                        onPress={() => onUpdate({ radius: radiusKm })}
                                    >
                                        <Text
                                            style={[
                                                styles.optionText,
                                                draft.radius === radiusKm && styles.optionTextActive,
                                            ]}
                                        >
                                            {radiusKm} km
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </>
                    ) : null}

                    <View style={styles.togglesCard}>
                        <View style={styles.switchRow}>
                            <View style={styles.switchCopy}>
                                <Text style={styles.switchLabel}>❤️ Following only</Text>
                                <Text style={styles.switchHint}>Sales from brands you follow</Text>
                            </View>
                            <Switch
                                value={draft.favoritedOnly}
                                onValueChange={(favoritedOnly) => onUpdate({ favoritedOnly })}
                                trackColor={{ true: colors.lime, false: colors.border }}
                                thumbColor={colors.white}
                            />
                        </View>

                        {page !== 'nearby' && page !== 'brands' ? (
                            <View style={styles.switchRow}>
                                <View style={styles.switchCopy}>
                                    <Text style={styles.switchLabel}>📍 Near me</Text>
                                    <Text style={styles.switchHint}>
                                        Brands with stores within {draft.radius} km
                                    </Text>
                                </View>
                                <Switch
                                    value={draft.nearMe}
                                    onValueChange={(nearMe) => onUpdate({ nearMe })}
                                    trackColor={{ true: colors.lime, false: colors.border }}
                                    thumbColor={colors.white}
                                />
                            </View>
                        ) : null}
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <Pressable style={styles.clearButton} onPress={onClear}>
                        <Text style={styles.clearButtonText}>Clear all</Text>
                    </Pressable>
                    <Pressable style={styles.applyButton} onPress={handleApply}>
                        <Text style={styles.applyButtonText}>Apply filters</Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.surface,
        },
        handleWrap: {
            alignItems: 'center',
            paddingTop: spacing.md,
        },
        handle: {
            width: 40,
            height: 4,
            borderRadius: 2,
            backgroundColor: colors.border,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: spacing.xl,
            paddingTop: spacing.md,
            paddingBottom: spacing.lg,
        },
        title: {
            fontSize: 18,
            fontWeight: '700',
            color: colors.text,
        },
        close: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.textMuted,
        },
        scroll: {
            flex: 1,
        },
        content: {
            paddingHorizontal: spacing.xl,
            gap: spacing.lg,
            paddingBottom: spacing.lg,
        },
        label: {
            fontSize: 11.5,
            fontWeight: '700',
            color: colors.textLight,
            textTransform: 'uppercase',
            letterSpacing: 0.6,
        },
        input: {
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
            fontSize: 14,
            color: colors.text,
        },
        optionRow: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: spacing.sm,
        },
        optionChip: {
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.full,
            paddingHorizontal: 14,
            paddingVertical: spacing.sm,
            backgroundColor: colors.card,
        },
        optionChipActive: {
            backgroundColor: colors.text,
            borderColor: colors.text,
        },
        optionDisabled: {
            opacity: 0.5,
        },
        optionText: {
            fontSize: 12.5,
            fontWeight: '600',
            color: colors.textMuted,
        },
        optionTextActive: {
            color: colors.ink,
        },
        togglesCard: {
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            borderRadius: radius.lg,
            padding: spacing.lg,
            gap: spacing.lg,
        },
        switchRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: spacing.md,
        },
        switchCopy: {
            flex: 1,
            gap: 2,
        },
        switchLabel: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        switchHint: {
            fontSize: 12,
            color: colors.textMuted,
        },
        footer: {
            flexDirection: 'row',
            gap: spacing.md,
            padding: spacing.xl,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.surface,
        },
        clearButton: {
            flex: 1,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.lg,
            paddingVertical: spacing.lg,
            alignItems: 'center',
        },
        clearButtonText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        applyButton: {
            flex: 1,
            backgroundColor: colors.lime,
            borderRadius: radius.lg,
            paddingVertical: spacing.lg,
            alignItems: 'center',
        },
        applyButtonText: {
            fontSize: 14,
            fontWeight: '700',
            color: colors.limeInk,
        },
    });
}
