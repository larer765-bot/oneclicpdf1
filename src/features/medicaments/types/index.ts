// ============================================================================
// TYPES TYPESCRIPT - GESTION PHARMACIE
// Générés à partir du schéma Supabase (schema.sql)
// ============================================================================

// --- Enums ---
export type UserRole = 'admin' | 'pharmacien' | 'preparateur' | 'comptable' | 'livreur';
export type OrderStatus = 'draft' | 'pending' | 'confirmed' | 'shipped' | 'received' | 'cancelled';
export type SaleStatus = 'draft' | 'completed' | 'cancelled' | 'refunded';
export type PaymentMethod = 'cash' | 'card' | 'insurance' | 'mixed' | 'check' | 'transfer';
export type PrescriptionStatus = 'pending' | 'validated' | 'dispensed' | 'archived' | 'rejected';
export type StockMovementType = 'purchase' | 'sale' | 'adjustment' | 'return' | 'loss' | 'transfer' | 'expired';
export type AlertType = 'low_stock' | 'expiry_soon' | 'expired' | 'order_pending' | 'prescription_waiting' | 'system';
export type AlertPriority = 'low' | 'medium' | 'high' | 'critical';

// --- Base types ---
export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface PharmacyScoped {
  pharmacy_id: string;
}

// --- Pharmacie ---
export interface Pharmacy extends BaseEntity {
  name: string;
  siret: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string;
  phone: string | null;
  email: string | null;
  license_number: string | null;
  vat_number: string | null;
  logo_url: string | null;
  settings: PharmacySettings;
}

export interface PharmacySettings {
  currency: string;
  vat_rate: number;
  low_stock_threshold: number;
  expiry_alert_days: number;
  ticket_header: string;
  ticket_footer: string;
  label_printer: string;
  opening_hours: Record<string, { open: string; close: string; closed: boolean }>;
}

// --- Profils / Utilisateurs ---
export interface Profile extends BaseEntity, PharmacyScoped {
  id: string; // = auth.users.id
  role: UserRole;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  last_login_at: string | null;
}

// --- Catégories ---
export interface Category extends BaseEntity, PharmacyScoped {
  name: string;
  description: string | null;
  parent_id: string | null;
  color: string;
  icon: string | null;
  sort_order: number;
  is_active: boolean;
  children?: Category[];
}

// --- Fournisseurs ---
export interface Supplier extends BaseEntity, PharmacyScoped {
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string;
  siret: string | null;
  vat_number: string | null;
  payment_terms_days: number;
  discount_percent: number;
  is_active: boolean;
  notes: string | null;
}

// --- Médicaments ---
export interface Medication extends BaseEntity, PharmacyScoped {
  category_id: string | null;
  supplier_id: string | null;

  cip_code: string | null;
  cis_code: string | null;
  ean13: string | null;
  internal_ref: string | null;

  name: string;
  brand: string | null;
  dosage: string | null;
  form: string | null;
  packaging: string | null;

  is_generic: boolean;
  is_reimbursable: boolean;
  reimbursement_rate: number;
  prescription_required: boolean;
  controlled_substance: boolean;

  purchase_price_ht: number;
  sale_price_ttc: number;
  vat_rate: number;

  current_stock: number;
  min_stock_level: number;
  max_stock_level: number;
  batch_tracking: boolean;

  default_shelf_life_months: number;

  description: string | null;
  image_url: string | null;
  is_active: boolean;

  // Relations (populated via joins)
  category?: Category;
  supplier?: Supplier;
  batches?: MedicationBatch[];
  stock_status?: 'rupture' | 'low' | 'overstock' | 'ok';
  next_expiry_date?: string | null;
  days_to_expiry?: number | null;
}

// --- Lots / Batches ---
export interface MedicationBatch extends BaseEntity, PharmacyScoped {
  medication_id: string;
  batch_number: string;
  expiry_date: string; // ISO date
  purchase_price_ht: number;
  quantity_received: number;
  quantity_remaining: number;
  supplier_id: string | null;
  purchase_order_id: string | null;
  received_at: string;

  medication?: Medication;
  supplier?: Supplier;
  is_expired: boolean;
  is_expiring_soon: boolean; // dans les 30 jours
  days_to_expiry: number;
  value_at_risk: number; // sale_price_ttc * quantity_remaining
}

// --- Patients ---
export interface Patient extends BaseEntity, PharmacyScoped {
  first_name: string;
  last_name: string;
  birth_date: string | null; // ISO date
  gender: 'M' | 'F' | 'O' | null;

  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;

  social_security_number: string | null; // Chiffré côté app
  mutuelle_name: string | null;
  mutuelle_number: string | null;
  mutuelle_taux_remboursement: number;
  beneficiaire_rattache: string | null;

  allergies: string[];
  chronic_conditions: string[];
  current_treatments: string[];
  notes: string | null; // Notes pharmacien

  preferred_contact_method: 'sms' | 'email' | 'phone' | 'none';
  accept_marketing: boolean;
  accept_reminders: boolean;

  is_active: boolean;
  last_visit_at: string | null;

  full_name: string; // Computed
  age: number | null; // Computed
}

// --- Ordonnances ---
export interface Prescription extends BaseEntity, PharmacyScoped {
  patient_id: string;
  prescriber_name: string | null;
  prescriber_specialty: string | null;
  prescriber_phone: string | null;

  prescription_date: string; // ISO date
  expiry_date: string | null; // ISO date

  status: PrescriptionStatus;

  original_file_url: string | null;
  ocr_text: string | null;

  validated_by: string | null;
  validated_at: string | null;
  validation_notes: string | null;

  notes: string | null;

  // Relations
  patient?: Patient;
  validator?: Profile;
  items?: PrescriptionItem[];
  is_expired: boolean;
  days_until_expiry: number | null;
}

export interface PrescriptionItem extends BaseEntity {
  prescription_id: string;
  medication_id: string | null;

  medication_name: string;
  dosage: string | null;
  form: string | null;
  packaging: string | null;
  quantity_prescribed: number;
  posology: string | null;
  duration_days: number | null;
  substitution_allowed: boolean;

  quantity_dispensed: number;
  batch_id: string | null;
  dispensed_by: string | null;
  dispensed_at: string | null;

  medication?: Medication;
  batch?: MedicationBatch;
  dispenser?: Profile;
  remaining_to_dispense: number;
}

// --- Ventes ---
export interface Sale extends BaseEntity, PharmacyScoped {
  patient_id: string | null;
  user_id: string;
  ticket_number: string;
  status: SaleStatus;

  subtotal_ht: number;
  total_vat: number;
  total_ttc: number;
  discount_amount: number;
  discount_percent: number;

  payment_method: PaymentMethod;
  amount_paid: number;
  amount_change: number;
  insurance_reimbursement: number;

  prescription_id: string | null;
  notes: string | null;
  completed_at: string | null;

  // Relations
  patient?: Patient;
  user?: Profile;
  prescription?: Prescription;
  items?: SaleItem[];
}

export interface SaleItem extends BaseEntity {
  sale_id: string;
  medication_id: string;
  batch_id: string | null;

  medication_name: string;
  dosage: string | null;
  packaging: string | null;
  unit_price_ht: number;
  unit_price_ttc: number;
  vat_rate: number;
  quantity: number;
  discount_percent: number;
  line_total_ht: number;
  line_total_ttc: number;

  prescription_item_id: string | null;

  medication?: Medication;
  batch?: MedicationBatch;
  prescription_item?: PrescriptionItem;
}

// --- Achats / Commandes ---
export interface PurchaseOrder extends BaseEntity, PharmacyScoped {
  supplier_id: string;
  user_id: string;
  order_number: string;
  status: OrderStatus;

  ordered_at: string | null;
  expected_delivery_date: string | null; // ISO date
  received_at: string | null;

  subtotal_ht: number;
  total_vat: number;
  total_ttc: number;

  notes: string | null;

  supplier?: Supplier;
  user?: Profile;
  items?: PurchaseOrderItem[];
}

export interface PurchaseOrderItem extends BaseEntity {
  purchase_order_id: string;
  medication_id: string;

  quantity_ordered: number;
  unit_price_ht: number;
  vat_rate: number;
  discount_percent: number;
  line_total_ht: number;

  quantity_received: number;
  batch_numbers: string[];
  expiry_dates: string[]; // ISO dates

  medication?: Medication;
  quantity_pending: number;
}

// --- Mouvements de stock ---
export interface StockMovement extends BaseEntity, PharmacyScoped {
  medication_id: string;
  batch_id: string | null;
  user_id: string;

  movement_type: StockMovementType;
  quantity: number; // + entrée, - sortie
  quantity_before: number;
  quantity_after: number;

  reference_type: string | null;
  reference_id: string | null;

  unit_cost_ht: number | null;
  notes: string | null;

  medication?: Medication;
  batch?: MedicationBatch;
  user?: Profile;
}

// --- Inventaires ---
export interface Inventory extends BaseEntity, PharmacyScoped {
  user_id: string;
  name: string | null;
  status: 'draft' | 'in_progress' | 'completed' | 'validated';
  started_at: string | null;
  completed_at: string | null;
  validated_by: string | null;
  validated_at: string | null;
  notes: string | null;

  user?: Profile;
  validator?: Profile;
  items?: InventoryItem[];
}

export interface InventoryItem extends BaseEntity {
  inventory_id: string;
  medication_id: string;
  batch_id: string | null;

  system_quantity: number;
  counted_quantity: number;
  difference: number; // Computed/GENERATED
  unit_cost_ht: number | null;
  notes: string | null;
  counted_by: string | null;
  counted_at: string;

  medication?: Medication;
  batch?: MedicationBatch;
  counter?: Profile;
}

// --- Alertes ---
export interface Alert extends BaseEntity, PharmacyScoped {
  type: AlertType;
  priority: AlertPriority;
  title: string;
  message: string;

  reference_type: string | null;
  reference_id: string | null;

  is_read: boolean;
  is_dismissed: boolean;
  read_by: string | null;
  read_at: string | null;

  auto_resolve: boolean;

  reader?: Profile;
}

// --- Paramètres ---
export interface Setting extends BaseEntity, PharmacyScoped {
  key: string;
  value: unknown; // JSONB
  description: string | null;
  is_public: boolean;
}

// --- Audit ---
export interface AuditLog extends BaseEntity, PharmacyScoped {
  user_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  old_data: unknown | null; // JSONB
  new_data: unknown | null; // JSONB
  ip_address: string | null;
  user_agent: string | null;

  user?: Profile;
}

// --- Vues / Reporting ---
export interface CurrentStockView {
  id: string;
  name: string;
  brand: string | null;
  dosage: string | null;
  form: string | null;
  packaging: string | null;
  cip_code: string | null;
  ean13: string | null;
  current_stock: number;
  min_stock_level: number;
  max_stock_level: number;
  sale_price_ttc: number;
  purchase_price_ht: number;
  vat_rate: number;
  category_name: string | null;
  supplier_name: string | null;
  stock_status: 'rupture' | 'low' | 'overstock' | 'ok';
  next_expiry_date: string | null;
  days_to_expiry: number | null;
}

export interface DailySalesView {
  sale_date: string;
  nb_sales: number;
  total_ttc: number;
  total_vat: number;
  total_ht: number;
  avg_basket: number;
}

export interface TopMedicationView {
  id: string;
  name: string;
  brand: string | null;
  total_quantity_sold: number;
  total_revenue_ttc: number;
  total_revenue_ht: number;
  nb_transactions: number;
}

export interface ReorderSuggestionView {
  id: string;
  name: string;
  brand: string | null;
  current_stock: number;
  min_stock_level: number;
  max_stock_level: number;
  supplier_id: string | null;
  supplier_name: string | null;
  supplier_email: string | null;
  suggested_qty: number;
  purchase_price_ht: number;
}

export interface ExpiringSoonView {
  batch_id: string;
  medication_id: string;
  name: string;
  brand: string | null;
  batch_number: string;
  expiry_date: string;
  quantity_remaining: number;
  days_remaining: number;
  value_at_risk: number;
}

// --- API Response types ---
export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: unknown;
}

export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
}

// --- Form types (pour React Hook Form / Zod) ---
export interface MedicationFormData {
  category_id: string | '';
  supplier_id: string | '';
  cip_code: string;
  cis_code: string;
  ean13: string;
  internal_ref: string;
  name: string;
  brand: string;
  dosage: string;
  form: string;
  packaging: string;
  is_generic: boolean;
  is_reimbursable: boolean;
  reimbursement_rate: number;
  prescription_required: boolean;
  controlled_substance: boolean;
  purchase_price_ht: number;
  sale_price_ttc: number;
  vat_rate: number;
  min_stock_level: number;
  max_stock_level: number;
  batch_tracking: boolean;
  default_shelf_life_months: number;
  description: string;
  image_url: string;
  is_active: boolean;
}

export interface PatientFormData {
  first_name: string;
  last_name: string;
  birth_date: string;
  gender: 'M' | 'F' | 'O' | '';
  phone: string;
  email: string;
  address: string;
  city: string;
  postal_code: string;
  social_security_number: string;
  mutuelle_name: string;
  mutuelle_number: string;
  mutuelle_taux_remboursement: number;
  beneficiaire_rattache: string;
  allergies: string[];
  chronic_conditions: string[];
  current_treatments: string[];
  notes: string;
  preferred_contact_method: 'sms' | 'email' | 'phone' | 'none';
  accept_marketing: boolean;
  accept_reminders: boolean;
  is_active: boolean;
}

export interface SaleFormData {
  patient_id: string | '';
  items: SaleItemFormData[];
  payment_method: PaymentMethod;
  discount_percent: number;
  notes: string;
}

export interface SaleItemFormData {
  medication_id: string;
  batch_id: string | '';
  quantity: number;
  discount_percent: number;
  prescription_item_id: string | '';
}

export interface PurchaseOrderFormData {
  supplier_id: string;
  expected_delivery_date: string;
  items: PurchaseOrderItemFormData[];
  notes: string;
}

export interface PurchaseOrderItemFormData {
  medication_id: string;
  quantity_ordered: number;
  unit_price_ht: number;
  vat_rate: number;
  discount_percent: number;
}

// --- Dashboard / Stats ---
export interface DashboardStats {
  total_medications: number;
  low_stock_count: number;
  expiring_soon_count: number;
  expired_count: number;
  today_sales: number;
  today_revenue_ttc: number;
  pending_prescriptions: number;
  pending_orders: number;
  unread_alerts: number;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  date?: string;
}

// --- Hooks return types ---
export interface UseMedicationsReturn {
  medications: Medication[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  create: (data: MedicationFormData) => Promise<Medication>;
  update: (id: string, data: Partial<MedicationFormData>) => Promise<Medication>;
  delete: (id: string) => Promise<void>;
  getById: (id: string) => Promise<Medication | null>;
  search: (query: string) => Medication[];
  getLowStock: () => Medication[];
  getExpiringSoon: (days?: number) => MedicationBatch[];
}

export interface UsePatientsReturn {
  patients: Patient[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  create: (data: PatientFormData) => Promise<Patient>;
  update: (id: string, data: Partial<PatientFormData>) => Promise<Patient>;
  delete: (id: string) => Promise<void>;
  getById: (id: string) => Promise<Patient | null>;
  search: (query: string) => Patient[];
  getBySocialSecurity: (nir: string) => Promise<Patient | null>;
}

export interface UseSalesReturn {
  sales: Sale[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  create: (data: SaleFormData) => Promise<Sale>;
  update: (id: string, data: Partial<SaleFormData>) => Promise<Sale>;
  delete: (id: string) => Promise<void>;
  getById: (id: string) => Promise<Sale | null>;
  getTodaySales: () => Sale[];
  getSalesByDateRange: (start: string, end: string) => Promise<Sale[]>;
  completeSale: (id: string) => Promise<Sale>;
  cancelSale: (id: string) => Promise<Sale>;
}