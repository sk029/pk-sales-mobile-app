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
import { useGeolocation } from '@/hooks/useGeolocation';
import { colors, radius, spacing } from '@/theme';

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
    { value: 'latest', label: 'Latest' },
    { value: 'ending_soon', label: 'Ending soon' },
    { value: 'discount', label: 'Highest discount' },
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
    const auth = useAuth();
    const geo = useGeolocation();

    const toggleBrand = (brandId: string) => {
        const next = draft.brandIds.includes(brandId)
            ? draft.brandIds.filter((id) => id !== brandId)
            : [...draft.brandIds, brandId];

        onUpdate({ brandIds: next, branchId: null });
    };

    const enableNearMe = async () => {
        if (!draft.nearMe) {
            const coords = await geo.requestLocation();

            if (!coords) {
                return;
            }

            onUpdate({
                nearMe: true,
                latitude: coords.latitude,
                longitude: coords.longitude,
            });

            return;
        }

        onUpdate({ nearMe: false, latitude: null, longitude: null });
    };

    const handleApply = () => {
        if (page === 'nearby' || page === 'brands') {
            onApply({
                ...draft,
                nearMe: false,
                latitude: null,
                longitude: null,
            });

            return;
        }

        onApply(draft);
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
            <View style={styles.container}>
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

                    {page !== 'brands' ? (
                        <>
                            <Text style={styles.label}>Sort</Text>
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

                    {page !== 'nearby' && page !== 'brands' ? (
                        <View style={styles.switchRow}>
                            <Text style={styles.switchLabel}>Near me</Text>
                            <Switch
                                value={draft.nearMe}
                                onValueChange={() => enableNearMe()}
                                trackColor={{ true: colors.primary }}
                            />
                        </View>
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

                    {auth.isAuthenticated ? (
                        <View style={styles.switchRow}>
                            <Text style={styles.switchLabel}>Following only</Text>
                            <Switch
                                value={draft.favoritedOnly}
                                onValueChange={(favoritedOnly) => onUpdate({ favoritedOnly })}
                                trackColor={{ true: colors.primary }}
                            />
                        </View>
                    ) : null}

                    <Text style={styles.label}>Category</Text>
                    <View style={styles.optionRow}>
                        <Pressable
                            style={[styles.optionChip, !draft.category && styles.optionChipActive]}
                            onPress={() => onUpdate({ category: null })}
                        >
                            <Text style={[styles.optionText, !draft.category && styles.optionTextActive]}>
                                All
                            </Text>
                        </Pressable>
                        {[...new Set(brands.map((b) => b.category))].map((category) => (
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

                    {page !== 'brand-sales' ? (
                        <>
                            <Text style={styles.label}>Brands</Text>
                            <View style={styles.brandList}>
                                {brands.map((brand) => {
                                    const selected = draft.brandIds.includes(brand.id);

                                    return (
                                        <Pressable
                                            key={brand.id}
                                            style={[styles.brandChip, selected && styles.brandChipActive]}
                                            onPress={() => toggleBrand(brand.id)}
                                        >
                                            <Text
                                                style={[styles.brandText, selected && styles.brandTextActive]}
                                            >
                                                {brand.name}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </>
                    ) : null}

                    <Text style={styles.label}>City</Text>
                    <View style={styles.optionRow}>
                        <Pressable
                            style={[styles.optionChip, !draft.cityId && styles.optionChipActive]}
                            onPress={() => onUpdate({ cityId: null, branchId: null })}
                        >
                            <Text style={[styles.optionText, !draft.cityId && styles.optionTextActive]}>
                                All cities
                            </Text>
                        </Pressable>
                        {cities.map((city) => (
                            <Pressable
                                key={city.id}
                                style={[
                                    styles.optionChip,
                                    draft.cityId === city.id && styles.optionChipActive,
                                ]}
                                onPress={() => onUpdate({ cityId: city.id, branchId: null })}
                            >
                                <Text
                                    style={[
                                        styles.optionText,
                                        draft.cityId === city.id && styles.optionTextActive,
                                    ]}
                                >
                                    {city.name}
                                </Text>
                            </Pressable>
                        ))}
                    </View>

                    {page !== 'brands' && branches.length > 0 ? (
                        <>
                            <Text style={styles.label}>Branch</Text>
                            <View style={styles.optionRow}>
                                <Pressable
                                    style={[styles.optionChip, !draft.branchId && styles.optionChipActive]}
                                    onPress={() => onUpdate({ branchId: null })}
                                >
                                    <Text
                                        style={[
                                            styles.optionText,
                                            !draft.branchId && styles.optionTextActive,
                                        ]}
                                    >
                                        All branches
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
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </>
                    ) : null}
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.xl,
        paddingTop: spacing.xl,
        paddingBottom: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
    },
    close: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.primary,
    },
    scroll: {
        flex: 1,
    },
    content: {
        padding: spacing.xl,
        gap: spacing.md,
        paddingBottom: spacing.lg,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginTop: spacing.sm,
    },
    input: {
        backgroundColor: colors.surface,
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
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: colors.surface,
    },
    optionChipActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    optionText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textMuted,
    },
    optionTextActive: {
        color: colors.white,
    },
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    switchLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    brandList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    brandChip: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.full,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: colors.surface,
    },
    brandChipActive: {
        backgroundColor: '#ccfbf1',
        borderColor: colors.primary,
    },
    brandText: {
        fontSize: 12,
        color: colors.textMuted,
    },
    brandTextActive: {
        color: colors.primaryDark,
        fontWeight: '600',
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
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    clearButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textMuted,
    },
    applyButton: {
        flex: 2,
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    applyButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.white,
    },
});
