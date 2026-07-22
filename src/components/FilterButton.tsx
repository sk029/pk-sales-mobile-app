import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';

interface FilterButtonProps {
    activeCount: number;
    onPress: () => void;
}

export function FilterButton({ activeCount, onPress }: FilterButtonProps) {
    return (
        <Pressable style={styles.button} onPress={onPress} accessibilityLabel="Open filters">
            <Text style={styles.text}>Filters</Text>
            {activeCount > 0 ? (
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{activeCount}</Text>
                </View>
            ) : null}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    text: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    badge: {
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    badgeText: {
        color: colors.white,
        fontSize: 11,
        fontWeight: '700',
    },
});
