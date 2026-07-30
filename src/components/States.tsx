import { useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, radius, spacing, type AppColors } from '@/theme';

export function LoadingGrid() {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={styles.loadingList}>
            {[1, 2, 3].map((item) => (
                <View key={item} style={styles.skeleton} />
            ))}
        </View>
    );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{title}</Text>
            <Text style={styles.emptyDescription}>{description}</Text>
        </View>
    );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={styles.error}>
            <Text style={styles.errorMessage}>{message}</Text>
            {onRetry ? (
                <Pressable style={styles.retryButton} onPress={onRetry}>
                    <Text style={styles.retryText}>Try again</Text>
                </Pressable>
            ) : null}
        </View>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        loadingList: {
            gap: spacing.lg,
            paddingVertical: spacing.md,
        },
        skeleton: {
            height: 224,
            borderRadius: radius.lg,
            backgroundColor: colors.card,
        },
        empty: {
            borderRadius: radius.lg,
            borderWidth: 1,
            borderStyle: 'dashed',
            borderColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: spacing.xl,
            paddingVertical: 40,
            alignItems: 'center',
            gap: spacing.sm,
        },
        emptyTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: colors.text,
            textAlign: 'center',
            fontFamily: fonts.heading,
        },
        emptyDescription: {
            fontSize: 14,
            color: colors.textMuted,
            textAlign: 'center',
            lineHeight: 20,
            fontFamily: fonts.sans,
        },
        error: {
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: 'rgba(255, 77, 141, 0.3)',
            backgroundColor: 'rgba(255, 77, 141, 0.1)',
            paddingHorizontal: spacing.xl,
            paddingVertical: 32,
            alignItems: 'center',
            gap: spacing.md,
        },
        errorMessage: {
            fontSize: 14,
            color: colors.pink,
            textAlign: 'center',
            fontFamily: fonts.sans,
        },
        retryButton: {
            backgroundColor: colors.pink,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.sm,
            borderRadius: radius.md,
        },
        retryText: {
            color: colors.white,
            fontWeight: '600',
            fontSize: 14,
            fontFamily: fonts.sansSemiBold,
        },
    });
}
