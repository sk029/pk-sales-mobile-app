import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, radius, spacing, type AppColors } from '@/theme';
import { getCategoryEmoji } from '@/utils/categoryEmoji';

interface CategoryGridProps {
    categories: string[];
    selected: string | null;
    onSelect: (category: string | null) => void;
}

export function CategoryGrid({ categories, selected, onSelect }: CategoryGridProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    if (categories.length === 0) {
        return null;
    }

    return (
        <View style={styles.grid}>
            {categories.slice(0, 4).map((category) => {
                const active = selected === category;

                return (
                    <Pressable
                        key={category}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => onSelect(active ? null : category)}
                    >
                        <Text style={styles.emoji}>{getCategoryEmoji(category)}</Text>
                        <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
                            {category}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        grid: {
            flexDirection: 'row',
            gap: 10,
            marginBottom: spacing.lg,
        },
        chip: {
            flex: 1,
            alignItems: 'center',
            gap: 6,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: 6,
            paddingVertical: 12,
        },
        chipActive: {
            borderColor: colors.lime,
            backgroundColor: 'rgba(255, 77, 141, 0.1)',
        },
        emoji: {
            fontSize: 21,
        },
        label: {
            fontSize: 10.5,
            fontWeight: '600',
            color: colors.textMuted,
            fontFamily: fonts.sansSemiBold,
        },
        labelActive: {
            color: colors.limeTxt,
        },
    });
}
