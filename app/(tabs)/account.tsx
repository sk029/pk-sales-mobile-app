import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LoadingGrid } from '@/components/States';
import { useTheme, type ThemePreference } from '@/theme/ThemeContext';
import { radius, spacing, TAB_BAR_INSET, type AppColors } from '@/theme';

export default function AccountScreen() {
    const router = useRouter();
    const auth = useAuth();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    if (auth.loading) {
        return (
            <SafeAreaView style={styles.safe} edges={['top']}>
                <View style={styles.content}>
                    <ScreenHeader title="Account" />
                    <LoadingGrid />
                </View>
            </SafeAreaView>
        );
    }

    if (!auth.isAuthenticated) {
        return (
            <SafeAreaView style={styles.safe} edges={['top']}>
                <ScrollView contentContainerStyle={styles.content}>
                    <ScreenHeader
                        title="Account"
                        subtitle="Sign in to follow brands and save deals"
                    />
                    <AppearanceMenu />
                    <View style={styles.card}>
                        <Text style={styles.cardText}>
                            You can browse all deals without an account. Sign in when you want a
                            personalized experience.
                        </Text>
                        <Pressable style={styles.primaryButton} onPress={() => router.push('/login')}>
                            <Text style={styles.primaryButtonText}>Sign in</Text>
                        </Pressable>
                        <Pressable
                            style={styles.secondaryButton}
                            onPress={() => router.push('/register')}
                        >
                            <Text style={styles.secondaryButtonText}>Create account</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <ScreenHeader title="Account" subtitle="Your BrandSale profile" />

                <View style={styles.card}>
                    <Text style={styles.userName}>{auth.user?.name}</Text>
                    <Text style={styles.userEmail}>{auth.user?.email}</Text>
                </View>

                <AppearanceMenu />

                <Pressable style={styles.linkCard} onPress={() => router.push('/saved')}>
                    <Text style={styles.linkCardText}>Saved deals & brands →</Text>
                </Pressable>

                <Pressable style={styles.linkCard} onPress={() => router.push('/my-cards')}>
                    <Text style={styles.linkCardText}>My bank cards →</Text>
                </Pressable>

                <Pressable style={styles.secondaryButton} onPress={() => auth.logout()}>
                    <Text style={styles.secondaryButtonText}>Sign out</Text>
                </Pressable>

                <Text style={styles.footerNote}>BrandSale · Made with 🔥 in Pakistan</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const appearanceOptions: { value: ThemePreference; label: string; icon: string }[] = [
    { value: 'system', label: 'System', icon: '💻' },
    { value: 'light', label: 'Light', icon: '☀️' },
    { value: 'dark', label: 'Dark', icon: '🌙' },
];

function AppearanceMenu() {
    const { preference, setPreference, colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const active =
        appearanceOptions.find((option) => option.value === preference) ?? appearanceOptions[0];

    return (
        <View style={styles.appearanceCard}>
            <View style={styles.appearanceHeader}>
                <View style={styles.appearanceIcon}>
                    <Text style={styles.appearanceEmoji}>{active.icon}</Text>
                </View>
                <View style={styles.appearanceTextWrap}>
                    <Text style={styles.appearanceTitle}>Appearance</Text>
                    <Text style={styles.appearanceSubtitle}>
                        Match your device or choose a fixed theme
                    </Text>
                </View>
            </View>
            <View style={styles.appearanceGrid}>
                {appearanceOptions.map((option) => {
                    const isActive = preference === option.value;

                    return (
                        <Pressable
                            key={option.value}
                            onPress={() => setPreference(option.value)}
                            style={[styles.appearanceOption, isActive && styles.appearanceOptionActive]}
                        >
                            <Text style={styles.appearanceOptionIcon}>{option.icon}</Text>
                            <Text
                                style={[
                                    styles.appearanceOptionLabel,
                                    isActive && styles.appearanceOptionLabelActive,
                                ]}
                            >
                                {option.label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        safe: {
            flex: 1,
            backgroundColor: colors.background,
        },
        content: {
            padding: spacing.xl,
            paddingBottom: TAB_BAR_INSET + spacing.xxl,
            gap: spacing.lg,
        },
        card: {
            backgroundColor: colors.card,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.xl,
            gap: spacing.lg,
        },
        cardText: {
            fontSize: 14,
            color: colors.textMuted,
            lineHeight: 20,
        },
        userName: {
            fontSize: 18,
            fontWeight: '700',
            color: colors.text,
        },
        userEmail: {
            fontSize: 14,
            color: colors.textMuted,
        },
        primaryButton: {
            backgroundColor: colors.lime,
            borderRadius: radius.md,
            paddingVertical: spacing.lg,
            alignItems: 'center',
        },
        primaryButtonText: {
            color: colors.onPrimary,
            fontSize: 14,
            fontWeight: '700',
        },
        secondaryButton: {
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            borderRadius: radius.md,
            paddingVertical: spacing.lg,
            alignItems: 'center',
        },
        secondaryButtonText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: '600',
        },
        linkCard: {
            backgroundColor: colors.card,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.xl,
        },
        linkCardText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        appearanceCard: {
            overflow: 'hidden',
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
        },
        appearanceHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            paddingHorizontal: spacing.lg,
            paddingVertical: 14,
        },
        appearanceTextWrap: {
            flex: 1,
            minWidth: 0,
            gap: 2,
        },
        appearanceGrid: {
            flexDirection: 'row',
            gap: spacing.sm,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
        },
        appearanceOption: {
            flex: 1,
            alignItems: 'center',
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: spacing.sm,
            paddingVertical: 10,
            gap: 4,
        },
        appearanceOptionActive: {
            borderColor: colors.lime,
            backgroundColor: colors.lime,
        },
        appearanceOptionIcon: {
            fontSize: 16,
        },
        appearanceOptionLabel: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.text,
        },
        appearanceOptionLabelActive: {
            color: colors.onPrimary,
        },
        appearanceIcon: {
            width: 36,
            height: 36,
            borderRadius: radius.md,
            backgroundColor: 'rgba(139, 92, 246, 0.12)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        appearanceEmoji: {
            fontSize: 16,
        },
        appearanceTitle: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        appearanceSubtitle: {
            fontSize: 12,
            color: colors.textMuted,
        },
        footerNote: {
            textAlign: 'center',
            fontSize: 10.5,
            color: colors.textLight,
            paddingBottom: spacing.sm,
        },
    });
}
