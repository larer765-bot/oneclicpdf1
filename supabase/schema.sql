-- ============================================================================
-- SCHÉMA BASE DE DONNÉES - GESTION PHARMACIE (Supabase/PostgreSQL)
-- ============================================================================
-- Exécuter dans l'ordre dans l'éditeur SQL de Supabase
-- Active RLS (Row Level Security) sur toutes les tables
-- ============================================================================

-- 0. Extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. ENUMS ET TYPES PERSONNALISÉS
-- ============================================================================

CREATE TYPE user_role AS ENUM ('admin', 'pharmacien', 'preparateur', 'comptable', 'livreur');
CREATE TYPE order_status AS ENUM ('draft', 'pending', 'confirmed', 'shipped', 'received', 'cancelled');
CREATE TYPE sale_status AS ENUM ('draft', 'completed', 'cancelled', 'refunded');
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'insurance', 'mixed', 'check', 'transfer');
CREATE TYPE prescription_status AS ENUM ('pending', 'validated', 'dispensed', 'archived', 'rejected');
CREATE TYPE stock_movement_type AS ENUM ('purchase', 'sale', 'adjustment', 'return', 'loss', 'transfer', 'expired');
CREATE TYPE alert_type AS ENUM ('low_stock', 'expiry_soon', 'expired', 'order_pending', 'prescription_waiting', 'system');
CREATE TYPE alert_priority AS ENUM ('low', 'medium', 'high', 'critical');

-- ============================================================================
-- 2. TABLES CORE - UTILISATEURS ET PHARMACIE
-- ============================================================================

-- Profils utilisateurs (étend Supabase auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    pharmacy_id UUID NOT NULL, -- FK vers pharmacies (ajouté après)
    role user_role NOT NULL DEFAULT 'preparateur',
    full_name TEXT,
    phone TEXT,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pharmacie / Entreprise (multi-tenant ready, mais une seule pour l'instant)
CREATE TABLE pharmacies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    siret TEXT UNIQUE,
    address TEXT,
    city TEXT,
    postal_code TEXT,
    country TEXT DEFAULT 'France',
    phone TEXT,
    email TEXT,
    license_number TEXT, -- Numéro d'autorisation d'exercice
    vat_number TEXT, -- Numéro TVA intracommunautaire
    logo_url TEXT,
    settings JSONB DEFAULT '{
        "currency": "EUR",
        "vat_rate": 20,
        "low_stock_threshold": 10,
        "expiry_alert_days": 30,
        "ticket_header": "",
        "ticket_footer": "",
        "label_printer": "",
        "opening_hours": {}
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ajouter FK pharmacy_id vers pharmacies
ALTER TABLE profiles ADD CONSTRAINT fk_profiles_pharmacy
    FOREIGN KEY (pharmacy_id) REFERENCES pharmacies(id) ON DELETE RESTRICT;

-- ============================================================================
-- 3. MÉDICAMENTS ET CATALOGUE
-- ============================================================================

-- Catégories de médicaments
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL, -- Hiérarchie
    color TEXT DEFAULT '#3B82F6', -- Pour UI
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(pharmacy_id, name)
);

-- Fournisseurs
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    contact_name TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    city TEXT,
    postal_code TEXT,
    country TEXT DEFAULT 'France',
    siret TEXT,
    vat_number TEXT,
    payment_terms_days INTEGER DEFAULT 30,
    discount_percent DECIMAL(5,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Médicaments / Produits
CREATE TABLE medications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,

    -- Identification
    cip_code TEXT, -- Code CIP (identifiant national français)
    cis_code TEXT, -- Code CIS (identifiant substance)
    ean13 TEXT, -- Code-barres EAN-13
    internal_ref TEXT, -- Référence interne

    -- Informations produit
    name TEXT NOT NULL,
    brand TEXT, -- Marque / Laboratoire
    dosage TEXT, -- Ex: "500mg", "10mg/5ml"
    form TEXT, -- Forme: comprimé, gélule, sirop, pommade, etc.
    packaging TEXT, -- Conditionnement: "Boîte de 30", "Flacon 100ml"

    -- Classification
    is_generic BOOLEAN DEFAULT false,
    is_reimbursable BOOLEAN DEFAULT true, -- Remboursable par la SS
    reimbursement_rate DECIMAL(5,2) DEFAULT 65, -- Taux de remboursement %
    prescription_required BOOLEAN DEFAULT false, -- Sur ordonnance
    controlled_substance BOOLEAN DEFAULT false, -- Stupéfiants, etc.

    -- Prix
    purchase_price_ht DECIMAL(10,2) NOT NULL DEFAULT 0, -- Prix achat HT
    sale_price_ttc DECIMAL(10,2) NOT NULL DEFAULT 0, -- Prix vente TTC
    vat_rate DECIMAL(5,2) DEFAULT 20, -- Taux TVA applicable

    -- Stock
    current_stock INTEGER NOT NULL DEFAULT 0,
    min_stock_level INTEGER DEFAULT 10, -- Seuil alerte rupture
    max_stock_level INTEGER DEFAULT 500, -- Seuil surstock
    batch_tracking BOOLEAN DEFAULT true, -- Gestion par lots

    -- Péremption
    default_shelf_life_months INTEGER DEFAULT 36, -- Durée de vie par défaut

    -- Métadonnées
    description TEXT,
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(pharmacy_id, cip_code),
    UNIQUE(pharmacy_id, internal_ref)
);

-- Lots / Batches (traçabilité complète)
CREATE TABLE medication_batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medication_id UUID NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    batch_number TEXT NOT NULL,
    expiry_date DATE NOT NULL,
    purchase_price_ht DECIMAL(10,2) NOT NULL,
    quantity_received INTEGER NOT NULL DEFAULT 0,
    quantity_remaining INTEGER NOT NULL DEFAULT 0,
    supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
    purchase_order_id UUID, -- FK vers purchase_orders (ajouté après)
    received_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(medication_id, batch_number)
);

-- ============================================================================
-- 4. CLIENTS / PATIENTS
-- ============================================================================

CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,

    -- Identité
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    birth_date DATE,
    gender TEXT CHECK (gender IN ('M', 'F', 'O')),

    -- Contact
    phone TEXT,
    email TEXT,
    address TEXT,
    city TEXT,
    postal_code TEXT,

    -- Santé (données sensibles - RGPD)
    social_security_number TEXT, -- NIR (chiffré côté app)
    mutuelle_name TEXT,
    mutuelle_number TEXT,
    mutuelle_taux_remboursement DECIMAL(5,2) DEFAULT 0,
    beneficiaire_rattache TEXT, -- Pour les ayants droit

    -- Médical
    allergies TEXT[], -- Array d'allergies connues
    chronic_conditions TEXT[], -- Pathologies chroniques
    current_treatments TEXT[], -- Traitements en cours
    notes TEXT, -- Notes pharmacien (confidentielles)

    -- Préférences
    preferred_contact_method TEXT CHECK (preferred_contact_method IN ('sms', 'email', 'phone', 'none')) DEFAULT 'sms',
    accept_marketing BOOLEAN DEFAULT false,
    accept_reminders BOOLEAN DEFAULT true,

    -- Métadonnées
    is_active BOOLEAN DEFAULT true,
    last_visit_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(pharmacy_id, social_security_number)
);

-- Ordonnances
CREATE TABLE prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    prescriber_name TEXT, -- Nom du médecin
    prescriber_specialty TEXT,
    prescriber_phone TEXT,

    -- Dates
    prescription_date DATE NOT NULL,
    expiry_date DATE, -- Validité de l'ordonnance (généralement 3 mois)

    -- Statut
    status prescription_status DEFAULT 'pending',

    -- Fichiers
    original_file_url TEXT, -- PDF/image uploadé
    ocr_text TEXT, -- Texte extrait par OCR

    -- Validation
    validated_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    validated_at TIMESTAMPTZ,
    validation_notes TEXT,

    -- Métadonnées
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lignes d'ordonnance (médicaments prescrits)
CREATE TABLE prescription_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
    medication_id UUID REFERENCES medications(id) ON DELETE SET NULL, -- Peut être null si non trouvé en base

    -- Infos médicament (copiées pour archivage légal 10 ans)
    medication_name TEXT NOT NULL,
    dosage TEXT,
    form TEXT,
    packaging TEXT,
    quantity_prescribed INTEGER NOT NULL,
    posology TEXT, -- Posologie: "1 cp matin midi soir"
    duration_days INTEGER, -- Durée du traitement
    substitution_allowed BOOLEAN DEFAULT true,

    -- Dispensation
    quantity_dispensed INTEGER DEFAULT 0,
    batch_id UUID REFERENCES medication_batches(id) ON DELETE SET NULL,
    dispensed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    dispensed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 5. VENTES (POS)
-- ============================================================================

-- Ventes / Tickets
CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL, -- Optionnel (vente comptoir)
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT, -- Qui a fait la vente

    -- Numérotation
    ticket_number TEXT NOT NULL, -- Ex: "2024-001234"

    -- Statut
    status sale_status DEFAULT 'draft',

    -- Montants
    subtotal_ht DECIMAL(12,2) NOT NULL DEFAULT 0,
    total_vat DECIMAL(12,2) NOT NULL DEFAULT 0,
    total_ttc DECIMAL(12,2) NOT NULL DEFAULT 0,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    discount_percent DECIMAL(5,2) DEFAULT 0,

    -- Paiement
    payment_method payment_method DEFAULT 'cash',
    amount_paid DECIMAL(12,2) DEFAULT 0,
    amount_change DECIMAL(12,2) DEFAULT 0,
    insurance_reimbursement DECIMAL(12,2) DEFAULT 0, -- Part mutuelle

    -- Ordonnance liée
    prescription_id UUID REFERENCES prescriptions(id) ON DELETE SET NULL,

    -- Métadonnées
    notes TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(pharmacy_id, ticket_number)
);

-- Lignes de vente
CREATE TABLE sale_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    medication_id UUID NOT NULL REFERENCES medications(id) ON DELETE RESTRICT,
    batch_id UUID REFERENCES medication_batches(id) ON DELETE SET NULL,

    -- Infos figées pour archivage
    medication_name TEXT NOT NULL,
    dosage TEXT,
    packaging TEXT,
    unit_price_ht DECIMAL(10,2) NOT NULL,
    unit_price_ttc DECIMAL(10,2) NOT NULL,
    vat_rate DECIMAL(5,2) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    discount_percent DECIMAL(5,2) DEFAULT 0,
    line_total_ht DECIMAL(12,2) NOT NULL,
    line_total_ttc DECIMAL(12,2) NOT NULL,

    -- Dispensation (pour ordonnances)
    prescription_item_id UUID REFERENCES prescription_items(id) ON DELETE SET NULL,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 6. ACHATS / COMMANDES FOURNISSEURS
-- ============================================================================

CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT, -- Qui a passé la commande

    -- Numérotation
    order_number TEXT NOT NULL, -- Ex: "PO-2024-00123"

    -- Statut
    status order_status DEFAULT 'draft',

    -- Dates
    ordered_at TIMESTAMPTZ,
    expected_delivery_date DATE,
    received_at TIMESTAMPTZ,

    -- Montants
    subtotal_ht DECIMAL(12,2) NOT NULL DEFAULT 0,
    total_vat DECIMAL(12,2) NOT NULL DEFAULT 0,
    total_ttc DECIMAL(12,2) NOT NULL DEFAULT 0,

    -- Métadonnées
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(pharmacy_id, order_number)
);

CREATE TABLE purchase_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    medication_id UUID NOT NULL REFERENCES medications(id) ON DELETE RESTRICT,

    quantity_ordered INTEGER NOT NULL DEFAULT 1,
    unit_price_ht DECIMAL(10,2) NOT NULL,
    vat_rate DECIMAL(5,2) NOT NULL,
    discount_percent DECIMAL(5,2) DEFAULT 0,
    line_total_ht DECIMAL(12,2) NOT NULL,

    -- Réception
    quantity_received INTEGER DEFAULT 0,
    batch_numbers TEXT[], -- Numéros de lots reçus
    expiry_dates DATE[], -- Dates de péremption correspondantes

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 7. MOUVEMENTS DE STOCK (Journal complet pour traçabilité)
-- ============================================================================

CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    medication_id UUID NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
    batch_id UUID REFERENCES medication_batches(id) ON DELETE SET NULL,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,

    movement_type stock_movement_type NOT NULL,
    quantity INTEGER NOT NULL, -- Positif = entrée, Négatif = sortie
    quantity_before INTEGER NOT NULL,
    quantity_after INTEGER NOT NULL,

    -- Références
    reference_type TEXT, -- 'sale', 'purchase', 'adjustment', 'prescription', 'inventory'
    reference_id UUID, -- ID de la vente, commande, etc.

    -- Prix (pour valorisation)
    unit_cost_ht DECIMAL(10,2), -- Coût unitaire au moment du mouvement

    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour performance
CREATE INDEX idx_stock_movements_medication_date ON stock_movements(medication_id, created_at DESC);
CREATE INDEX idx_stock_movements_batch ON stock_movements(batch_id);

-- ============================================================================
-- 8. INVENTAIRES PHYSIQUES
-- ============================================================================

CREATE TABLE inventories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,

    name TEXT, -- Ex: "Inventaire annuel 2024"
    status TEXT CHECK (status IN ('draft', 'in_progress', 'completed', 'validated')) DEFAULT 'draft',
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    validated_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    validated_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inventory_id UUID NOT NULL REFERENCES inventories(id) ON DELETE CASCADE,
    medication_id UUID NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
    batch_id UUID REFERENCES medication_batches(id) ON DELETE SET NULL,

    system_quantity INTEGER NOT NULL, -- Quantité théorique en base
    counted_quantity INTEGER NOT NULL, -- Quantité physiquement comptée
    difference INTEGER GENERATED ALWAYS AS (counted_quantity - system_quantity) STORED,
    unit_cost_ht DECIMAL(10,2),
    notes TEXT,
    counted_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    counted_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(inventory_id, medication_id, batch_id)
);

-- ============================================================================
-- 9. ALERTES ET NOTIFICATIONS
-- ============================================================================

CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,

    type alert_type NOT NULL,
    priority alert_priority NOT NULL DEFAULT 'medium',

    title TEXT NOT NULL,
    message TEXT NOT NULL,

    -- Référence optionnelle
    reference_type TEXT, -- 'medication', 'batch', 'order', 'prescription', 'patient'
    reference_id UUID,

    -- État
    is_read BOOLEAN DEFAULT false,
    is_dismissed BOOLEAN DEFAULT false,
    read_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    read_at TIMESTAMPTZ,

    -- Pour alertes récurrentes (ex: stock bas)
    auto_resolve BOOLEAN DEFAULT true, -- Se résout auto si condition disparait

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_alerts_pharmacy_unread ON alerts(pharmacy_id, is_read, is_dismissed) WHERE is_read = false AND is_dismissed = false;

-- ============================================================================
-- 10. PARAMÈTRES ET CONFIGURATION
-- ============================================================================

CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    key TEXT NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT false, -- Accessible côté client
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(pharmacy_id, key)
);

-- ============================================================================
-- 11. JOURNAL D'AUDIT (Traçabilité RGPD / Sécurité)
-- ============================================================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,

    action TEXT NOT NULL, -- 'create', 'read', 'update', 'delete', 'login', 'export', 'print'
    resource_type TEXT NOT NULL, -- 'medication', 'patient', 'sale', 'prescription', etc.
    resource_id UUID,

    old_data JSONB, -- État avant modification
    new_data JSONB, -- État après modification

    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_pharmacy_date ON audit_logs(pharmacy_id, created_at DESC);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);

-- ============================================================================
-- 12. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Activer RLS sur toutes les tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacies ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescription_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventories ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Politique : utilisateur ne voit que les données de sa pharmacie
CREATE POLICY "pharmacy_isolation" ON profiles
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON pharmacies
    USING (id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON categories
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON suppliers
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON medications
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON medication_batches
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON patients
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON prescriptions
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON prescription_items
    USING (prescription_id IN (SELECT id FROM prescriptions WHERE pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid())));

CREATE POLICY "pharmacy_isolation" ON sales
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON sale_items
    USING (sale_id IN (SELECT id FROM sales WHERE pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid())));

CREATE POLICY "pharmacy_isolation" ON purchase_orders
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON purchase_order_items
    USING (purchase_order_id IN (SELECT id FROM purchase_orders WHERE pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid())));

CREATE POLICY "pharmacy_isolation" ON stock_movements
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON inventories
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON inventory_items
    USING (inventory_id IN (SELECT id FROM inventories WHERE pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid())));

CREATE POLICY "pharmacy_isolation" ON alerts
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON settings
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "pharmacy_isolation" ON audit_logs
    USING (pharmacy_id = (SELECT pharmacy_id FROM profiles WHERE id = auth.uid()));

-- Politiques par rôle pour profiles
CREATE POLICY "admin_manage_users" ON profiles
    FOR ALL USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

CREATE POLICY "pharmacien_manage_medications" ON medications
    FOR ALL USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'pharmacien'))
    );

CREATE POLICY "comptable_read_sales" ON sales
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'comptable', 'pharmacien'))
    );

-- ============================================================================
-- 13. FONCTIONS ET TRIGGERS UTILES
-- ============================================================================

-- Trigger updated_at automatique
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Appliquer sur toutes les tables avec updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacies_updated_at BEFORE UPDATE ON pharmacies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medications_updated_at BEFORE UPDATE ON medications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_prescriptions_updated_at BEFORE UPDATE ON prescriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sales_updated_at BEFORE UPDATE ON sales FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_purchase_orders_updated_at BEFORE UPDATE ON purchase_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_inventories_updated_at BEFORE UPDATE ON inventories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Fonction : Générer numéro de ticket vente
CREATE OR REPLACE FUNCTION generate_ticket_number(p_pharmacy_id UUID)
RETURNS TEXT AS $$
DECLARE
    v_year TEXT := TO_CHAR(NOW(), 'YYYY');
    v_seq INTEGER;
BEGIN
    LOCK TABLE sales IN EXCLUSIVE MODE;
    SELECT COALESCE(MAX(CAST(SPLIT_PART(ticket_number, '-', 2) AS INTEGER)), 0) + 1
    INTO v_seq
    FROM sales
    WHERE pharmacy_id = p_pharmacy_id
    AND ticket_number LIKE v_year || '-%';
    RETURN v_year || '-' || LPAD(v_seq::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction : Générer numéro commande achat
CREATE OR REPLACE FUNCTION generate_order_number(p_pharmacy_id UUID)
RETURNS TEXT AS $$
DECLARE
    v_year TEXT := TO_CHAR(NOW(), 'YYYY');
    v_seq INTEGER;
BEGIN
    LOCK TABLE purchase_orders IN EXCLUSIVE MODE;
    SELECT COALESCE(MAX(CAST(SPLIT_PART(order_number, '-', 3) AS INTEGER)), 0) + 1
    INTO v_seq
    FROM purchase_orders
    WHERE pharmacy_id = p_pharmacy_id
    AND order_number LIKE 'PO-' || v_year || '-%';
    RETURN 'PO-' || v_year || '-' || LPAD(v_seq::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger : Auto-générer ticket_number à l'insertion vente
CREATE OR REPLACE FUNCTION set_ticket_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.ticket_number IS NULL OR NEW.ticket_number = '' THEN
        NEW.ticket_number := generate_ticket_number(NEW.pharmacy_id);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trigger_set_ticket_number BEFORE INSERT ON sales FOR EACH ROW EXECUTE FUNCTION set_ticket_number();

-- Trigger : Auto-générer order_number à l'insertion commande
CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
        NEW.order_number := generate_order_number(NEW.pharmacy_id);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trigger_set_order_number BEFORE INSERT ON purchase_orders FOR EACH ROW EXECUTE FUNCTION set_order_number();

-- ============================================================================
-- 14. VUES UTILES POUR REPORTING
-- ============================================================================

-- Vue : Stock actuel avec alertes
CREATE VIEW v_current_stock AS
SELECT
    m.id,
    m.name,
    m.brand,
    m.dosage,
    m.form,
    m.packaging,
    m.cip_code,
    m.ean13,
    m.current_stock,
    m.min_stock_level,
    m.max_stock_level,
    m.sale_price_ttc,
    m.purchase_price_ht,
    m.vat_rate,
    c.name AS category_name,
    s.name AS supplier_name,
    CASE
        WHEN m.current_stock <= 0 THEN 'rupture'
        WHEN m.current_stock <= m.min_stock_level THEN 'low'
        WHEN m.current_stock >= m.max_stock_level THEN 'overstock'
        ELSE 'ok'
    END AS stock_status,
    -- Prochaine péremption
    (
        SELECT MIN(mb.expiry_date)
        FROM medication_batches mb
        WHERE mb.medication_id = m.id
        AND mb.quantity_remaining > 0
        AND mb.expiry_date >= CURRENT_DATE
    ) AS next_expiry_date,
    -- Jours avant péremption
    (
        SELECT MIN(mb.expiry_date) - CURRENT_DATE
        FROM medication_batches mb
        WHERE mb.medication_id = m.id
        AND mb.quantity_remaining > 0
        AND mb.expiry_date >= CURRENT_DATE
    ) AS days_to_expiry
FROM medications m
LEFT JOIN categories c ON m.category_id = c.id
LEFT JOIN suppliers s ON m.supplier_id = s.id
WHERE m.is_active = true;

-- Vue : Ventes du jour
CREATE VIEW v_daily_sales AS
SELECT
    DATE(created_at) AS sale_date,
    COUNT(*) AS nb_sales,
    SUM(total_ttc) AS total_ttc,
    SUM(total_vat) AS total_vat,
    SUM(subtotal_ht) AS total_ht,
    AVG(total_ttc) AS avg_basket
FROM sales
WHERE status = 'completed'
GROUP BY DATE(created_at)
ORDER BY sale_date DESC;

-- Vue : Top médicaments vendus (30 derniers jours)
CREATE VIEW v_top_medications AS
SELECT
    m.id,
    m.name,
    m.brand,
    SUM(si.quantity) AS total_quantity_sold,
    SUM(si.line_total_ttc) AS total_revenue_ttc,
    SUM(si.line_total_ht) AS total_revenue_ht,
    COUNT(DISTINCT s.id) AS nb_transactions
FROM sale_items si
JOIN sales s ON si.sale_id = s.id
JOIN medications m ON si.medication_id = m.id
WHERE s.status = 'completed'
AND s.created_at >= NOW() - INTERVAL '30 days'
GROUP BY m.id, m.name, m.brand
ORDER BY total_quantity_sold DESC;

-- Vue : Médicaments à commander (stock bas)
CREATE VIEW v_reorder_suggestions AS
SELECT
    m.id,
    m.name,
    m.brand,
    m.current_stock,
    m.min_stock_level,
    m.max_stock_level,
    m.supplier_id,
    s.name AS supplier_name,
    s.email AS supplier_email,
    (m.max_stock_level - m.current_stock) AS suggested_qty,
    m.purchase_price_ht
FROM medications m
LEFT JOIN suppliers s ON m.supplier_id = s.id
WHERE m.is_active = true
AND m.current_stock <= m.min_stock_level
AND m.supplier_id IS NOT NULL
ORDER BY (m.min_stock_level - m.current_stock) DESC;

-- Vue : Péremptions à venir (30 jours)
CREATE VIEW v_expiring_soon AS
SELECT
    mb.id AS batch_id,
    m.id AS medication_id,
    m.name,
    m.brand,
    mb.batch_number,
    mb.expiry_date,
    mb.quantity_remaining,
    mb.expiry_date - CURRENT_DATE AS days_remaining,
    m.sale_price_ttc * mb.quantity_remaining AS value_at_risk
FROM medication_batches mb
JOIN medications m ON mb.medication_id = m.id
WHERE mb.quantity_remaining > 0
AND mb.expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'
ORDER BY mb.expiry_date ASC;

-- ============================================================================
-- 15. DONNÉES DE DÉPART (SEED)
-- ============================================================================

-- Insérer une pharmacie par défaut (à adapter)
INSERT INTO pharmacies (id, name, siret, address, city, postal_code, phone, email, license_number)
VALUES (
    '00000000-0000-0000-0000-000000000001'::UUID,
    'Pharmacie Centrale',
    '12345678901234',
    '123 Rue de la République',
    'Paris',
    '75001',
    '01 23 45 67 89',
    'contact@pharmacie-centrale.fr',
    'PHARM-75-001'
) ON CONFLICT (id) DO NOTHING;

-- Catégories de base
INSERT INTO categories (pharmacy_id, name, description, icon, sort_order) VALUES
('00000000-0000-0000-0000-000000000001', 'Antalgiques', 'Médicaments contre la douleur', '💊', 1),
('00000000-0000-0000-0000-000000000001', 'Antibiotiques', 'Antibiotiques sur ordonnance', '🦠', 2),
('00000000-0000-0000-0000-000000000001', 'Digestifs', 'Troubles digestifs', '🫃', 3),
('00000000-0000-0000-0000-000000000001', 'Respiratoire', 'Voies respiratoires', '🫁', 4),
('00000000-0000-0000-0000-000000000001', 'Dermatologie', 'Soins de la peau', '🩹', 5),
('00000000-0000-0000-0000-000000000001', 'Vitamines/Compléments', 'Suppléments nutritionnels', '💪', 6),
('00000000-0000-0000-0000-000000000001', 'Matériel médical', 'Dispositifs médicaux', '🏥', 7),
('00000000-0000-0000-0000-000000000001', 'Hygiene/Soins', 'Hygiène et soins quotidiens', '🧴', 8)
ON CONFLICT (pharmacy_id, name) DO NOTHING;

-- ============================================================================
-- FIN DU SCHÉMA
-- ============================================================================