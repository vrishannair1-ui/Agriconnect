export type UserRole = 'farmer_fpo' | 'bulk_buyer' | 'platform_admin';

export type CropCategory = 'rice' | 'wheat' | 'pulses' | 'coarse_grains' | 'oilseeds';

export type GrainGrade = 'Grade A' | 'Grade B' | 'Fair Average Quality (FAQ)';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'ESCROW_LOCKED'
  | 'IN_TRANSIT'
  | 'DELIVERED_RELEASED'
  | 'CANCELLED'
  | 'DISPUTED';

export type EscrowStatus =
  | 'PENDING'
  | 'HELD_IN_ESCROW'
  | 'RELEASED_TO_FARMER'
  | 'REFUNDED'
  | 'DISPUTE_HELD';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  organization_name?: string;
  gstin?: string;
  mandi_license_no?: string;
  state: string;
  district: string;
  pincode?: string;
  warehouse_address?: string;
  bank_account_name?: string;
  bank_account_number_masked?: string;
  bank_ifsc?: string;
  upi_id?: string;
  avatar_url?: string;
  is_verified?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Listing {
  id: string;
  fpo_id: string;
  fpo?: Profile;
  crop_name: string;
  category: CropCategory;
  variety: string;
  grade: GrainGrade;
  moisture_percentage: number;
  foreign_matter_percentage?: number;
  bag_weight_kg: number;
  packaging_type: string;
  total_quantity_quintals: number;
  available_quantity_quintals: number;
  price_per_quintal: number;
  min_order_quantity_quintals: number;
  benchmark_mandi_price?: number;
  mandi_benchmark_source?: string;
  harvest_date: string;
  warehouse_state: string;
  warehouse_district: string;
  warehouse_pincode: string;
  images: string[];
  quality_certificate_url?: string;
  lab_test_report_no?: string;
  is_organic?: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  buyer_id: string;
  buyer?: Profile;
  listing_id: string;
  listing?: Listing;
  quantity_quintals: number;
  price_per_quintal: number;
  grain_subtotal: number;
  platform_fee: number;
  transport_fee: number;
  gst_amount: number;
  total_amount: number;
  delivery_address: string;
  delivery_city: string;
  delivery_state: string;
  delivery_pincode: string;
  delivery_verification_code: string;
  delivery_code_verified: boolean;
  order_status: OrderStatus;
  carrier_name?: string;
  tracking_number?: string;
  vehicle_number?: string;
  estimated_delivery_date?: string;
  actual_delivery_date?: string;
  notes?: string;
  escrow?: EscrowTransaction;
  created_at: string;
  updated_at: string;
}

export interface EscrowTransaction {
  id: string;
  order_id: string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  amount_locked: number;
  platform_commission: number;
  farmer_payout_amount: number;
  escrow_status: EscrowStatus;
  locked_at?: string;
  released_at?: string;
  refunded_at?: string;
  payout_method: string;
  payout_reference_id?: string;
  payout_account_details?: {
    account_name?: string;
    upi_id?: string;
    bank_masked?: string;
    ifsc?: string;
  };
  release_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface MandiBenchmark {
  id: string;
  commodity_name: string;
  category: CropCategory;
  variety: string;
  state: string;
  market_mandi: string;
  min_price: number;
  modal_price: number;
  max_price: number;
  price_date: string;
  trend: 'UP' | 'DOWN' | 'STABLE';
}

export interface MandiBenchmarkResponse {
  benchmark: MandiBenchmark;
  comparison: {
    diff_from_modal: number;
    percentage_diff: number;
    sentiment: 'COMPETITIVE' | 'AVERAGE' | 'PREMIUM';
    recommendation: string;
  };
}
