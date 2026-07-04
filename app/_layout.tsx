import 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';
import { AuthProvider } from '@/auth/AuthContext';
import { colors } from '@/theme';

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

    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <Stack
                    screenOptions={{
                        headerStyle: { backgroundColor: colors.surface },
                        headerTintColor: colors.primary,
                        headerTitleStyle: { fontWeight: '600', color: colors.text },
                        contentStyle: { backgroundColor: colors.background },
                        headerBackTitle: 'Back',
                        headerBackTitleVisible: Platform.OS === 'ios',
                    }}
                >
                    <Stack.Screen
                        name="(tabs)"
                        options={{
                            headerShown: false,
                            title: 'Home',
                        }}
                    />
                    <Stack.Screen name="sale/[id]" options={{ headerBackTitle: 'Back' }} />
                    <Stack.Screen name="brand/[id]" options={{ headerBackTitle: 'Back' }} />
                    <Stack.Screen name="favorites" options={{ title: 'Favorite brands', headerBackTitle: 'Back' }} />
                    <Stack.Screen name="login" options={{ title: 'Sign in', presentation: 'modal' }} />
                    <Stack.Screen name="register" options={{ title: 'Create account', presentation: 'modal' }} />
                </Stack>
            </AuthProvider>
        </QueryClientProvider>
    );
}
