-- ============================================================================
-- AGRICONNECT: Direct-to-Buyer Agricultural Marketplace & Escrow System
-- Database Initialization & Row Level Security (RLS) Policies
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ENUMS & CUSTOM TYPES
-- ----------------------------------------------------------------------------

-- User Roles
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM (
        'farmer_fpo',
        'bulk_buyer',
        'platform_admin'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Crop Categories for Non-Perishable Commodities
DO $$ BEGIN
    CREATE TYPE crop_category AS ENUM (
        'rice',
        'wheat',
        'pulses',
        'coarse_grains',
        'oilseeds'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Official Grain Quality Grading
DO $$ BEGIN
    CREATE TYPE grain_grade AS ENUM (
        'Grade A',
        'Grade B',
        'Fair Average Quality (FAQ)'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Order Lifecycle Status
DO $$ BEGIN
    CREATE TYPE order_status AS ENUM (
        'PENDING_PAYMENT',
        'ESCROW_LOCKED',
        'IN_TRANSIT',
        'DELIVERED_RELEASED',
        'CANCELLED',
        'DISPUTED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Escrow Financial State Tracking
DO $$ BEGIN
    CREATE TYPE escrow_status AS ENUM (
        'PENDING',
        'HELD_IN_ESCROW',
        'RELEASED_TO_FARMER',
        'REFUNDED',
        'DISPUTE_HELD'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ----------------------------------------------------------------------------
-- 2. CORE TABLES
-- ----------------------------------------------------------------------------

-- Table: profiles (Extended user details linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    role user_role NOT NULL DEFAULT 'bulk_buyer',
    organization_name TEXT,
    gstin TEXT,
    mandi_license_no TEXT,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    pincode VARCHAR(10),
    warehouse_address TEXT,
    bank_account_name TEXT,
    bank_account_number_masked TEXT,
    bank_ifsc TEXT,
    upi_id TEXT,
    avatar_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Table: listings (Grain lots posted by Farmers & FPOs)
CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fpo_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    crop_name TEXT NOT NULL,
    category crop_category NOT NULL,
    variety TEXT NOT NULL,
    grade grain_grade NOT NULL DEFAULT 'Grade A',
    moisture_percentage NUMERIC(4, 2) NOT NULL CHECK (moisture_percentage >= 0 AND moisture_percentage <= 30),
    foreign_matter_percentage NUMERIC(4, 2) DEFAULT 0.50,
    bag_weight_kg INTEGER NOT NULL DEFAULT 50 CHECK (bag_weight_kg IN (25, 50, 100)),
    packaging_type TEXT NOT NULL DEFAULT 'Jute Bags',
    total_quantity_quintals NUMERIC(10, 2) NOT NULL CHECK (total_quantity_quintals > 0),
    available_quantity_quintals NUMERIC(10, 2) NOT NULL CHECK (available_quantity_quintals >= 0),
    price_per_quintal NUMERIC(10, 2) NOT NULL CHECK (price_per_quintal > 0),
    min_order_quantity_quintals NUMERIC(10, 2) NOT NULL DEFAULT 10 CHECK (min_order_quantity_quintals > 0),
    benchmark_mandi_price NUMERIC(10, 2),
    mandi_benchmark_source TEXT DEFAULT 'Agmarknet Live Mandi Index',
    harvest_date DATE NOT NULL,
    warehouse_state TEXT NOT NULL,
    warehouse_district TEXT NOT NULL,
    warehouse_pincode VARCHAR(10) NOT NULL,
    images TEXT[] NOT NULL DEFAULT '{}',
    quality_certificate_url TEXT,
    lab_test_report_no TEXT,
    is_organic BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    CONSTRAINT check_available_qty CHECK (available_quantity_quintals <= total_quantity_quintals)
);

-- Table: orders (Bulk grain purchase orders)
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE RESTRICT,
    quantity_quintals NUMERIC(10, 2) NOT NULL CHECK (quantity_quintals > 0),
    price_per_quintal NUMERIC(10, 2) NOT NULL CHECK (price_per_quintal > 0),
    grain_subtotal NUMERIC(12, 2) NOT NULL CHECK (grain_subtotal > 0),
    platform_fee NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    transport_fee NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    gst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount > 0),
    delivery_address TEXT NOT NULL,
    delivery_city TEXT NOT NULL,
    delivery_state TEXT NOT NULL,
    delivery_pincode VARCHAR(10) NOT NULL,
    delivery_verification_code VARCHAR(6) NOT NULL,
    delivery_code_verified BOOLEAN DEFAULT FALSE,
    order_status order_status NOT NULL DEFAULT 'PENDING_PAYMENT',
    carrier_name TEXT,
    tracking_number TEXT,
    vehicle_number TEXT,
    estimated_delivery_date DATE,
    actual_delivery_date TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Table: escrow_transactions (Escrow ledger and payout tracking)
CREATE TABLE IF NOT EXISTS public.escrow_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID UNIQUE NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    razorpay_signature TEXT,
    amount_locked NUMERIC(12, 2) NOT NULL CHECK (amount_locked > 0),
    platform_commission NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    farmer_payout_amount NUMERIC(12, 2) NOT NULL CHECK (farmer_payout_amount > 0),
    escrow_status escrow_status NOT NULL DEFAULT 'PENDING',
    locked_at TIMESTAMPTZ,
    released_at TIMESTAMPTZ,
    refunded_at TIMESTAMPTZ,
    payout_method TEXT DEFAULT 'UPI_INSTANT',
    payout_reference_id TEXT,
    payout_account_details JSONB,
    release_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Table: mandi_price_benchmarks (Cached Agmarknet daily price indicators)
CREATE TABLE IF NOT EXISTS public.mandi_price_benchmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    commodity_name TEXT NOT NULL,
    category crop_category NOT NULL,
    variety TEXT NOT NULL,
    state TEXT NOT NULL,
    market_mandi TEXT NOT NULL,
    min_price NUMERIC(10, 2) NOT NULL,
    modal_price NUMERIC(10, 2) NOT NULL,
    max_price NUMERIC(10, 2) NOT NULL,
    price_date DATE NOT NULL,
    trend TEXT DEFAULT 'STABLE',
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ----------------------------------------------------------------------------
-- 3. INDEXES FOR PERFORMANCE
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_listings_category ON public.listings(category);
CREATE INDEX IF NOT EXISTS idx_listings_fpo_id ON public.listings(fpo_id);
CREATE INDEX IF NOT EXISTS idx_listings_active_price ON public.listings(is_active, price_per_quintal);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_id ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_listing_id ON public.orders(listing_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status);
CREATE INDEX IF NOT EXISTS idx_escrow_order_id ON public.escrow_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_mandi_benchmarks_lookup ON public.mandi_price_benchmarks(commodity_name, state, price_date);

-- ----------------------------------------------------------------------------
-- 4. TRIGGERS & UTILITY FUNCTIONS
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_listings_updated_at ON public.listings;
CREATE TRIGGER set_listings_updated_at BEFORE UPDATE ON public.listings FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_orders_updated_at ON public.orders;
CREATE TRIGGER set_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_escrow_updated_at ON public.escrow_transactions;
CREATE TRIGGER set_escrow_updated_at BEFORE UPDATE ON public.escrow_transactions FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Automatically deduct available quantity when an order is created
CREATE OR REPLACE FUNCTION public.handle_order_inventory_deduction()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.listings
    SET available_quantity_quintals = available_quantity_quintals - NEW.quantity_quintals
    WHERE id = NEW.listing_id AND available_quantity_quintals >= NEW.quantity_quintals;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Insufficient grain quantity available in this listing.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS deduct_inventory_on_order ON public.orders;
CREATE TRIGGER deduct_inventory_on_order
AFTER INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.handle_order_inventory_deduction();

-- ----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mandi_price_benchmarks ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Public profiles are viewable by authenticated users" ON public.profiles;
CREATE POLICY "Public profiles are viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- Listings Policies
DROP POLICY IF EXISTS "Active grain listings are viewable by all users" ON public.listings;
CREATE POLICY "Active grain listings are viewable by all users"
ON public.listings FOR SELECT
USING (is_active = true OR auth.uid() = fpo_id);

DROP POLICY IF EXISTS "Farmers and FPOs can create new listings" ON public.listings;
CREATE POLICY "Farmers and FPOs can create new listings"
ON public.listings FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = fpo_id AND
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND (role = 'farmer_fpo' OR role = 'platform_admin')
    )
);

DROP POLICY IF EXISTS "Farmers and FPOs can update their own listings" ON public.listings;
CREATE POLICY "Farmers and FPOs can update their own listings"
ON public.listings FOR UPDATE
TO authenticated
USING (
    auth.uid() = fpo_id OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'platform_admin')
);

DROP POLICY IF EXISTS "Farmers can delete their own listings" ON public.listings;
CREATE POLICY "Farmers can delete their own listings"
ON public.listings FOR DELETE
TO authenticated
USING (
    auth.uid() = fpo_id OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'platform_admin')
);

-- Orders Policies
DROP POLICY IF EXISTS "Buyers and relevant FPOs can view their orders" ON public.orders;
CREATE POLICY "Buyers and relevant FPOs can view their orders"
ON public.orders FOR SELECT
TO authenticated
USING (
    auth.uid() = buyer_id OR
    EXISTS (
        SELECT 1 FROM public.listings
        WHERE listings.id = orders.listing_id AND listings.fpo_id = auth.uid()
    ) OR
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'platform_admin'
    )
);

DROP POLICY IF EXISTS "Bulk buyers can place orders" ON public.orders;
CREATE POLICY "Bulk buyers can place orders"
ON public.orders FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = buyer_id AND
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND (role = 'bulk_buyer' OR role = 'platform_admin')
    )
);

DROP POLICY IF EXISTS "Buyers, FPOs, and Admins can update order states" ON public.orders;
CREATE POLICY "Buyers, FPOs, and Admins can update order states"
ON public.orders FOR UPDATE
TO authenticated
USING (
    auth.uid() = buyer_id OR
    EXISTS (
        SELECT 1 FROM public.listings
        WHERE listings.id = orders.listing_id AND listings.fpo_id = auth.uid()
    ) OR
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'platform_admin'
    )
);

-- Escrow Transactions Policies
DROP POLICY IF EXISTS "Parties to an order and Admins can view escrow records" ON public.escrow_transactions;
CREATE POLICY "Parties to an order and Admins can view escrow records"
ON public.escrow_transactions FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.orders o
        JOIN public.listings l ON l.id = o.listing_id
        WHERE o.id = escrow_transactions.order_id
        AND (o.buyer_id = auth.uid() OR l.fpo_id = auth.uid())
    ) OR
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'platform_admin'
    )
);

DROP POLICY IF EXISTS "Platform Admins and System Service Roles can manage escrow" ON public.escrow_transactions;
CREATE POLICY "Platform Admins and System Service Roles can manage escrow"
ON public.escrow_transactions FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'platform_admin'
    )
);

-- Mandi Benchmarks Policies (Public Read)
DROP POLICY IF EXISTS "Mandi price benchmarks are publicly readable" ON public.mandi_price_benchmarks;
CREATE POLICY "Mandi price benchmarks are publicly readable"
ON public.mandi_price_benchmarks FOR SELECT
USING (true);

-- ----------------------------------------------------------------------------
-- 6. REALISTIC SEED DATA (Indian Agricultural Lots & Mandis)
-- ----------------------------------------------------------------------------

INSERT INTO public.mandi_price_benchmarks (commodity_name, category, variety, state, market_mandi, min_price, modal_price, max_price, price_date, trend)
VALUES
('Basmati Rice', 'rice', 'Traditional 1121', 'Haryana', 'Karnal Mandi', 4200.00, 4550.00, 4900.00, CURRENT_DATE, 'UP'),
('Sona Masoori Rice', 'rice', 'Raw Premium', 'Andhra Pradesh', 'Kurnool Mandi', 3400.00, 3650.00, 3900.00, CURRENT_DATE, 'STABLE'),
('Sharbati Wheat', 'wheat', 'MP Premium', 'Madhya Pradesh', 'Sehore Mandi', 3100.00, 3350.00, 3600.00, CURRENT_DATE, 'UP'),
('Lokwan Wheat', 'wheat', 'Grade 1', 'Maharashtra', 'Nashik Mandi', 2600.00, 2850.00, 3050.00, CURRENT_DATE, 'STABLE'),
('Chana Dal (Bengal Gram)', 'pulses', 'Desi Bold', 'Rajasthan', 'Bikaner Mandi', 5400.00, 5800.00, 6200.00, CURRENT_DATE, 'UP'),
('Toor / Arhar Dal', 'pulses', 'Goma Gold', 'Maharashtra', 'Latur Mandi', 8900.00, 9400.00, 9900.00, CURRENT_DATE, 'DOWN'),
('Moong Whole (Green Gram)', 'pulses', 'Shiny Green', 'Gujarat', 'Rajkot Mandi', 7100.00, 7550.00, 7900.00, CURRENT_DATE, 'STABLE'),
('Organic Ragi (Finger Millet)', 'coarse_grains', 'GPU-28', 'Karnataka', 'Mandya Mandi', 3300.00, 3600.00, 3950.00, CURRENT_DATE, 'UP'),
('Yellow Maize / Corn', 'coarse_grains', 'Poultry Grade', 'Bihar', 'Gulabbagh Mandi', 2100.00, 2300.00, 2450.00, CURRENT_DATE, 'STABLE')
ON CONFLICT DO NOTHING;
