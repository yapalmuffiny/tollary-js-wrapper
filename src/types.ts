export type Query = { [name: string]: string | number | readonly number[] | Record<string, string> | undefined };
export type FileSource = string | File;
export type Paging = { page?: number; per_page?: number };
export type Reference = { id: number; name: string };
export type Stage = "alpha" | "beta" | "stable";
export type LicenseType = "single" | "standard" | "attribution_free";
export type AIUsage = "none" | "assisted" | "generated";

export type Category = { id: number; parent_id: number | null; name: string; description: string };
export type User = { id: number; name: string; profile_photo_url: string };
export type Dependency = { name: string; url?: string; optional?: boolean };

export type Image = {
    id: number;
    file_name: string;
    mime_type: string;
    size: number;
    order: number;
    original_url: string;
};

export type ProductImages = { cover: Image | null; media: Image[] };
export type DescriptionImage = { message: string; url: string; bbcode: string };

export type Entitlement = "installation" | "appearance" | "features" | "priority";

export type ProductAddon = {
    id: number;
    type: "extra" | "support" | "duration" | "license";
    variant: string | number | null;
    entitlements: Entitlement[] | null;
    name: string;
    description: string | null;
    price: number;
    version: string | null;
};

export type Addon = ProductAddon & {
    message_title: string | null;
    message: string | null;
    message_locked: boolean;
    discord_server_id: number | null;
    discord_role_id: string | null;
    sort: number;
    has_file: boolean;
    file_updated_at: string | null;
    archived: boolean;
    owners: number;
};

export type ExtraFields = {
    type?: "extra";
    name: string;
    price: number;
    description?: string | null;
    version?: string | null;
    file: FileSource;
};

export type SupportFields = {
    type: "support";
    price: number;
    entitlements: Entitlement[];
    message_title: string;
    message: string;
    message_locked?: boolean;
    discord_server_id?: number | null;
    discord_role_id?: string | null;
};

export type DurationFields = {
    type: "duration";
    price: number;
    variant: 0 | 30 | 90 | 180 | 365 | 730;
};

export type LicenseFields = {
    type: "license";
    price: number;
    variant: "standard" | "attribution_free";
};

export type AddonFields = ExtraFields | SupportFields | DurationFields | LicenseFields;

export type ExtraChanges = Partial<Omit<ExtraFields, "type">> & { archived?: boolean };

export type AddonChanges = ExtraChanges | (Partial<Omit<SupportFields, "type">> | Partial<Omit<DurationFields, "type">> | Partial<Omit<LicenseFields, "type">>) & { archived?: boolean; file?: undefined };

type ProductDetails = {
    ai_details?: string | null;
    supported_software?: string[] | null;
    supported_versions?: string[] | null;
    languages?: string[] | null;
    dependencies?: Dependency[] | null;
    open_source?: boolean | null;
    no_license_check?: boolean | null;
    readable_code?: boolean | null;
    source_url?: string | null;
    docs_url?: string | null;
    demo_url?: string | null;
    video_url?: string | null;
    support_url?: string | null;
    purchase_message_title?: string | null;
    purchase_message?: string | null;
    facets?: Record<string, string[]> | null;
    license_type?: LicenseType | null;
    support_days?: 30 | 90 | 180 | 365 | 730 | null;
    launch_discount?: number | null;
    launch_days?: number | null;
    release_at?: string | null;
    min_account_days?: number | null;
    min_purchases?: number | null;
    required_products?: number[];
    banned_users?: number[];
    discussions_enabled?: boolean;
    test_server?: string | null;
    discord_server_id?: string | null;
    discord_role_id?: string | null;
};

export type ProductFields = ProductDetails & {
    name: string;
    slug?: string;
    short_description: string;
    description: string;
    price: number;
    currency?: "USD";
    categories: number[];
    store_id?: number;
    ai_usage?: AIUsage;
    security: true;
    ip: true;
};

export type ProductChanges = ProductDetails & {
    name?: string;
    short_description?: string;
    description?: string;
    price?: number;
    currency?: "USD";
    categories?: number[];
    ai_usage?: AIUsage;
    status?: "pending" | "draft" | "published";
    allow_minor_edits?: boolean;
    review_note?: string | null;
    referral_percent?: number | null;
};

export type Product = {
    id: number;
    name: string;
    slug: string;
    status: string;
    published_at: string | null;
    short_description: string;
    description: string;
    price: number;
    currency: string;
    review_count: number;
    rating_avg: number | null;
    url: string;
    cover_url: string | null;
    media: Image[];
    categories: Reference[];
    ai_usage: AIUsage | null;
    ai_details: string | null;
    supported_software: string[];
    supported_versions: string[];
    languages: string[];
    facets: Record<string, string[]>;
    dependencies: Dependency[];
    open_source: boolean;
    no_license_check: boolean;
    readable_code: boolean;
    source_url: string | null;
    docs_url: string | null;
    demo_url: string | null;
    video_url: string | null;
    support_url: string | null;
    addons: ProductAddon[];
    license: LicenseType;
    support_days: number | null;
    launch_discount: number | null;
    launch_days: number | null;
    release_at: string | null;
    discussions_enabled: boolean;
    min_account_days: number | null;
    min_purchases: number | null;
    test_server: string | null;
    allow_minor_edits: boolean;
    referral_percent: number | null;
    required_products: number[];
    store: Reference;
    purchase_message_title?: string | null;
    purchase_message?: string | null;
    banned_users?: number[];
    discord_server_id?: string | null;
    discord_role_id?: string | null;
    review_note?: string | null;
    moderator_message?: string | null;
    suggested_changes?: unknown;
};

export type ProductCheck = { state: string; missing: string[]; fix: string[]; look: string[] };

export type ProductSearch = Paging & {
    search?: string;
    category_id?: number;
    software?: string;
    version?: string;
    price?: "free" | "paid";
    min_rating?: number;
    facets?: Record<string, string>;
    store_id?: number;
    ids?: number[];
    sort?: "popular" | "trending" | "rating" | "downloads" | "newest" | "oldest" | "price_low" | "price_high";
};

export type SearchProduct = {
    id: number;
    name: string;
    short_description: string;
    url: string;
    referral_url: string;
    referral_percent: number;
    cover_url: string | null;
    price: number;
    current_price: number;
    currency: string;
    categories: Reference[];
    rating_avg: number | null;
    review_count: number;
    download_count: number;
    supported_software: string[];
    supported_versions: string[];
    languages: string[];
    facets: Record<string, string[]>;
    dependencies: Dependency[];
    open_source: boolean;
    ai_usage: AIUsage | null;
    latest_release: { id: number; name: string; created_at: string } | null;
    published_at: string;
    store: Reference & { url: string };
};

export type PageMeta = { current_page: number; last_page: number; per_page: number; total: number };
export type SearchPage = { data: SearchProduct[]; links: Record<string, string | null>; meta: PageMeta };

export type Release = {
    id: number;
    product_id: number;
    name: string;
    stage: Stage;
    versions: string | null;
    changelog: string | null;
    created_at: string;
    downloads_count: number;
};

export type ReleaseChanges = { name?: string; changelog?: string; stage?: Stage; versions?: string | null };
export type ReleaseFields = { name: string; changelog?: string; stage: Stage; versions?: string; file: FileSource };

export type Upload = {
    id: string;
    filename: string;
    size: number;
    received: number;
    complete: boolean;
    chunk_size: number;
    expires_at: string;
};

export type Review = {
    id: number;
    rating: number;
    body: string;
    release: string | null;
    user: User;
    created_at: string;
    updated_at: string;
};

export type Split = { store_id: number; name: string; url: string; percent: number };
export type SplitFields = { store_id: number; percent: number } | { recipient: string; percent: number };

export type Bundle = {
    id: number;
    store_id: number;
    name: string;
    slug: string;
    description: string | null;
    percent: number;
    referral_percent: number | null;
    published: boolean;
    published_at: string | null;
    products: number[];
    url: string;
};

export type BundleFields = {
    name: string;
    percent: number;
    products: number[];
    slug?: string;
    description?: string | null;
    published?: boolean;
    referral_percent?: number | null;
};

export type Coupon = {
    id: number;
    store_id: number;
    code: string;
    percent: number;
    max_uses: number | null;
    uses: number;
    start_at: string | null;
    end_at: string | null;
    active: boolean;
    products: number[];
};

export type CouponFields = {
    code: string;
    percent: number;
    max_uses?: number | null;
    start_at?: string | null;
    end_at?: string | null;
    products?: number[];
};

export type Sale = {
    id: number;
    store_id: number;
    name: string;
    percent: number;
    start_at: string;
    end_at: string;
    status: string;
    products: number[];
};

export type SaleFields = { name: string; percent: number; end_at: string; products: number[]; start_at?: string };

export type License = {
    id: number;
    product_id: number;
    payment_remote_id: string | null;
    created_at: string;
    expires_at: string | null;
    support_until: string | null;
};

export type PaymentStatus = "completed" | "refund" | "chargeback";
export type PaymentFilter = { status?: PaymentStatus };
export type PurchaseKind = "product" | "addon" | "support";

export type Payment = {
    id: number;
    user_id: number | null;
    recipient_id: number | null;
    store_id: number;
    product_id: number;
    addon_id: number | null;
    kind: PurchaseKind;
    remote_id: string;
    price: number;
    list_price: number;
    fee: number;
    gateway_fee: number;
    ad_fee: number | null;
    ad_credit: number | null;
    ad_bonus_credit: number | null;
    shared: number;
    payment_cost: number;
    ab_variant: "a" | "b" | null;
    currency: string;
    gateway: string;
    order_id: number;
    bundle_id: number | null;
    coupon_id: number | null;
    transfer_id: string | null;
    status: PaymentStatus;
    payment_gateway_id: number;
    created_at: string;
    updated_at: string;
};

export type CheckoutFields = {
    items: { product_id: number; addons?: number[] }[];
    return_url: string;
    cancel_url: string;
    customer_ip: string;
    email?: string;
    country?: string;
    coupon?: string;
    reference?: string;
};

export type CheckoutItem = {
    product_id: number;
    addon_id: number | null;
    name: string;
    price: number;
    license_type: LicenseType;
    support_until: string | null;
    download: { url: string; version: string; file_name: string; expires_at: string } | null;
};

export type Checkout = {
    id: string;
    status: "pending" | "expired" | PaymentStatus;
    store_id: number;
    reference: string | null;
    order_id: number | null;
    total: number;
    currency: string;
    url: string | null;
    ident: string | null;
    items: CheckoutItem[];
    created_at: string;
    expires_at: string | null;
    paid_at: string | null;
};

export type AnalyticsFilter = { store?: number; from?: string; to?: string; product?: number };

export type AnalyticsTotals = {
    earnings: number;
    gross: number;
    fees: number;
    purchases: number;
    customers: number;
    visitors: number;
    downloads: number;
    conversion_rate: number;
    buy_clicks?: number;
    guest_buy_clicks?: number;
    checkouts_started?: number;
    impressions?: number;
    click_through_rate?: number;
    wishlist_adds?: number;
    in_carts?: number;
    test_server_opens?: number;
    orders?: number;
    items_per_order?: number;
    average_order_value?: number;
};

type AnalyticsPeriod = { store: Reference; from: string; to: string; premium: boolean };

export type AnalyticsOverview = AnalyticsPeriod & {
    currency: string;
    totals: AnalyticsTotals;
    previous: { from: string; to: string; totals: AnalyticsTotals } | null;
    earnings: { today: number; this_month: number; this_year: number; all_time: number };
};

export type AnalyticsTimeseries = AnalyticsPeriod & {
    currency: string;
    interval: "day" | "week" | "month";
    data: {
        date: string;
        earnings: number;
        purchases: number;
        visitors: number;
        downloads: number;
        buy_clicks?: number;
        impressions?: number;
        wishlist?: number;
    }[];
};

export type AnalyticsProducts = AnalyticsPeriod & {
    currency: string;
    data: {
        id: number;
        name: string;
        slug: string;
        price: number;
        currency: string;
        visitors: number;
        purchases: number;
        conversion_rate: number;
        gross: number;
        downloads: number;
        rating: number | null;
        buy_clicks?: number;
        impressions?: number;
        wishlist_adds?: number;
    }[];
};

export type TestServer = {
    product: Reference;
    id: number;
    minecraft: string;
    location: string;
    started_at: string;
    joined_at: string;
    ended_at: string | null;
    end: "time" | "left" | "stopped" | "closed" | "crashed" | "error" | null;
    players: number;
    play_seconds: number;
    bought: boolean;
    steps: { at: number; player: number; type: "join" | "quit" | "command" | "menu"; detail: string | null }[];
};

export type AnalyticsTestServers = AnalyticsPeriod & {
    totals: {
        started: number;
        joined: number;
        unused: number;
        crashed: number;
        players: number;
        play_seconds: number;
        seconds_per_player: number;
        bought: number;
    };
    commands: { name: string; times: number }[];
    menus: { name: string; times: number }[];
    data: TestServer[];
    meta: PageMeta;
};

type WebhookEvent<E extends string, D> = { event: E; created_at: string; data: D };
type Person = { id: number | null; name: string };

type ProductEvent = {
    store: Reference;
    product: Reference & { url: string };
    price: number;
    currency: string;
    price_formatted: string;
};

export type WebhookMessage =
    | WebhookEvent<"purchase", ProductEvent & {
        kind: PurchaseKind;
        buyer: Person;
        gift_for: Person | null;
        addon: { id: number; type: string; name: string } | null;
        order_id: number;
        checkout: { id: string; reference: string | null } | null;
    }>
    | WebhookEvent<"publish", ProductEvent>
    | WebhookEvent<"update", ProductEvent & { release: { id: number; name: string; changelog: string | null } }>
    | WebhookEvent<"review", ProductEvent & { review: { id: number; rating: number; body: string; author: unknown } }>
    | WebhookEvent<"test_server_join" | "test_server_end", ProductEvent & { test_server: TestServer }>
    | WebhookEvent<"checkout", { store: Reference; checkout: Omit<Checkout, "items"> & { items: Omit<CheckoutItem, "download">[] } }>
    | WebhookEvent<"daily", {
        store: Reference;
        date: string;
        currency: string;
        earnings: number;
        earnings_formatted: string;
        purchases: number;
        visitors: number;
        downloads: number;
        url: string;
        in_carts?: number;
        test_server_opens?: number;
    }>
    | WebhookEvent<"test", unknown>;
