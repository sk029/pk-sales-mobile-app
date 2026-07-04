import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LoadingGrid } from '@/components/States';
import { colors, radius, spacing } from '@/theme';

export default function AccountScreen() {
    const router = useRouter();
    const auth = useAuth();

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
                        subtitle="Sign in to follow brands and save favorites"
                    />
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
                <ScreenHeader title="Account" subtitle="Your PK Sales profile" />

                <View style={styles.card}>
                    <Text style={styles.userName}>{auth.user?.name}</Text>
                    <Text style={styles.userEmail}>{auth.user?.email}</Text>
                </View>

                <Pressable style={styles.linkCard} onPress={() => router.push('/favorites')}>
                    <Text style={styles.linkCardText}>My favorite brands →</Text>
                </Pressable>

                <Pressable style={styles.secondaryButton} onPress={() => auth.logout()}>
                    <Text style={styles.secondaryButtonText}>Sign out</Text>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: spacing.xl,
        paddingBottom: spacing.xxl * 2,
        gap: spacing.lg,
    },
    card: {
        backgroundColor: colors.surface,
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
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    primaryButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '700',
    },
    secondaryButton: {
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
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
        backgroundColor: colors.surface,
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
});
