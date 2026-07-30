import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, radius, spacing, type AppColors } from '@/theme';

interface HomeSearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    onPress?: () => void;
}

export function HomeSearchBar({ value, onChangeText, onPress }: HomeSearchBarProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <Pressable style={styles.wrap} onPress={onPress}>
            <Text style={styles.icon}>⌕</Text>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder='Search brands, sales, "eid collection"…'
                placeholderTextColor={colors.textLight}
                returnKeyType="search"
            />
        </Pressable>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        wrap: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: spacing.lg,
            paddingVertical: 14,
            marginBottom: spacing.lg,
        },
        icon: {
            fontSize: 17,
            color: colors.textLight,
        },
        input: {
            flex: 1,
            fontSize: 14,
            color: colors.text,
            fontFamily: fonts.sans,
            padding: 0,
        },
    });
}
