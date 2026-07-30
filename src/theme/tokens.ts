/** BrandSale palettes — mirrors pk-sales `resources/css/app.css` tokens exactly. */

export type ThemeMode = 'light' | 'dark';

export type AppColors = {
    ink: string;
    background: string;
    surface: string;
    card: string;
    card2: string;
    border: string;
    borderHover: string;
    text: string;
    textMuted: string;
    textLight: string;
    primary: string;
    onPrimary: string;
    primaryDark: string;
    lime: string;
    limeInk: string;
    limeTxt: string;
    violet: string;
    pink: string;
    amber: string;
    amberTxt: string;
    cyan: string;
    cyanTxt: string;
    error: string;
    white: string;
    overlay: string;
    mapBg: string;
    tabBarShadow: string;
    heat: {
        t1: { fill: string; tint: string; text: string; ink: string; border: string };
        t2: { fill: string; tint: string; text: string; ink: string; border: string };
        t3: { fill: string; tint: string; text: string; ink: string; border: string };
        t4: { fill: string; tint: string; text: string; ink: string; border: string };
    };
};

/** PWA names this token `--bs-lime` but it is hot pink (#ff4d8d). */
const shared = {
    lime: '#ff4d8d',
    limeInk: '#2b0212',
    violet: '#8b5cf6',
    pink: '#ff4d8d',
    amber: '#ffb130',
    cyan: '#3ee6ff',
    white: '#ffffff',
} as const;

export const palettes: Record<ThemeMode, AppColors> = {
    light: {
        ...shared,
        ink: '#f6f6fa',
        background: '#f6f6fa',
        surface: '#ffffff',
        card: '#ffffff',
        card2: '#ececf4',
        border: '#e3e3ee',
        borderHover: '#d0d0de',
        text: '#15151f',
        textMuted: '#5c5c72',
        textLight: '#9494a8',
        primary: '#ff4d8d',
        onPrimary: '#ffffff',
        primaryDark: '#2b0212',
        limeTxt: '#db2777',
        amberTxt: '#b26a00',
        cyanTxt: '#0087a8',
        error: '#dc2626',
        overlay: 'rgba(21, 21, 31, 0.45)',
        mapBg: '#e2e2ec',
        tabBarShadow: 'rgba(30, 30, 60, 0.14)',
        heat: {
            t1: {
                fill: '#34d399',
                tint: 'rgba(13, 148, 90, 0.1)',
                text: '#0d945a',
                ink: '#052e1c',
                border: 'rgba(52, 211, 153, 0.45)',
            },
            t2: {
                fill: '#facc15',
                tint: 'rgba(202, 138, 4, 0.1)',
                text: '#a16207',
                ink: '#2a2200',
                border: 'rgba(250, 204, 21, 0.45)',
            },
            t3: {
                fill: '#ffb130',
                tint: 'rgba(217, 119, 6, 0.1)',
                text: '#b45309',
                ink: '#2a1a00',
                border: 'rgba(255, 177, 48, 0.45)',
            },
            t4: {
                fill: '#ff4d5e',
                tint: 'rgba(225, 29, 72, 0.1)',
                text: '#dc2626',
                ink: '#2b0208',
                border: 'rgba(255, 77, 94, 0.45)',
            },
        },
    },
    dark: {
        ...shared,
        ink: '#0a0a10',
        background: '#0a0a10',
        surface: '#13131c',
        card: '#191925',
        card2: '#20202e',
        border: '#2a2a3a',
        borderHover: '#3a3a52',
        text: '#f4f4fa',
        textMuted: '#9a9aae',
        textLight: '#62627a',
        primary: '#ff4d8d',
        onPrimary: '#ffffff',
        primaryDark: '#2b0212',
        limeTxt: '#ff6da1',
        amberTxt: '#ffb130',
        cyanTxt: '#3ee6ff',
        error: '#ff4d8d',
        overlay: 'rgba(10, 10, 16, 0.55)',
        mapBg: '#141420',
        tabBarShadow: 'rgba(0, 0, 0, 0.5)',
        heat: {
            t1: {
                fill: '#34d399',
                tint: 'rgba(52, 211, 153, 0.13)',
                text: '#34d399',
                ink: '#052e1c',
                border: 'rgba(52, 211, 153, 0.45)',
            },
            t2: {
                fill: '#facc15',
                tint: 'rgba(250, 204, 21, 0.13)',
                text: '#facc15',
                ink: '#2a2200',
                border: 'rgba(250, 204, 21, 0.45)',
            },
            t3: {
                fill: '#ffb130',
                tint: 'rgba(255, 177, 48, 0.13)',
                text: '#ffb130',
                ink: '#2a1a00',
                border: 'rgba(255, 177, 48, 0.45)',
            },
            t4: {
                fill: '#ff6b7a',
                tint: 'rgba(255, 77, 94, 0.14)',
                text: '#ff6b7a',
                ink: '#2b0208',
                border: 'rgba(255, 107, 122, 0.45)',
            },
        },
    },
};

export const colors = palettes.light;

export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
};

export const radius = {
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 26,
    full: 999,
};

/** Bottom inset for scroll content above the floating tab bar. */
export const TAB_BAR_INSET = 96;

export const THEME_STORAGE_KEY = 'brandsale_theme';

export const fonts = {
    sans: 'Inter_400Regular',
    sansMedium: 'Inter_500Medium',
    sansSemiBold: 'Inter_600SemiBold',
    sansBold: 'Inter_700Bold',
    heading: 'SpaceGrotesk_600SemiBold',
    headingBold: 'SpaceGrotesk_700Bold',
    display: 'SpaceGrotesk_700Bold',
} as const;
