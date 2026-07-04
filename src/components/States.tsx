import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';

export function LoadingGrid() {
    return (
        <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading...</Text>
        </View>
    );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
    return (
        <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{title}</Text>
            <Text style={styles.emptyDescription}>{description}</Text>
        </View>
    );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
    return (
        <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Something went wrong</Text>
            <Text style={styles.emptyDescription}>{message}</Text>
            {onRetry ? (
                <Pressable style={styles.retryButton} onPress={onRetry}>
                    <Text style={styles.retryText}>Try again</Text>
                </Pressable>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    loading: {
        alignItems: 'center',
        paddingVertical: spacing.xxl * 2,
        gap: spacing.md,
    },
    loadingText: {
        color: colors.textMuted,
        fontSize: 14,
    },
    empty: {
        alignItems: 'center',
        paddingVertical: spacing.xxl * 2,
        paddingHorizontal: spacing.xl,
        gap: spacing.sm,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        textAlign: 'center',
    },
    emptyDescription: {
        fontSize: 14,
        color: colors.textMuted,
        textAlign: 'center',
        lineHeight: 20,
    },
    retryButton: {
        marginTop: spacing.md,
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
        borderRadius: radius.md,
    },
    retryText: {
        color: colors.white,
        fontWeight: '600',
        fontSize: 14,
    },
});
