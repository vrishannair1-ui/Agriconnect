import { EscrowStatus, Order, EscrowTransaction, OrderStatus } from '@/types/database.types';

export interface BulkOrderCalculation {
  quantity_quintals: number;
  price_per_quintal: number;
  grain_subtotal: number;
  platform_fee: number;
  transport_fee: number;
  gst_amount: number;
  total_amount: number;
  farmer_payout_amount: number;
}

export function calculateOrderFinancials(
  quantityQuintals: number,
  pricePerQuintal: number,
  originState?: string,
  destinationState?: string
): BulkOrderCalculation {
  const grain_subtotal = Math.round(quantityQuintals * pricePerQuintal);
  // Platform fee: 1% of grain value
  const platform_fee = Math.round(grain_subtotal * 0.01);
  
  // Transport estimation: approx ₹150 per quintal interstate, ₹75 intrastate
  const isInterstate = originState && destinationState && originState.toLowerCase() !== destinationState.toLowerCase();
  const ratePerQuintal = isInterstate ? 160 : 85;
  const transport_fee = Math.max(3000, Math.round(quantityQuintals * ratePerQuintal));

  // 5% GST on services (transport + platform fee)
  const gst_amount = Math.round((platform_fee + transport_fee) * 0.05);

  const total_amount = grain_subtotal + platform_fee + transport_fee + gst_amount;
  const farmer_payout_amount = grain_subtotal;

  return {
    quantity_quintals: quantityQuintals,
    price_per_quintal: pricePerQuintal,
    grain_subtotal,
    platform_fee,
    transport_fee,
    gst_amount,
    total_amount,
    farmer_payout_amount,
  };
}

export function generateVerificationCode(): string {
  // Generate random 6-digit secure delivery OTP
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateOrderNumber(): string {
  const randomSuffix = Math.floor(10000 + Math.random() * 90000);
  return `AGC-ORD-${randomSuffix}`;
}

export function simulateRazorpayOrderCreation(amount: number) {
  const rzpOrderId = `order_RZP_${Date.now().toString().slice(-8)}${Math.floor(100 + Math.random() * 900)}`;
  return {
    razorpay_order_id: rzpOrderId,
    amount_paise: amount * 100,
    currency: 'INR',
    escrow_account: 'AgriConnect Escrow Trust Node - ICICI Escrow A/C #00192847192',
  };
}
