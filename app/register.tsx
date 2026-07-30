import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { ApiError } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, type AppColors } from '@/theme';

export default function RegisterScreen() {
    const router = useRouter();
    const auth = useAuth();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        setSubmitting(true);
        setError(null);

        try {
            await auth.register(name, email, password, passwordConfirmation);
            router.replace('/account');
        } catch (caught) {
            setError(caught instanceof ApiError ? caught.message : 'Registration failed.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <View style={styles.card}>
                    {error ? <Text style={styles.error}>{error}</Text> : null}

                    <Text style={styles.label}>Name</Text>
                    <TextInput
                        value={name}
                        onChangeText={setName}
                        style={styles.input}
                        placeholderTextColor={colors.textLight}
                    />

                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        style={styles.input}
                        placeholderTextColor={colors.textLight}
                    />

                    <Text style={styles.label}>Password</Text>
                    <TextInput
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        style={styles.input}
                        placeholderTextColor={colors.textLight}
                    />

                    <Text style={styles.label}>Confirm password</Text>
                    <TextInput
                        value={passwordConfirmation}
                        onChangeText={setPasswordConfirmation}
                        secureTextEntry
                        style={styles.input}
                        placeholderTextColor={colors.textLight}
                    />

                    <Pressable
                        style={[styles.primaryButton, submitting && styles.disabled]}
                        onPress={handleSubmit}
                        disabled={submitting}
                    >
                        <Text style={styles.primaryButtonText}>
                            {submitting ? 'Creating account...' : 'Create account'}
                        </Text>
                    </Pressable>

                    <Pressable onPress={() => router.push('/login')}>
                        <Text style={styles.link}>Already have an account?</Text>
                    </Pressable>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        flex: {
            flex: 1,
            backgroundColor: colors.background,
        },
        content: {
            padding: spacing.xl,
        },
        card: {
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.xl,
            gap: spacing.md,
        },
        label: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        input: {
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
            fontSize: 14,
            color: colors.text,
            backgroundColor: colors.background,
        },
        error: {
            color: colors.error,
            fontSize: 14,
        },
        primaryButton: {
            backgroundColor: colors.primary,
            borderRadius: radius.md,
            paddingVertical: spacing.lg,
            alignItems: 'center',
            marginTop: spacing.sm,
        },
        primaryButtonText: {
            color: colors.onPrimary,
            fontSize: 14,
            fontWeight: '700',
        },
        disabled: {
            opacity: 0.6,
        },
        link: {
            textAlign: 'center',
            color: colors.primary,
            fontSize: 14,
            fontWeight: '600',
            marginTop: spacing.sm,
        },
    });
}
