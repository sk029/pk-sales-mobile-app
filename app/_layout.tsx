import 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { preloadAuthToken } from '@/api/client';
import { AuthProvider } from '@/auth/AuthContext';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';

export default function RootLayout() {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 60_000,
                        retry: 1,
                    },
                },
            }),
    );

    useEffect(() => {
        preloadAuthToken();
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <AuthProvider>
                    <RootNavigator />
                </AuthProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}

function BootSplash() {
    const { colors, theme, fontsReady } = useTheme();

    return (
        <View style={[styles.boot, { backgroundColor: colors.background }]}>
            <StatusBar style={theme === 'light' ? 'dark' : 'light'} />
            <ActivityIndicator size="large" color={colors.lime} />
            {!fontsReady ? null : null}
        </View>
    );
}

function RootNavigator() {
    const { colors, theme, ready, fontsReady } = useTheme();

    if (!ready || !fontsReady) {
        return <BootSplash />;
    }

    return (
        <>
            <StatusBar style={theme === 'light' ? 'dark' : 'light'} />
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: colors.ink },
                    headerTintColor: colors.limeTxt,
                    headerTitleStyle: { fontWeight: '600', color: colors.text },
                    headerShadowVisible: false,
                    contentStyle: { backgroundColor: colors.background },
                    headerBackTitle: 'Back',
                }}
            >
                <Stack.Screen
                    name="(tabs)"
                    options={{
                        headerShown: false,
                        title: 'Home',
                    }}
                />
                <Stack.Screen name="sale/[id]" options={{ headerShown: false }} />
                <Stack.Screen name="brand/[id]" options={{ headerBackTitle: 'Back' }} />
                <Stack.Screen name="card-offer/[id]" options={{ headerShown: false }} />
                <Stack.Screen name="my-cards" options={{ headerShown: false }} />
                <Stack.Screen name="favorites" options={{ headerShown: false }} />
                <Stack.Screen name="login" options={{ title: 'Sign in', presentation: 'modal' }} />
                <Stack.Screen name="register" options={{ title: 'Create account', presentation: 'modal' }} />
            </Stack>
        </>
    );
}

const styles = StyleSheet.create({
    boot: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
