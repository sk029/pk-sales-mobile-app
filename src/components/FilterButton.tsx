import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';
import { radius, type AppColors } from '@/theme';

interface FilterButtonProps {
    activeCount: number;
    onPress: () => void;
}

export function FilterButton({ activeCount, onPress }: FilterButtonProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <Pressable style={styles.button} onPress={onPress} accessibilityLabel="Open filters">
            <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
                <Line x1="4" y1="6" x2="20" y2="6" stroke={colors.text} strokeWidth={2} strokeLinecap="round" />
                <Line x1="7" y1="12" x2="17" y2="12" stroke={colors.text} strokeWidth={2} strokeLinecap="round" />
                <Line x1="10" y1="18" x2="14" y2="18" stroke={colors.text} strokeWidth={2} strokeLinecap="round" />
            </Svg>
            {activeCount > 0 ? (
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{activeCount}</Text>
                </View>
            ) : null}
        </Pressable>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        button: {
            width: 40,
            height: 40,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
        },
        badge: {
            position: 'absolute',
            right: -6,
            top: -6,
            minWidth: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: colors.lime,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 4,
        },
        badgeText: {
            color: colors.onPrimary,
            fontSize: 10,
            fontWeight: '700',
        },
    });
}
