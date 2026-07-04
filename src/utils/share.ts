import { Share } from 'react-native';

interface SaleShareInput {
    id: number;
    discount_text: string | null;
    discount_pct_max: number | null;
    brand: {
        name: string;
    };
}

export function getSaleShareContent(sale: SaleShareInput): { title: string; text: string } {
    const title = `${sale.brand.name} — ${sale.discount_text ?? 'Sale'}`;
    const text = sale.discount_pct_max
        ? `Up to ${sale.discount_pct_max}% off at ${sale.brand.name}`
        : `Check out this deal at ${sale.brand.name}`;

    return { title, text };
}

export async function shareSale(sale: SaleShareInput): Promise<void> {
    const { title, text } = getSaleShareContent(sale);

    await Share.share({
        title,
        message: `${text}\nSale #${sale.id}`,
    });
}
