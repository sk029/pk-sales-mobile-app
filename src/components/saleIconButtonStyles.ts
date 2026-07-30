import { StyleSheet } from 'react-native';
import { radius, type AppColors } from '@/theme';

export type SaleIconButtonSize = 'sm' | 'md';

export function saleIconButtonSize(size: SaleIconButtonSize): number {
    return size === 'sm' ? 36 : 40;
}

export function saleIconButtonColor(colors: AppColors, active = false): string {
    return active ? colors.limeTxt : colors.textMuted;
}

export function createSaleIconButtonStyles(colors: AppColors, size: SaleIconButtonSize, active = false) {
    const dimension = saleIconButtonSize(size);

    return StyleSheet.create({
        button: {
            width: dimension,
            height: dimension,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: active ? 'rgba(255, 77, 141, 0.3)' : colors.border,
            backgroundColor: active ? 'rgba(255, 77, 141, 0.1)' : colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
        },
        pressed: {
            opacity: 0.85,
        },
    });
}
