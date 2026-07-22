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
    logo_url: string | null;
    theme: BrandTheme;
    hq_city: string;
    country: string;
    is_active: boolean;
    is_favorited?: boolean;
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
    city: {
        id: number;
        name: string;
    } | null;
    brand: {
        id: string;
        name: string;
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
    is_liked?: boolean;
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
