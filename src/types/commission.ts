import type { CommissionRule, SettlementStatement } from './workflow';
export type AgencyType = 'Hotel' | 'DMC' | 'Travel Agent' | 'OTA' | 'Concierge' | 'Other';
export type CommissionType = 'percent' | 'flat';
export type CommissionBase = 'base_rate' | 'total_amount' | 'total_with_gratuity';
export type AgencyStatus = 'active' | 'suspended' | 'archived';

// How the agency's commission rate is determined.
// 'fixed'    — always use the agency's own commission_rate (legacy/default; overrides everything).
// 'standard' — inherit the operator's per-shuttle-route rate config (falls back to commission_rate).
export type RateMode = 'fixed' | 'standard';

// What the price columns headline for this agency.
// 'gross' — full revenue (legacy/default). 'net' — gross minus commission (what prepay agencies pay).
export type PriceMode = 'gross' | 'net';
export type AgentRole = 'agent' | 'gm';
export type PayoutMethod = 'ACH' | 'Wire' | 'Check' | 'Cash' | 'Other';
export type PayoutStatus = 'draft' | 'pending' | 'paid' | 'void';

export type AgencyClientType = 'company' | 'shuttle_client';

export interface AgencyClientLink {
  id: string;
  agency_id: string;
  operator_id: string;
  client_key: string;
  client_type: AgencyClientType;
  client_id: string;
  display_name_snapshot: string | null;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface Agency {
  id: string;
  operator_id: string;
  moovs_company_id: string | null;
  name: string;
  type: AgencyType;
  commission_rate: number;
  commission_type: CommissionType;
  commission_base: CommissionBase;
  rate_mode: RateMode;
  commission_rules?: CommissionRule[];
  price_mode: PriceMode;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  country: string | null;
  market_segment: string | null;
  payment_terms: string | null;
  contract_start: string | null;
  contract_end: string | null;
  status: AgencyStatus;
  portal_token: string;
  notes: string | null;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
  client_links?: AgencyClientLink[];
}

export interface Agent {
  id: string;
  agency_id: string;
  moovs_contact_id: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  role: AgentRole;
  department: string | null;
  status: 'active' | 'inactive';
  portal_token: string;
  created_at: string;
}

export interface Reservation {
  id: string;
  operator_id: string;
  moovs_trip_id: string;
  travel_day?: string | null;
  booking_timezone?: string | null;
  fact_origin?: 'live' | 'snapshot';
  facts_fetched_at?: string;
  moovs_request_id?: string | null;
  route_public_id?: string | null;
  refund_amount?: number | null;
  moovs_company_id: string | null;
  order_number: string | null;
  confirmation_number: string | null;
  pickup_date: string | null;
  pickup_location: string | null;
  dropoff_location: string | null;
  passenger_name: string | null;
  booking_contact_id: string | null;
  booking_contact_name: string | null;
  booking_contact_email: string | null;
  vehicle_type: string | null;
  trip_type: string | null;
  // 'trip' | 'shuttle' — origin of the booking. Route-based rates apply to shuttle bookings only.
  source?: string | null;
  // Shuttle route identity (only populated for shuttle bookings). Used to match operator route rates.
  shuttle_route_id?: string | null;
  shuttle_route_name?: string | null;
  shuttle_zone_key?: string | null;
  base_rate_amount: number;
  total_amount: number;
  total_with_gratuity: number;
  trip_status: string | null;
  synced_at: string;
  client_keys?: string[];
}

export interface ReservationAttribution {
  moovs_trip_id?: string; // Operator-scoped read index for unresolved historical reviews.
  id: string;
  reservation_id: string;
  agency_id: string;
  agent_id: string | null;
  commission_rate: number;
  commission_type: CommissionType;
  commission_base: CommissionBase;
  commission_amount: number;
  attributed_at: string;
  rule_source?: string;
}

export interface Payout {
  id: string;
  operator_id: string;
  agency_id: string;
  period_start: string;
  period_end: string;
  total_trips: number;
  total_revenue: number;
  total_commission: number;
  adjustments: number;
  net_payout: number;
  statement_snapshot?: SettlementStatement | null;
  method: PayoutMethod;
  reference_number: string | null;
  status: PayoutStatus;
  notes: string | null;
  date_paid: string | null;
  created_at: string;
  updated_at: string;
}

export interface PayoutReservation {
  id: string;
  payout_id: string;
  reservation_id: string;
  created_at: string;
}
