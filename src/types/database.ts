export type OrderStatus =
  | 'WHATSAPP_PENDING'
  | 'CUSTOMER_SENT'
  | 'STORE_CONFIRMED'
  | 'CANCELLED'
  | 'Awaiting Shipping Charge'
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus =
  | 'Awaiting Confirmation'
  | 'Payment Pending'
  | 'Payment Confirmed';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'customer' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  storage_path: string | null;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  product_code: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  colour: string;
  fabric_type: string;
  category_id: string | null;
  collection_name: string | null;
  stock_quantity: number;
  is_available: boolean;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  images?: ProductImage[];
}

export interface StoreSettings {
  id: number;
  store_name: string;
  tagline: string;
  business_whatsapp_number: string;
  store_contact_number: string;
  store_email: string;
  store_address: string;
  courier_charges: number;
  free_shipping_threshold: number | null;
  website_announcement: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_code: string;
  colour: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface CustomerDetails {
  id: string;
  order_id: string;
  full_name: string;
  mobile_number: string;
  whatsapp_number: string;
  delivery_address: string;
  city: string;
  district: string;
  state: string;
  pin_code: string;
  delivery_instructions: string | null;
  created_at: string;
}

export type WhatsAppNotificationStatus =
  | 'PENDING'
  | 'SENT'
  | 'DELIVERED'
  | 'FAILED';

export interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal: number;
  courier_charges: number | null;
  courier_confirmed: boolean;
  grand_total: number | null;
  whatsapp_opened: boolean;
  whatsapp_status?: WhatsAppNotificationStatus;
  whatsapp_message_id?: string | null;
  whatsapp_store_status?: 'PENDING' | 'SENT' | 'FAILED';
  whatsapp_error?: string | null;
  whatsapp_retry_count?: number;
  whatsapp_sent_at?: string | null;
  whatsapp_delivered_at?: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  customer_details?: CustomerDetails | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CheckoutFormData {
  full_name: string;
  delivery_address: string;
  city: string;
  state: string;
}

export interface CreateOrderResult {
  order_id: string;
  order_number: string;
  subtotal: number;
  courier_charges: number | null;
  courier_confirmed: boolean;
  grand_total: number | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  whatsapp_status?: WhatsAppNotificationStatus;
}
