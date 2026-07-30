import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { City } from '@/api/types';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing } from '@/theme';

interface CitySelectProps {
    cities: City[];
    value: number | null;
    onChange: (cityId: number | null) => void;
    isLoading?: boolean;
}

export function CitySelect({ cities, value, onChange, isLoading = false }: CitySelectProps) {
    const { colors } = useTheme();
    const [citySearch, setCitySearch] = useState('');
    const styles = useMemo(() => createStyles(colors), [colors]);

    const selectedCity = useMemo(
        () => cities.find((city) => city.id === value) ?? null,
        [cities, value],
    );

    const filteredCities = useMemo(() => {
        const needle = citySearch.trim().toLowerCase();

        if (!needle) {
            return cities;
        }

        return cities.filter(
            (city) =>
                city.name.toLowerCase().includes(needle) ||
                city.province.toLowerCase().includes(needle),
        );
    }, [citySearch, cities]);

    const selectCity = (cityId: number | null) => {
        onChange(cityId);
        setCitySearch('');
    };

    return (
        <View style={styles.wrap}>
            <View style={styles.labelRow}>
                <Text style={styles.label}>City</Text>
                {selectedCity ? (
                    <Pressable onPress={() => selectCity(null)}>
                        <Text style={styles.clearLink}>Clear city</Text>
                    </Pressable>
                ) : null}
            </View>

            {selectedCity ? (
                <Pressable style={styles.selectedChip} onPress={() => selectCity(null)}>
                    <Text style={styles.selectedChipText}>{selectedCity.name}</Text>
                    <Text style={styles.selectedChipText}>×</Text>
                </Pressable>
            ) : null}

            <TextInput
                value={citySearch}
                onChangeText={setCitySearch}
                placeholder="Search cities..."
                placeholderTextColor={colors.textLight}
                style={styles.input}
            />

            <ScrollView style={styles.list} nestedScrollEnabled keyboardShouldPersistTaps="handled">
                {isLoading ? (
                    <Text style={styles.muted}>Loading cities...</Text>
                ) : (
                    <>
                        <Pressable
                            style={[styles.row, value === null && styles.rowActive]}
                            onPress={() => selectCity(null)}
                        >
                            <Text style={[styles.rowTitle, value === null && styles.rowTitleActive]}>
                                All cities
                            </Text>
                        </Pressable>
                        {filteredCities.length > 0 ? (
                            filteredCities.map((city) => {
                                const selected = value === city.id;

                                return (
                                    <Pressable
                                        key={city.id}
                                        style={[styles.row, selected && styles.rowActive]}
                                        onPress={() => selectCity(city.id)}
                                    >
                                        <View style={styles.rowText}>
                                            <Text
                                                style={[styles.rowTitle, selected && styles.rowTitleActive]}
                                            >
                                                {city.name}
                                            </Text>
                                            <Text style={styles.rowSub}>{city.province}</Text>
                                        </View>
                                    </Pressable>
                                );
                            })
                        ) : (
                            <Text style={styles.muted}>No cities match your search.</Text>
                        )}
                    </>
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
        selectedChip: {
            alignSelf: 'flex-start',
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
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
        },
        rowActive: {
            backgroundColor: 'rgba(201, 255, 46, 0.15)',
        },
        rowText: {
            gap: 2,
        },
        rowTitle: {
            fontSize: 14,
            color: colors.text,
        },
        rowTitleActive: {
            fontWeight: '700',
            color: colors.limeTxt,
        },
        rowSub: {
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
