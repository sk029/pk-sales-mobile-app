export const CATEGORY_EMOJI: Record<string, string> = {
    pret: '👗',
    'women pret': '👗',
    unstitched: '🧵',
    lawn: '🧵',
    western: '🧥',
    menswear: '👔',
    men: '👔',
    kidswear: '🧒',
    kids: '🧒',
    shoes: '👟',
    footwear: '👟',
    bags: '👜',
    accessories: '👜',
    jewelry: '💍',
    beauty: '💄',
    cosmetics: '💄',
    fragrance: '🧴',
    apparel: '🛍️',
    textile: '🧵',
    electronics: '💻',
};

export function getCategoryEmoji(category: string | null | undefined): string {
    if (!category) {
        return '🛍️';
    }

    return CATEGORY_EMOJI[category.trim().toLowerCase()] ?? '🛍️';
}
