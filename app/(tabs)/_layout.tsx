import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import {
    AccountTabIcon,
    BrandsTabIcon,
    CardsTabIcon,
    HomeTabIcon,
    NearbyTabIcon,
} from '@/components/TabBarIcons';
import { useTheme } from '@/theme/ThemeContext';
import { radius } from '@/theme';

function TabBarBackground() {
    const { colors } = useTheme();

    return (
        <View
            style={[
                StyleSheet.absoluteFill,
                styles.tabBarBackground,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                },
                Platform.OS === 'ios'
                    ? styles.tabBarShadowIos
                    : styles.tabBarShadowAndroid,
            ]}
        />
    );
}

export default function TabsLayout() {
    const { colors } = useTheme();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.limeTxt,
                tabBarInactiveTintColor: colors.textLight,
                tabBarBackground: () => <TabBarBackground />,
                tabBarStyle: {
                    position: 'absolute',
                    left: 12,
                    right: 12,
                    bottom: Platform.OS === 'ios' ? 20 : 12,
                    height: 64,
                    backgroundColor: 'transparent',
                    borderTopWidth: 0,
                    elevation: 0,
                    shadowOpacity: 0,
                    paddingTop: 6,
                    paddingBottom: 6,
                },
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color }) => <HomeTabIcon color={color} />,
                }}
            />
            <Tabs.Screen
                name="nearby"
                options={{
                    title: 'Near Me',
                    tabBarIcon: ({ color }) => <NearbyTabIcon color={color} />,
                }}
            />
            <Tabs.Screen
                name="brands"
                options={{
                    title: 'Brands',
                    tabBarIcon: ({ color }) => <BrandsTabIcon color={color} />,
                }}
            />
            <Tabs.Screen
                name="cards"
                options={{
                    title: 'Cards',
                    tabBarIcon: ({ color }) => <CardsTabIcon color={color} />,
                }}
            />
            <Tabs.Screen
                name="account"
                options={{
                    title: 'Me',
                    tabBarIcon: ({ color }) => <AccountTabIcon color={color} />,
                }}
            />
            <Tabs.Screen
                name="saved"
                options={{
                    href: null,
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBarBackground: {
        borderRadius: radius.xxl,
        borderWidth: 1,
        overflow: 'hidden',
    },
    tabBarShadowIos: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.14,
        shadowRadius: 30,
    },
    tabBarShadowAndroid: {
        elevation: 12,
    },
});
