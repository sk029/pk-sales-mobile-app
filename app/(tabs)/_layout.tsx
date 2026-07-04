import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '@/theme';

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color }) => <TabIcon label="⌂" color={color} />,
                }}
            />
            <Tabs.Screen
                name="nearby"
                options={{
                    title: 'Near Me',
                    tabBarIcon: ({ color }) => <TabIcon label="◎" color={color} />,
                }}
            />
            <Tabs.Screen
                name="brands"
                options={{
                    title: 'Brands',
                    tabBarIcon: ({ color }) => <TabIcon label="◫" color={color} />,
                }}
            />
            <Tabs.Screen
                name="account"
                options={{
                    title: 'Account',
                    tabBarIcon: ({ color }) => <TabIcon label="☺" color={color} />,
                }}
            />
        </Tabs>
    );
}

function TabIcon({ label, color }: { label: string; color: string }) {
    return <Text style={{ color, fontSize: 18 }}>{label}</Text>;
}
