export interface BrandTheme {
    primary_color: string | null;
    secondary_color: string | null;
    font_primary: string | null;
    font_secondary: string | null;
}

export interface Brand {
    id: string;
    name: string;
    website_url: string | null;
    category: string;
    categories: string[];
    category_labels?: string;
    target_audiences: string[];
    target_audience_labels?: string;
    logo_url: string | null;
    logo_variant?: 'dark' | 'light';
    theme: BrandTheme;
    hq_city: string;
    country: string;
    is_active: boolean;
    is_favorited?: boolean;
    live_sales_count?: number;
    has_card_offers?: boolean;
    card_offers_count?: number;
    top_card_discount_percent?: number | null;
}

export interface Bank {
    id: number;
    name: string;
    short_code: string;
    slug: string;
    type: 'commercial' | 'microfinance';
    type_label: string;
    logo_url: string | null;
    is_active: boolean;
}

export interface BankCard {
    id: number;
    name: string;
    slug: string;
    card_kind: 'credit' | 'debit';
    card_kind_label: string;
    network: string;
    network_label: string;
    is_active: boolean;
    bank?: Bank;
    is_followed?: boolean;
    is_owned?: boolean;
}

export interface CardOfferBrand {
    id: string;
    name: string;
    logo_url: string | null;
    logo_variant?: 'dark' | 'light';
    category: string;
    categories: string[];
    category_labels?: string;
    target_audiences: string[];
    target_audience_labels?: string;
    theme: BrandTheme;
    hq_city: string;
    website_url?: string | null;
    is_favorited?: boolean;
}

export interface CardOffer {
    id: number;
    title: string | null;
    discount_text: string;
    discount_percent: number | null;
    min_spend: number | null;
    max_discount: number | null;
    installments: number | null;
    terms: string | null;
    source_url: string | null;
    starts_at: string | null;
    ends_at: string | null;
    brand: CardOfferBrand | null;
    bank_card: BankCard | null;
    bank: Bank | null;
}

export interface City {
    id: number;
    name: string;
    province: string;
    country: string;
    latitude: number;
    longitude: number;
    is_active: boolean;
}

export interface Branch {
    id: number;
    name: string;
    address: string | null;
    area: string | null;
    lat?: number;
    lng?: number;
    distance_km?: number;
    city: {
        id: number;
        name: string;
    } | null;
    brand: {
        id: string;
        name: string;
        logo_url?: string | null;
        primary_color?: string | null;
        secondary_color?: string | null;
    } | null;
}

export interface SaleLocationBranch {
    id: number;
    branch_name: string;
    area: string | null;
}

export interface SaleLocation {
    id: number;
    scope: 'nationwide' | 'city' | 'branch';
    city_id: number | null;
    branch_id: number | null;
    city: City | null;
    branch: SaleLocationBranch | null;
}

export interface Sale {
    id: number;
    discount_text: string | null;
    discount_pct_max: number | null;
    mode: string;
    start_date: string | null;
    end_date: string | null;
    source_url: string | null;
    brand: Brand;
    images: string[];
    locations: SaleLocation[];
    distance_km?: number;
    is_saved?: boolean;
    is_liked?: boolean;
    is_deal_of_the_day?: boolean;
}

export interface AppNotification {
    id: string;
    title: string | null;
    body: string | null;
    target_url: string | null;
    read_at: string | null;
    created_at: string | null;
}

export interface PaginatedResponse<T> {
    data: T[];
    links: {
        first: string | null;
        last: string | null;
        prev: string | null;
        next: string | null;
    };
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

export interface ApiUser {
    id: number;
    name: string;
    email: string;
    roles: string[];
    brand_id: string | null;
    email_verified_at: string | null;
    created_at: string;
}

export interface AuthResponse {
    message: string;
    token: string;
    token_type: string;
    user: ApiUser;
}

export interface MeResponse {
    data: ApiUser;
}
