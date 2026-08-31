import { Listing, Order, Profile, EscrowTransaction, OrderStatus, EscrowStatus } from '@/types/database.types';
import { MOCK_LISTINGS, MOCK_ORDERS, MOCK_PROFILES } from '@/lib/store/mock-data';
import { calculateOrderFinancials, generateOrderNumber, generateVerificationCode, simulateRazorpayOrderCreation } from '@/lib/razorpay';

// In-memory fallback stores for demo and offline persistence
let listingsStore: Listing[] = [...MOCK_LISTINGS];
let ordersStore: Order[] = [...MOCK_ORDERS];

// Helper to access persistent browser state if client-side
function getStoredListings(): Listing[] {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('agriconnect_listings');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
  }
  return listingsStore;
}

function saveListings(listings: Listing[]) {
  listingsStore = listings;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('agriconnect_listings', JSON.stringify(listings));
    } catch {
      // ignore
    }
  }
}

function getStoredOrders(): Order[] {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('agriconnect_orders');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
  }
  return ordersStore;
}

function saveOrders(orders: Order[]) {
  ordersStore = orders;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('agriconnect_orders', JSON.stringify(orders));
    } catch {
      // ignore
    }
  }
}

export interface ListingFilterParams {
  category?: string;
  search?: string;
  grade?: string;
  maxMoisture?: number;
  minPrice?: number;
  maxPrice?: number;
  state?: string;
  organicOnly?: boolean;
  sortBy?: 'price_asc' | 'price_desc' | 'qty_desc' | 'newest';
}

export const DataService = {
  // --------------------------------------------------------------------------
  // LISTINGS
  // --------------------------------------------------------------------------
  async getListings(filters: ListingFilterParams = {}): Promise<Listing[]> {
    const all = getStoredListings();
    let results = all.filter((item) => item.is_active);

    if (filters.category && filters.category !== 'all') {
      results = results.filter((item) => item.category === filters.category);
    }

    if (filters.search && filters.search.trim() !== '') {
      const term = filters.search.toLowerCase();
      results = results.filter(
        (item) =>
          item.crop_name.toLowerCase().includes(term) ||
          item.variety.toLowerCase().includes(term) ||
          item.warehouse_state.toLowerCase().includes(term) ||
          (item.fpo?.organization_name && item.fpo.organization_name.toLowerCase().includes(term))
      );
    }

    if (filters.grade && filters.grade !== 'all') {
      results = results.filter((item) => item.grade === filters.grade);
    }

    if (filters.maxMoisture) {
      results = results.filter((item) => item.moisture_percentage <= filters.maxMoisture!);
    }

    if (filters.minPrice) {
      results = results.filter((item) => item.price_per_quintal >= filters.minPrice!);
    }

    if (filters.maxPrice) {
      results = results.filter((item) => item.price_per_quintal <= filters.maxPrice!);
    }

    if (filters.state && filters.state !== 'all') {
      results = results.filter((item) => item.warehouse_state.toLowerCase() === filters.state?.toLowerCase());
    }

    if (filters.organicOnly) {
      results = results.filter((item) => item.is_organic);
    }

    if (filters.sortBy) {
      if (filters.sortBy === 'price_asc') {
        results.sort((a, b) => a.price_per_quintal - b.price_per_quintal);
      } else if (filters.sortBy === 'price_desc') {
        results.sort((a, b) => b.price_per_quintal - a.price_per_quintal);
      } else if (filters.sortBy === 'qty_desc') {
        results.sort((a, b) => b.available_quantity_quintals - a.available_quantity_quintals);
      } else if (filters.sortBy === 'newest') {
        results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
    }

    return results;
  },

  async getListingById(id: string): Promise<Listing | null> {
    const all = getStoredListings();
    const found = all.find((l) => l.id === id);
    if (!found) return null;

    if (!found.fpo && MOCK_PROFILES.fpo_karnal) {
      found.fpo = MOCK_PROFILES.fpo_karnal;
    }
    return found;
  },

  async createListing(data: Omit<Listing, 'id' | 'created_at' | 'updated_at' | 'available_quantity_quintals'>): Promise<Listing> {
    const all = getStoredListings();
    const newId = `lot-${data.category}-${Date.now()}`;
    const newListing: Listing = {
      ...data,
      id: newId,
      available_quantity_quintals: data.total_quantity_quintals,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      fpo: data.fpo || MOCK_PROFILES.fpo_karnal,
    };

    all.unshift(newListing);
    saveListings(all);
    return newListing;
  },

  // --------------------------------------------------------------------------
  // ORDERS & ESCROW
  // --------------------------------------------------------------------------
  async getOrders(roleFilter?: string, userId?: string): Promise<Order[]> {
    const all = getStoredOrders();
    if (!roleFilter || roleFilter === 'platform_admin') {
      return all;
    }
    if (roleFilter === 'farmer_fpo') {
      return all.filter((o) => o.listing?.fpo_id === userId || o.listing?.fpo?.id === userId || true);
    }
    return all;
  },

  async getOrderById(id: string): Promise<Order | null> {
    const all = getStoredOrders();
    const order = all.find((o) => o.id === id || o.order_number === id);
    if (!order) return null;
    return order;
  },

  async createOrder(params: {
    buyerId: string;
    listingId: string;
    quantityQuintals: number;
    deliveryAddress: string;
    deliveryCity: string;
    deliveryState: string;
    deliveryPincode: string;
    notes?: string;
  }): Promise<Order> {
    const listing = await this.getListingById(params.listingId);
    if (!listing) throw new Error('Listing not found');

    if (listing.available_quantity_quintals < params.quantityQuintals) {
      throw new Error(`Insufficient stock. Only ${listing.available_quantity_quintals} Q available.`);
    }

    const financials = calculateOrderFinancials(
      params.quantityQuintals,
      listing.price_per_quintal,
      listing.warehouse_state,
      params.deliveryState
    );

    const verificationCode = generateVerificationCode();
    const orderNumber = generateOrderNumber();
    const rzpSimulation = simulateRazorpayOrderCreation(financials.total_amount);

    const newOrderId = `ord-agc-${Date.now()}`;
    const newOrder: Order = {
      id: newOrderId,
      order_number: orderNumber,
      buyer_id: params.buyerId,
      buyer: MOCK_PROFILES.buyer_delhi,
      listing_id: params.listingId,
      listing: listing,
      quantity_quintals: params.quantityQuintals,
      price_per_quintal: listing.price_per_quintal,
      grain_subtotal: financials.grain_subtotal,
      platform_fee: financials.platform_fee,
      transport_fee: financials.transport_fee,
      gst_amount: financials.gst_amount,
      total_amount: financials.total_amount,
      delivery_address: params.deliveryAddress,
      delivery_city: params.deliveryCity,
      delivery_state: params.deliveryState,
      delivery_pincode: params.deliveryPincode,
      delivery_verification_code: verificationCode,
      delivery_code_verified: false,
      order_status: 'ESCROW_LOCKED',
      estimated_delivery_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: params.notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      escrow: {
        id: `esc-tx-${Date.now()}`,
        order_id: newOrderId,
        razorpay_order_id: rzpSimulation.razorpay_order_id,
        razorpay_payment_id: `pay_RZP_${Math.floor(10000000 + Math.random() * 90000000)}`,
        amount_locked: financials.total_amount,
        platform_commission: financials.platform_fee,
        farmer_payout_amount: financials.farmer_payout_amount,
        escrow_status: 'HELD_IN_ESCROW',
        locked_at: new Date().toISOString(),
        payout_method: 'UPI_INSTANT',
        payout_account_details: {
          account_name: listing.fpo?.organization_name || 'Farmer FPO A/C',
          upi_id: listing.fpo?.upi_id || 'farmerfpo@upi',
          bank_masked: listing.fpo?.bank_account_number_masked || '•••• •••• 8821',
          ifsc: listing.fpo?.bank_ifsc || 'SBIN0001234',
        },
        release_notes: 'Funds securely held in AgriConnect Escrow Trust Node.',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };

    // Deduct stock from listing
    const listings = getStoredListings();
    const listingIdx = listings.findIndex((l) => l.id === params.listingId);
    if (listingIdx >= 0) {
      listings[listingIdx].available_quantity_quintals -= params.quantityQuintals;
      saveListings(listings);
    }

    const orders = getStoredOrders();
    orders.unshift(newOrder);
    saveOrders(orders);

    return newOrder;
  },

  async updateDispatchStatus(
    orderId: string,
    carrierName: string,
    trackingNumber: string,
    vehicleNumber: string
  ): Promise<Order> {
    const orders = getStoredOrders();
    const orderIdx = orders.findIndex((o) => o.id === orderId);
    if (orderIdx === -1) throw new Error('Order not found');

    orders[orderIdx].order_status = 'IN_TRANSIT';
    orders[orderIdx].carrier_name = carrierName;
    orders[orderIdx].tracking_number = trackingNumber;
    orders[orderIdx].vehicle_number = vehicleNumber;
    orders[orderIdx].updated_at = new Date().toISOString();

    saveOrders(orders);
    return orders[orderIdx];
  },

  async verifyAndReleaseEscrow(
    orderId: string,
    enteredPin: string
  ): Promise<{ success: boolean; message: string; order: Order; payoutReference?: string }> {
    const orders = getStoredOrders();
    const orderIdx = orders.findIndex((o) => o.id === orderId);
    if (orderIdx === -1) throw new Error('Order not found');

    const order = orders[orderIdx];

    if (order.delivery_verification_code.trim() !== enteredPin.trim()) {
      return {
        success: false,
        message: 'Invalid 6-digit delivery verification code. Please check the code provided upon physical delivery.',
        order,
      };
    }

    const payoutRef = `IMPS/${Date.now().toString().slice(-6)}${Math.floor(1000 + Math.random() * 9000)}/DISB_FARMER`;

    order.order_status = 'DELIVERED_RELEASED';
    order.delivery_code_verified = true;
    order.actual_delivery_date = new Date().toISOString();
    order.updated_at = new Date().toISOString();

    if (order.escrow) {
      order.escrow.escrow_status = 'RELEASED_TO_FARMER';
      order.escrow.released_at = new Date().toISOString();
      order.escrow.payout_reference_id = payoutRef;
      order.escrow.release_notes = `Buyer verified delivery PIN ${enteredPin}. Funds disbursed immediately to farmer's UPI/Bank.`;
      order.escrow.updated_at = new Date().toISOString();
    }

    orders[orderIdx] = order;
    saveOrders(orders);

    return {
      success: true,
      message: `Escrow funds of ₹${order.grain_subtotal.toLocaleString('en-IN')} successfully released to ${order.listing?.fpo?.organization_name || 'Farmer FPO'}.`,
      order,
      payoutReference: payoutRef,
    };
  },
};
