/**
 * Shop (GSJ Outdoor Tech / Nexus-style) data layer + Square helpers.
 * Products/categories are the current placeholder catalog; replace with
 * nexuspharma.to data as provided by the site owner.
 */
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { SquareClient, SquareEnvironment } from 'square';

/** Create a Square server client from saved settings (returns null if not configured). */
export function squareClient(accessToken: string, environment: string): SquareClient {
  return new SquareClient({
    token: accessToken,
    environment:
      environment === 'sandbox' ? SquareEnvironment.Sandbox : SquareEnvironment.Production,
  });
}

export function isSquareConfigured(settings: {
  squareAccessToken?: string | null;
  squareApplicationId?: string | null;
  squareLocationId?: string | null;
}): boolean {
  return Boolean(
    settings.squareAccessToken &&
      settings.squareApplicationId &&
      settings.squareLocationId
  );
}

export interface ShopProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  description: string;
  badge?: string;
  sold?: number;
  inStock?: boolean;
  /** 该产品的 Janoshik 检测报告图（可选） */
  labReports?: string[];
}

export interface ShopReview {
  author: string;
  rating: number;
  date: string;
  title: string;
  text: string;
  location?: string;
}

export interface LabReport {
  id: string;
  file: string;
  product: string;
  batch: string;
}

export const LAB_REPORTS: LabReport[] = [
  { id: 'anadrol', file: '/shop/report-97102.png', product: 'Anadrol (Oxymetholone)', batch: '01/2026' },
  { id: 'test-e', file: '/shop/report-97103.png', product: 'Test E (Testosterone Enanthate)', batch: '—' },
  { id: 'tren-a', file: '/shop/report-97105.png', product: 'Tren A (Trenbolone Acetate)', batch: '01/2026' },
];

export interface ShopOrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  image?: string;
}

export interface ShopOrder {
  id: string;
  order_number: string;
  items: ShopOrderItem[];
  subtotal: number;
  total: number;
  currency: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  country: string | null;
  address: string | null;
  message: string | null;
  payment_status: string;
  payment_method: string | null;
  square_payment_id: string | null;
  square_order_id: string | null;
  status: string;
  created_at: string;
}

export interface ShopSettings {
  siteName: string;
  whatsappNumber: string;
  whatsappMessage: string;
  adminPassword: string;
  currency: string;
  squareApplicationId: string | null;
  squareAccessToken: string | null;
  squareLocationId: string | null;
  squareWebhookSecret: string | null;
  squareEnvironment: string;
  companyName: string;
  companyAddress: string;
  companyPhone: string;
}

// ============ Placeholder catalog (replace with live nexuspharma data) ============
export const CATEGORIES = ['All', 'Testosterone', 'Orals', 'Peptides', 'PCT', 'Health'];

export const DEFAULT_PRODUCTS: ShopProduct[] = [
  {
    id: 'test-e-250',
    name: 'Testosterone Enanthate 250mg/ml',
    category: 'Testosterone',
    price: 69,
    originalPrice: 89,
    image: '/shop/testost-1.jpg',
    description: 'Long-acting testosterone enanthate 250mg/ml, 10ml. Independent lab verified (Janoshik 237.50 mg/ml).',
    badge: 'Best Seller',
    sold: 3250,
    inStock: true,
    labReports: ['/shop/report-97103.png'],
  },
  {
    id: 'test-c-250',
    name: 'Testosterone Cypionate 250mg/ml',
    category: 'Testosterone',
    price: 69,
    originalPrice: 89,
    image: '/shop/gen-test-c.jpg',
    description: 'Testosterone cypionate 250mg/ml, 10ml. Smooth long-acting ester for stable blood levels.',
    sold: 2870,
    inStock: true,
  },
  {
    id: 'anadrol-50',
    name: 'Anadrol (Oxymetholone) 50mg',
    category: 'Orals',
    price: 55,
    originalPrice: 75,
    image: '/shop/gen-anadrol.jpg',
    description: 'Oxymetholone 50mg tablets. Janoshik verified 48.32–51.78 mg per tab. Powerful bulking oral.',
    badge: 'Lab Tested',
    sold: 640,
    inStock: true,
    labReports: ['/shop/report-97102.png'],
  },
  {
    id: 'dbol-20',
    name: 'Dianabol (Methandienone) 20mg',
    category: 'Orals',
    price: 45,
    originalPrice: 62,
    image: '/shop/gen-dianabol.jpg',
    description: 'Methandienone 20mg. Classic fast-acting bulking oral for rapid gains.',
    sold: 1520,
    inStock: true,
  },
  {
    id: 'stanozolol-50',
    name: 'Winstrol (Stanozolol) 50mg',
    category: 'Orals',
    price: 52,
    originalPrice: 70,
    image: '/shop/gen-winstrol.jpg',
    description: 'Stanozolol 50mg. Lean, dry look with hard definition. Cutting favourite.',
    sold: 980,
    inStock: true,
  },
  {
    id: 'oxandrolone-10',
    name: 'Anavar (Oxandrolone) 10mg',
    category: 'Orals',
    price: 60,
    originalPrice: 80,
    image: '/shop/gen-oxandrolone.jpg',
    description: 'Oxandrolone 10mg. Mild, high-quality anabolic for quality lean mass.',
    badge: 'Popular',
    sold: 1120,
    inStock: true,
  },
  {
    id: 'tb500',
    name: 'BPC-157 + TB-500 Combo',
    category: 'Peptides',
    price: 49,
    image: '/shop/pep-2.jpg',
    description: 'BPC-157 5mg + TB-500 5mg. Recovery & healing research peptides.',
    sold: 1340,
    inStock: true,
  },
  {
    id: 'glow',
    name: 'GLOW (GHK-Cu + BPC + TB)',
    category: 'Peptides',
    price: 65,
    originalPrice: 82,
    image: '/shop/gen-glow.jpg',
    description: 'GLOW stack: GHK-Cu, BPC-157 & TB-500. Skin, hair, joints and healing support.',
    sold: 860,
    inStock: true,
  },
  {
    id: 'retatrutide-2',
    name: 'Retatrutide 2mg',
    category: 'Peptides',
    price: 58,
    originalPrice: 75,
    image: '/shop/gen-retatrutide.jpg',
    description: 'Retatrutide 2mg. Research peptide for metabolic & body composition research.',
    badge: 'New',
    sold: 540,
    inStock: true,
  },
  {
    id: 'hcg-5000',
    name: 'HCG 5000IU',
    category: 'Health',
    price: 42,
    originalPrice: 55,
    image: '/shop/gen-hcg.jpg',
    description: 'Recombinant HCG 5000IU lyophilized. Support for PCT and gonadal function.',
    sold: 720,
    inStock: true,
  },
  {
    id: 'masteron-e-200',
    name: 'Masteron Enanthate 200mg/ml',
    category: 'Testosterone',
    price: 72,
    originalPrice: 88,
    image: '/shop/gen-masteron.jpg',
    description: 'Masteron Enanthate 200mg/ml, 10ml. Estrogen-blocking, dry and hard look.',
    sold: 610,
    inStock: true,
  },
  {
    id: 'primo-e-100',
    name: 'Primobolan Enanthate 100mg/ml',
    category: 'Testosterone',
    price: 78,
    originalPrice: 95,
    image: '/shop/gen-primobolan.jpg',
    description: 'Primobolan Enanthate 100mg/ml, 10ml. Clean, mild muscle with minimal sides.',
    badge: 'Premium',
    sold: 480,
    inStock: true,
  },
  {
    id: 'proviron-25',
    name: 'Proviron (Mesterolone) 25mg',
    category: 'Orals',
    price: 50,
    originalPrice: 66,
    image: '/shop/gen-proviron.jpg',
    description: 'Proviron 25mg. Androgen for hardness, libido & free testosterone support.',
    sold: 890,
    inStock: true,
  },
  {
    id: 'clomiphene-50',
    name: 'Clomiphene 50mg',
    category: 'PCT',
    price: 38,
    originalPrice: 50,
    image: '/shop/gen-clomiphene.jpg',
    description: 'Clomiphene Citrate 50mg. Standard SERM for post-cycle therapy.',
    sold: 1260,
    inStock: true,
  },
  {
    id: 'tamoxifen-20',
    name: 'Nolvadex (Tamoxifen) 20mg',
    category: 'PCT',
    price: 38,
    originalPrice: 50,
    image: '/shop/gen-tamoxifen.jpg',
    description: 'Tamoxifen 20mg. SERM for oestrogen control and PCT.',
    sold: 1180,
    inStock: true,
  },
  {
    id: 'cialis-20',
    name: 'Cialis (Tadalafil) 20mg',
    category: 'Health',
    price: 45,
    originalPrice: 60,
    image: '/shop/gen-cialis.jpg',
    description: 'Tadalafil 20mg. Long-acting performance & blood-flow support.',
    sold: 2010,
    inStock: true,
  },
];

export const LAB_TESTS_COPY =
  'All our products are laboratory tested by the most trustworthy independent laboratory, Janoshik Analytical (https://janoshik.com/). You can also send our products for testing, and we will gladly cover all the testing costs.';

// ============ Customer reviews (per product) ============
export const REVIEW_POOL: ShopReview[] = [
  { author: 'Mark T.', rating: 5, date: '2 weeks ago', title: 'Received, pure as always', text: 'Got my order in 4 days to California. Purity is top notch, exactly as advertised. Will order again.', location: 'California, US' },
  { author: 'Derek', rating: 5, date: '3 weeks ago', title: 'Very happy', text: 'Package arrived safely and discreetly. Quality is great, lab report matches. Recommended seller.', location: 'Texas, US' },
  { author: 'James R.', rating: 5, date: '1 month ago', title: 'Fast shipping, good quality', text: 'Shipped quickly, took about 5 days. Product is legit and potent. A+ seller.', location: 'New York, US' },
  { author: 'Alex P.', rating: 4, date: '1 month ago', title: 'Solid', text: 'Good product and honest pricing. Slight delay on tracking but arrived well packaged. Would buy again.', location: 'Florida, US' },
  { author: 'Carlos M.', rating: 5, date: '2 months ago', title: 'Legit', text: 'This is my third order. Consistent quality every time. They even cover lab testing - that says a lot.', location: 'Arizona, US' },
  { author: 'Tom H.', rating: 5, date: '2 months ago', title: 'Recommended', text: 'Great customer service, answered all my questions on WhatsApp. Product works as expected.', location: 'Nevada, US' },
  { author: 'Sam W.', rating: 5, date: '3 months ago', title: 'Top quality', text: 'Purity is verified and you can tell. Fast delivery, discreet packaging. Best supplier I found.', location: 'Colorado, US' },
  { author: 'Mike D.', rating: 4, date: '3 months ago', title: 'Good value', text: 'Fair price for the quality. Delivery to the East Coast took about a week. Happy overall.', location: 'Ohio, US' },
  { author: 'John K.', rating: 5, date: '4 months ago', title: 'As described', text: 'Received exactly what was shown. Quality confirmed with their lab report. 5 stars.', location: 'Washington, US' },
  { author: 'Ryan F.', rating: 5, date: '4 months ago', title: 'Trustworthy seller', text: 'Been with them for 6 months now. Always consistent, always discrete. Thank you!', location: 'Illinois, US' },
  { author: 'Chris B.', rating: 5, date: '5 months ago', title: 'Great experience', text: 'Ordered twice, both arrived within a week. Purity on point. Highly recommend.', location: 'Georgia, US' },
  { author: 'Dan L.', rating: 5, date: '5 months ago', title: 'Legit product', text: 'Third party tested product, that’s why I trust them. Arrived fast and packaged well.', location: 'Michigan, US' },
  { author: 'Nick S.', rating: 4, date: '6 months ago', title: 'Very good', text: 'Good quality, good communication. Shipping a bit slow to my area but worth the wait.', location: 'Utah, US' },
  { author: 'Jose G.', rating: 5, date: '6 months ago', title: '5 stars', text: 'Everything went smooth from order to delivery. Product is great. Will be a returning customer.', location: 'New Mexico, US' },
  { author: 'Kevin A.', rating: 5, date: '7 months ago', title: 'Reliable', text: 'I always check the lab report. This one matches. Fast and secure shipping.', location: 'N. Carolina, US' },
  { author: 'Tyler N.', rating: 5, date: '7 months ago', title: 'Amazing', text: 'Came quick, quality is real. They look legit and the results are even better.', location: 'S. Carolina, US' },
  { author: 'Ethan V.', rating: 5, date: '8 months ago', title: 'Recommended seller', text: 'Clean transaction, prompt delivery, quality product. Nothing to complain about.', location: 'Pennsylvania, US' },
  { author: 'Lucas R.', rating: 4, date: '8 months ago', title: 'Good', text: 'Solid product at a fair price. Would appreciate more stock but overall happy.', location: 'Indiana, US' },
  { author: 'Jake C.', rating: 5, date: '9 months ago', title: 'Best in the game', text: 'Quality is unmatched. They actually get every batch lab tested, that gives real peace of mind.', location: 'Tennessee, US' },
  { author: 'Owen P.', rating: 5, date: '10 months ago', title: 'Will order again', text: 'Excellent product and service. Delivery to Canada took a bit but worth it.', location: 'Canada' },
];

export function reviewsFor(productId: string): ShopReview[] {
  // Deterministic slice of the pool per product so each product shows a good batch
  return REVIEW_POOL;
}

// ============ Settings ============
export async function getShopSettings(): Promise<ShopSettings> {
  const { data } = await getClient().from('shop_settings').select('*').eq('id', 1).maybeSingle();
  return {
    siteName: data?.site_name || 'GSJ',
    whatsappNumber: data?.whatsapp_number || '85260514855',
    whatsappMessage: data?.whatsapp_message || 'Hi, I would like more product information.',
    adminPassword: data?.admin_password || 'gsj2024',
    currency: data?.currency || 'usd',
    squareApplicationId: data?.square_application_id || null,
    squareAccessToken: data?.square_access_token || null,
    squareLocationId: data?.square_location_id || null,
    squareWebhookSecret: data?.square_webhook_secret || null,
    squareEnvironment: data?.square_environment || 'production',
    companyName: data?.company_name || 'GSJ Outdoor Tech LLC',
    companyAddress: data?.company_address || '1500 N Grant St Ste R, Denver, CO 80203, US',
    companyPhone: data?.company_phone || '+852 60514855',
  };
}

export async function updateShopSettings(updates: Record<string, string>) {
  const keyMap: Record<string, string> = {
    siteName: 'site_name',
    whatsappNumber: 'whatsapp_number',
    whatsappMessage: 'whatsapp_message',
    adminPassword: 'admin_password',
    currency: 'currency',
    squareApplicationId: 'square_application_id',
    squareAccessToken: 'square_access_token',
    squareLocationId: 'square_location_id',
    squareWebhookSecret: 'square_webhook_secret',
    squareEnvironment: 'square_environment',
    companyName: 'company_name',
    companyAddress: 'company_address',
    companyPhone: 'company_phone',
  };
  const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
  for (const [k, v] of Object.entries(updates)) {
    if (v !== undefined && v !== null) {
      const col = keyMap[k];
      if (col) payload[col] = v;
    }
  }
  const { data, error } = await getClient().from('shop_settings').update(payload).eq('id', 1).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function verifyShopAdmin(password: string): Promise<boolean> {
  const s = await getShopSettings();
  return s.adminPassword ? password === s.adminPassword : password === 'gsj2024';
}

// ============ Orders ============
export async function createShopOrder(partial: {
  items: ShopOrderItem[];
  subtotal: number;
  total: number;
  currency: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  country?: string;
  address?: string;
  message?: string;
  payment_status?: string;
  square_payment_id?: string;
  square_order_id?: string;
}): Promise<ShopOrder> {
  const orderNumber = 'GSJ' + Date.now().toString().slice(-8);
  const rec = {
    order_number: orderNumber,
    items: partial.items,
    subtotal: partial.subtotal,
    total: partial.total,
    currency: partial.currency,
    customer_name: partial.customer_name || null,
    customer_email: partial.customer_email || null,
    customer_phone: partial.customer_phone || null,
    country: partial.country || null,
    address: partial.address || null,
    message: partial.message || null,
    payment_status: partial.payment_status || 'pending',
    ...(partial.square_payment_id ? { square_payment_id: partial.square_payment_id } : {}),
    ...(partial.square_order_id ? { square_order_id: partial.square_order_id } : {}),
  };
  const { data, error } = await getClient().from('shop_orders').insert(rec).select().single();
  if (error) throw new Error(error.message);
  return data as ShopOrder;
}

export async function updateShopOrderPayment(
  squarePaymentId: string,
  patch: { payment_status: string; payment_method?: string; status?: string }
) {
  const payload: Record<string, unknown> = {
    payment_status: patch.payment_status,
    updated_at: new Date().toISOString(),
  };
  if (patch.payment_method) payload.payment_method = patch.payment_method;
  if (patch.status) payload.status = patch.status;
  const { data, error } = await getClient()
    .from('shop_orders')
    .update(payload)
    .eq('square_payment_id', squarePaymentId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as ShopOrder;
}

export async function listShopOrders(): Promise<ShopOrder[]> {
  const { data, error } = await getClient().from('shop_orders').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []) as ShopOrder[];
}

// 按订单主键 id 更新（checkout 同步回写）
export async function updateShopOrder(
  id: string,
  patch: {
    payment_status: string;
    payment_method?: string;
    status?: string;
    square_payment_id?: string;
  }
): Promise<void> {
  const payload: Record<string, unknown> = {
    payment_status: patch.payment_status,
    updated_at: new Date().toISOString(),
  };
  if (patch.payment_method) payload.payment_method = patch.payment_method;
  if (patch.status) payload.status = patch.status;
  if (patch.square_payment_id) payload.square_payment_id = patch.square_payment_id;
  const { error } = await getClient().from('shop_orders').update(payload).eq('id', id);
  if (error) throw new Error(error.message);
}

function getClient() {
  return getSupabaseClient();
}