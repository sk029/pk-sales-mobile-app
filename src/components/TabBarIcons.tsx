import Svg, { Circle, Path } from 'react-native-svg';

interface IconProps {
    color: string;
    focused?: boolean;
    size?: number;
}

export function HomeTabIcon({ color, size = 24 }: IconProps) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
                d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
                stroke={color}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
}

export function NearbyTabIcon({ color, size = 24 }: IconProps) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
                d="M12 21s7-4.35 7-10a7 7 0 1 0-14 0c0 5.65 7 10 7 10Z"
                stroke={color}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <Circle cx="12" cy="11" r="2.5" stroke={color} strokeWidth={1.8} />
        </Svg>
    );
}

export function BrandsTabIcon({ color, size = 24 }: IconProps) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
                d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z"
                stroke={color}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <Path
                d="M4 7.5 12 12l8-4.5M12 12v9"
                stroke={color}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
}

export function CardsTabIcon({ color, size = 24 }: IconProps) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
                d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"
                stroke={color}
                strokeWidth={1.8}
            />
            <Path d="M3 10h18" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
            <Path d="M7 15h4" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
    );
}

export function SavedTabIcon({ color, focused = false, size = 24 }: IconProps) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill={focused ? color : 'none'}>
            <Path
                d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z"
                stroke={color}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
}

export function AccountTabIcon({ color, size = 24 }: IconProps) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={1.8} />
            <Path d="M5 20a7 7 0 0 1 14 0" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
    );
}
