// ============================================================================
// TYPES SUPABASE GÉNÉRÉS (à partir de schema.sql)
// Pour utiliser avec @supabase/supabase-js et createBrowserClient<Database>
// ============================================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          pharmacy_id: string;
          role: 'admin' | 'pharmacien' | 'preparateur' | 'comptable' | 'livreur';
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          is_active: boolean;
          last_login_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          pharmacy_id: string;
          role?: 'admin' | 'pharmacien' | 'preparateur' | 'comptable' | 'livreur';
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
          last_login_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          role?: 'admin' | 'pharmacien' | 'preparateur' | 'comptable' | 'livreur';
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
          last_login_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'fk_profiles_pharmacy';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          }
        ];
      };
      pharmacies: {
        Row: {
          id: string;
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
          settings: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          siret?: string | null;
          address?: string | null;
          city?: string | null;
          postal_code?: string | null;
          country?: string;
          phone?: string | null;
          email?: string | null;
          license_number?: string | null;
          vat_number?: string | null;
          logo_url?: string | null;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          siret?: string | null;
          address?: string | null;
          city?: string | null;
          postal_code?: string | null;
          country?: string;
          phone?: string | null;
          email?: string | null;
          license_number?: string | null;
          vat_number?: string | null;
          logo_url?: string | null;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          pharmacy_id: string;
          name: string;
          description: string | null;
          parent_id: string | null;
          color: string;
          icon: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          name: string;
          description?: string | null;
          parent_id?: string | null;
          color?: string;
          icon?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          name?: string;
          description?: string | null;
          parent_id?: string | null;
          color?: string;
          icon?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'categories_parent_id_fkey';
            columns: ['parent_id'];
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'categories_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          }
        ];
      };
      suppliers: {
        Row: {
          id: string;
          pharmacy_id: string;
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
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          name: string;
          contact_name?: string | null;
          email?: string | null;
          phone?: string | null;
          address?: string | null;
          city?: string | null;
          postal_code?: string | null;
          country?: string;
          siret?: string | null;
          vat_number?: string | null;
          payment_terms_days?: number;
          discount_percent?: number;
          is_active?: boolean;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          name?: string;
          contact_name?: string | null;
          email?: string | null;
          phone?: string | null;
          address?: string | null;
          city?: string | null;
          postal_code?: string | null;
          country?: string;
          siret?: string | null;
          vat_number?: string | null;
          payment_terms_days?: number;
          discount_percent?: number;
          is_active?: boolean;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'suppliers_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          }
        ];
      };
      medications: {
        Row: {
          id: string;
          pharmacy_id: string;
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
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          category_id?: string | null;
          supplier_id?: string | null;
          cip_code?: string | null;
          cis_code?: string | null;
          ean13?: string | null;
          internal_ref?: string | null;
          name: string;
          brand?: string | null;
          dosage?: string | null;
          form?: string | null;
          packaging?: string | null;
          is_generic?: boolean;
          is_reimbursable?: boolean;
          reimbursement_rate?: number;
          prescription_required?: boolean;
          controlled_substance?: boolean;
          purchase_price_ht: number;
          sale_price_ttc: number;
          vat_rate?: number;
          current_stock?: number;
          min_stock_level?: number;
          max_stock_level?: number;
          batch_tracking?: boolean;
          default_shelf_life_months?: number;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          category_id?: string | null;
          supplier_id?: string | null;
          cip_code?: string | null;
          cis_code?: string | null;
          ean13?: string | null;
          internal_ref?: string | null;
          name?: string;
          brand?: string | null;
          dosage?: string | null;
          form?: string | null;
          packaging?: string | null;
          is_generic?: boolean;
          is_reimbursable?: boolean;
          reimbursement_rate?: number;
          prescription_required?: boolean;
          controlled_substance?: boolean;
          purchase_price_ht?: number;
          sale_price_ttc?: number;
          vat_rate?: number;
          current_stock?: number;
          min_stock_level?: number;
          max_stock_level?: number;
          batch_tracking?: boolean;
          default_shelf_life_months?: number;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'medications_category_id_fkey';
            columns: ['category_id'];
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'medications_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'medications_supplier_id_fkey';
            columns: ['supplier_id'];
            referencedRelation: 'suppliers';
            referencedColumns: ['id'];
          }
        ];
      };
      medication_batches: {
        Row: {
          id: string;
          medication_id: string;
          pharmacy_id: string;
          batch_number: string;
          expiry_date: string;
          purchase_price_ht: number;
          quantity_received: number;
          quantity_remaining: number;
          supplier_id: string | null;
          purchase_order_id: string | null;
          received_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          medication_id: string;
          pharmacy_id: string;
          batch_number: string;
          expiry_date: string;
          purchase_price_ht: number;
          quantity_received: number;
          quantity_remaining?: number;
          supplier_id?: string | null;
          purchase_order_id?: string | null;
          received_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          medication_id?: string;
          pharmacy_id?: string;
          batch_number?: string;
          expiry_date?: string;
          purchase_price_ht?: number;
          quantity_received?: number;
          quantity_remaining?: number;
          supplier_id?: string | null;
          purchase_order_id?: string | null;
          received_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'medication_batches_medication_id_fkey';
            columns: ['medication_id'];
            referencedRelation: 'medications';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'medication_batches_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'medication_batches_supplier_id_fkey';
            columns: ['supplier_id'];
            referencedRelation: 'suppliers';
            referencedColumns: ['id'];
          }
        ];
      };
      patients: {
        Row: {
          id: string;
          pharmacy_id: string;
          first_name: string;
          last_name: string;
          birth_date: string | null;
          gender: 'M' | 'F' | 'O' | null;
          phone: string | null;
          email: string | null;
          address: string | null;
          city: string | null;
          postal_code: string | null;
          social_security_number: string | null;
          mutuelle_name: string | null;
          mutuelle_number: string | null;
          mutuelle_taux_remboursement: number;
          beneficiaire_rattache: string | null;
          allergies: string[] | null;
          chronic_conditions: string[] | null;
          current_treatments: string[] | null;
          notes: string | null;
          preferred_contact_method: 'sms' | 'email' | 'phone' | 'none';
          accept_marketing: boolean;
          accept_reminders: boolean;
          is_active: boolean;
          last_visit_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          first_name: string;
          last_name: string;
          birth_date?: string | null;
          gender?: 'M' | 'F' | 'O' | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          postal_code?: string | null;
          social_security_number?: string | null;
          mutuelle_name?: string | null;
          mutuelle_number?: string | null;
          mutuelle_taux_remboursement?: number;
          beneficiaire_rattache?: string | null;
          allergies?: string[] | null;
          chronic_conditions?: string[] | null;
          current_treatments?: string[] | null;
          notes?: string | null;
          preferred_contact_method?: 'sms' | 'email' | 'phone' | 'none';
          accept_marketing?: boolean;
          accept_reminders?: boolean;
          is_active?: boolean;
          last_visit_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          first_name?: string;
          last_name?: string;
          birth_date?: string | null;
          gender?: 'M' | 'F' | 'O' | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          postal_code?: string | null;
          social_security_number?: string | null;
          mutuelle_name?: string | null;
          mutuelle_number?: string | null;
          mutuelle_taux_remboursement?: number;
          beneficiaire_rattache?: string | null;
          allergies?: string[] | null;
          chronic_conditions?: string[] | null;
          current_treatments?: string[] | null;
          notes?: string | null;
          preferred_contact_method?: 'sms' | 'email' | 'phone' | 'none';
          accept_marketing?: boolean;
          accept_reminders?: boolean;
          is_active?: boolean;
          last_visit_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'patients_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          }
        ];
      };
      prescriptions: {
        Row: {
          id: string;
          pharmacy_id: string;
          patient_id: string;
          prescriber_name: string | null;
          prescriber_specialty: string | null;
          prescriber_phone: string | null;
          prescription_date: string;
          expiry_date: string | null;
          status: 'pending' | 'validated' | 'dispensed' | 'archived' | 'rejected';
          original_file_url: string | null;
          ocr_text: string | null;
          validated_by: string | null;
          validated_at: string | null;
          validation_notes: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          patient_id: string;
          prescriber_name?: string | null;
          prescriber_specialty?: string | null;
          prescriber_phone?: string | null;
          prescription_date: string;
          expiry_date?: string | null;
          status?: 'pending' | 'validated' | 'dispensed' | 'archived' | 'rejected';
          original_file_url?: string | null;
          ocr_text?: string | null;
          validated_by?: string | null;
          validated_at?: string | null;
          validation_notes?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          patient_id?: string;
          prescriber_name?: string | null;
          prescriber_specialty?: string | null;
          prescriber_phone?: string | null;
          prescription_date?: string;
          expiry_date?: string | null;
          status?: 'pending' | 'validated' | 'dispensed' | 'archived' | 'rejected';
          original_file_url?: string | null;
          ocr_text?: string | null;
          validated_by?: string | null;
          validated_at?: string | null;
          validation_notes?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'prescriptions_patient_id_fkey';
            columns: ['patient_id'];
            referencedRelation: 'patients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'prescriptions_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'prescriptions_validated_by_fkey';
            columns: ['validated_by'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      prescription_items: {
        Row: {
          id: string;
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
          created_at: string;
        };
        Insert: {
          id?: string;
          prescription_id: string;
          medication_id?: string | null;
          medication_name: string;
          dosage?: string | null;
          form?: string | null;
          packaging?: string | null;
          quantity_prescribed: number;
          posology?: string | null;
          duration_days?: number | null;
          substitution_allowed?: boolean;
          quantity_dispensed?: number;
          batch_id?: string | null;
          dispensed_by?: string | null;
          dispensed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          prescription_id?: string;
          medication_id?: string | null;
          medication_name?: string;
          dosage?: string | null;
          form?: string | null;
          packaging?: string | null;
          quantity_prescribed?: number;
          posology?: string | null;
          duration_days?: number | null;
          substitution_allowed?: boolean;
          quantity_dispensed?: number;
          batch_id?: string | null;
          dispensed_by?: string | null;
          dispensed_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'prescription_items_batch_id_fkey';
            columns: ['batch_id'];
            referencedRelation: 'medication_batches';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'prescription_items_dispensed_by_fkey';
            columns: ['dispensed_by'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'prescription_items_medication_id_fkey';
            columns: ['medication_id'];
            referencedRelation: 'medications';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'prescription_items_prescription_id_fkey';
            columns: ['prescription_id'];
            referencedRelation: 'prescriptions';
            referencedColumns: ['id'];
          }
        ];
      };
      sales: {
        Row: {
          id: string;
          pharmacy_id: string;
          patient_id: string | null;
          user_id: string;
          ticket_number: string;
          status: 'draft' | 'completed' | 'cancelled' | 'refunded';
          subtotal_ht: number;
          total_vat: number;
          total_ttc: number;
          discount_amount: number;
          discount_percent: number;
          payment_method: 'cash' | 'card' | 'insurance' | 'mixed' | 'check' | 'transfer';
          amount_paid: number;
          amount_change: number;
          insurance_reimbursement: number;
          prescription_id: string | null;
          notes: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          patient_id?: string | null;
          user_id: string;
          ticket_number?: string;
          status?: 'draft' | 'completed' | 'cancelled' | 'refunded';
          subtotal_ht: number;
          total_vat: number;
          total_ttc: number;
          discount_amount?: number;
          discount_percent?: number;
          payment_method?: 'cash' | 'card' | 'insurance' | 'mixed' | 'check' | 'transfer';
          amount_paid?: number;
          amount_change?: number;
          insurance_reimbursement?: number;
          prescription_id?: string | null;
          notes?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          patient_id?: string | null;
          user_id?: string;
          ticket_number?: string;
          status?: 'draft' | 'completed' | 'cancelled' | 'refunded';
          subtotal_ht?: number;
          total_vat?: number;
          total_ttc?: number;
          discount_amount?: number;
          discount_percent?: number;
          payment_method?: 'cash' | 'card' | 'insurance' | 'mixed' | 'check' | 'transfer';
          amount_paid?: number;
          amount_change?: number;
          insurance_reimbursement?: number;
          prescription_id?: string | null;
          notes?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'sales_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sales_patient_id_fkey';
            columns: ['patient_id'];
            referencedRelation: 'patients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sales_prescription_id_fkey';
            columns: ['prescription_id'];
            referencedRelation: 'prescriptions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sales_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      sale_items: {
        Row: {
          id: string;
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
          created_at: string;
        };
        Insert: {
          id?: string;
          sale_id: string;
          medication_id: string;
          batch_id?: string | null;
          medication_name: string;
          dosage?: string | null;
          packaging?: string | null;
          unit_price_ht: number;
          unit_price_ttc: number;
          vat_rate: number;
          quantity: number;
          discount_percent?: number;
          line_total_ht: number;
          line_total_ttc: number;
          prescription_item_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          sale_id?: string;
          medication_id?: string;
          batch_id?: string | null;
          medication_name?: string;
          dosage?: string | null;
          packaging?: string | null;
          unit_price_ht?: number;
          unit_price_ttc?: number;
          vat_rate?: number;
          quantity?: number;
          discount_percent?: number;
          line_total_ht?: number;
          line_total_ttc?: number;
          prescription_item_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'sale_items_batch_id_fkey';
            columns: ['batch_id'];
            referencedRelation: 'medication_batches';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sale_items_medication_id_fkey';
            columns: ['medication_id'];
            referencedRelation: 'medications';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sale_items_prescription_item_id_fkey';
            columns: ['prescription_item_id'];
            referencedRelation: 'prescription_items';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sale_items_sale_id_fkey';
            columns: ['sale_id'];
            referencedRelation: 'sales';
            referencedColumns: ['id'];
          }
        ];
      };
      purchase_orders: {
        Row: {
          id: string;
          pharmacy_id: string;
          supplier_id: string;
          user_id: string;
          order_number: string;
          status: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'received' | 'cancelled';
          ordered_at: string | null;
          expected_delivery_date: string | null;
          received_at: string | null;
          subtotal_ht: number;
          total_vat: number;
          total_ttc: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          supplier_id: string;
          user_id: string;
          order_number?: string;
          status?: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'received' | 'cancelled';
          ordered_at?: string | null;
          expected_delivery_date?: string | null;
          received_at?: string | null;
          subtotal_ht: number;
          total_vat: number;
          total_ttc: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          supplier_id?: string;
          user_id?: string;
          order_number?: string;
          status?: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'received' | 'cancelled';
          ordered_at?: string | null;
          expected_delivery_date?: string | null;
          received_at?: string | null;
          subtotal_ht?: number;
          total_vat?: number;
          total_ttc?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'purchase_orders_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'purchase_orders_supplier_id_fkey';
            columns: ['supplier_id'];
            referencedRelation: 'suppliers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'purchase_orders_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      purchase_order_items: {
        Row: {
          id: string;
          purchase_order_id: string;
          medication_id: string;
          quantity_ordered: number;
          unit_price_ht: number;
          vat_rate: number;
          discount_percent: number;
          line_total_ht: number;
          quantity_received: number;
          batch_numbers: string[] | null;
          expiry_dates: string[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          purchase_order_id: string;
          medication_id: string;
          quantity_ordered: number;
          unit_price_ht: number;
          vat_rate: number;
          discount_percent?: number;
          line_total_ht: number;
          quantity_received?: number;
          batch_numbers?: string[] | null;
          expiry_dates?: string[] | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          purchase_order_id?: string;
          medication_id?: string;
          quantity_ordered?: number;
          unit_price_ht?: number;
          vat_rate?: number;
          discount_percent?: number;
          line_total_ht?: number;
          quantity_received?: number;
          batch_numbers?: string[] | null;
          expiry_dates?: string[] | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'purchase_order_items_medication_id_fkey';
            columns: ['medication_id'];
            referencedRelation: 'medications';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'purchase_order_items_purchase_order_id_fkey';
            columns: ['purchase_order_id'];
            referencedRelation: 'purchase_orders';
            referencedColumns: ['id'];
          }
        ];
      };
      stock_movements: {
        Row: {
          id: string;
          pharmacy_id: string;
          medication_id: string;
          batch_id: string | null;
          user_id: string;
          movement_type: 'purchase' | 'sale' | 'adjustment' | 'return' | 'loss' | 'transfer' | 'expired';
          quantity: number;
          quantity_before: number;
          quantity_after: number;
          reference_type: string | null;
          reference_id: string | null;
          unit_cost_ht: number | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          medication_id: string;
          batch_id?: string | null;
          user_id: string;
          movement_type: 'purchase' | 'sale' | 'adjustment' | 'return' | 'loss' | 'transfer' | 'expired';
          quantity: number;
          quantity_before: number;
          quantity_after: number;
          reference_type?: string | null;
          reference_id?: string | null;
          unit_cost_ht?: number | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          medication_id?: string;
          batch_id?: string | null;
          user_id?: string;
          movement_type?: 'purchase' | 'sale' | 'adjustment' | 'return' | 'loss' | 'transfer' | 'expired';
          quantity?: number;
          quantity_before?: number;
          quantity_after?: number;
          reference_type?: string | null;
          reference_id?: string | null;
          unit_cost_ht?: number | null;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'stock_movements_batch_id_fkey';
            columns: ['batch_id'];
            referencedRelation: 'medication_batches';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stock_movements_medication_id_fkey';
            columns: ['medication_id'];
            referencedRelation: 'medications';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stock_movements_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stock_movements_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      inventories: {
        Row: {
          id: string;
          pharmacy_id: string;
          user_id: string;
          name: string | null;
          status: 'draft' | 'in_progress' | 'completed' | 'validated';
          started_at: string | null;
          completed_at: string | null;
          validated_by: string | null;
          validated_at: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          user_id: string;
          name?: string | null;
          status?: 'draft' | 'in_progress' | 'completed' | 'validated';
          started_at?: string | null;
          completed_at?: string | null;
          validated_by?: string | null;
          validated_at?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          user_id?: string;
          name?: string | null;
          status?: 'draft' | 'in_progress' | 'completed' | 'validated';
          started_at?: string | null;
          completed_at?: string | null;
          validated_by?: string | null;
          validated_at?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'inventories_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'inventories_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'inventories_validated_by_fkey';
            columns: ['validated_by'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      inventory_items: {
        Row: {
          id: string;
          inventory_id: string;
          medication_id: string;
          batch_id: string | null;
          system_quantity: number;
          counted_quantity: number;
          difference: number;
          unit_cost_ht: number | null;
          notes: string | null;
          counted_by: string | null;
          counted_at: string;
        };
        Insert: {
          id?: string;
          inventory_id: string;
          medication_id: string;
          batch_id?: string | null;
          system_quantity: number;
          counted_quantity: number;
          unit_cost_ht?: number | null;
          notes?: string | null;
          counted_by?: string | null;
          counted_at?: string;
        };
        Update: {
          id?: string;
          inventory_id?: string;
          medication_id?: string;
          batch_id?: string | null;
          system_quantity?: number;
          counted_quantity?: number;
          unit_cost_ht?: number | null;
          notes?: string | null;
          counted_by?: string | null;
          counted_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'inventory_items_batch_id_fkey';
            columns: ['batch_id'];
            referencedRelation: 'medication_batches';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'inventory_items_inventory_id_fkey';
            columns: ['inventory_id'];
            referencedRelation: 'inventories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'inventory_items_medication_id_fkey';
            columns: ['medication_id'];
            referencedRelation: 'medications';
            referencedColumns: ['id'];
          }
        ];
      };
      alerts: {
        Row: {
          id: string;
          pharmacy_id: string;
          type: 'low_stock' | 'expiry_soon' | 'expired' | 'order_pending' | 'prescription_waiting' | 'system';
          priority: 'low' | 'medium' | 'high' | 'critical';
          title: string;
          message: string;
          reference_type: string | null;
          reference_id: string | null;
          is_read: boolean;
          is_dismissed: boolean;
          read_by: string | null;
          read_at: string | null;
          auto_resolve: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          type: 'low_stock' | 'expiry_soon' | 'expired' | 'order_pending' | 'prescription_waiting' | 'system';
          priority?: 'low' | 'medium' | 'high' | 'critical';
          title: string;
          message: string;
          reference_type?: string | null;
          reference_id?: string | null;
          is_read?: boolean;
          is_dismissed?: boolean;
          read_by?: string | null;
          read_at?: string | null;
          auto_resolve?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          type?: 'low_stock' | 'expiry_soon' | 'expired' | 'order_pending' | 'prescription_waiting' | 'system';
          priority?: 'low' | 'medium' | 'high' | 'critical';
          title?: string;
          message?: string;
          reference_type?: string | null;
          reference_id?: string | null;
          is_read?: boolean;
          is_dismissed?: boolean;
          read_by?: string | null;
          read_at?: string | null;
          auto_resolve?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'alerts_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          }
        ];
      };
      settings: {
        Row: {
          id: string;
          pharmacy_id: string;
          key: string;
          value: Json;
          description: string | null;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          key: string;
          value: Json;
          description?: string | null;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          key?: string;
          value?: Json;
          description?: string | null;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'settings_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          }
        ];
      };
      audit_logs: {
        Row: {
          id: string;
          pharmacy_id: string;
          user_id: string | null;
          action: string;
          resource_type: string;
          resource_id: string | null;
          old_data: Json | null;
          new_data: Json | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          pharmacy_id: string;
          user_id?: string | null;
          action: string;
          resource_type: string;
          resource_id?: string | null;
          old_data?: Json | null;
          new_data?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          pharmacy_id?: string;
          user_id?: string | null;
          action?: string;
          resource_type?: string;
          resource_id?: string | null;
          old_data?: Json | null;
          new_data?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'audit_logs_pharmacy_id_fkey';
            columns: ['pharmacy_id'];
            referencedRelation: 'pharmacies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'audit_logs_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: {
      v_current_stock: {
        Row: {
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
        };
        Relationships: [];
      };
      v_daily_sales: {
        Row: {
          sale_date: string;
          nb_sales: number;
          total_ttc: number;
          total_vat: number;
          total_ht: number;
          avg_basket: number;
        };
        Relationships: [];
      };
      v_top_medications: {
        Row: {
          id: string;
          name: string;
          brand: string | null;
          total_quantity_sold: number;
          total_revenue_ttc: number;
          total_revenue_ht: number;
          nb_transactions: number;
        };
        Relationships: [];
      };
      v_reorder_suggestions: {
        Row: {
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
        };
        Relationships: [];
      };
      v_expiring_soon: {
        Row: {
          batch_id: string;
          medication_id: string;
          name: string;
          brand: string | null;
          batch_number: string;
          expiry_date: string;
          quantity_remaining: number;
          days_remaining: number;
          value_at_risk: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      generate_ticket_number: {
        Args: { p_pharmacy_id: string };
        Returns: string;
      };
      generate_order_number: {
        Args: { p_pharmacy_id: string };
        Returns: string;
      };
      update_updated_at_column: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      set_ticket_number: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      set_order_number: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      delete_own_account: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
    };
    Enums: {
      user_role: 'admin' | 'pharmacien' | 'preparateur' | 'comptable' | 'livreur';
      order_status: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'received' | 'cancelled';
      sale_status: 'draft' | 'completed' | 'cancelled' | 'refunded';
      payment_method: 'cash' | 'card' | 'insurance' | 'mixed' | 'check' | 'transfer';
      prescription_status: 'pending' | 'validated' | 'dispensed' | 'archived' | 'rejected';
      stock_movement_type: 'purchase' | 'sale' | 'adjustment' | 'return' | 'loss' | 'transfer' | 'expired';
      alert_type: 'low_stock' | 'expiry_soon' | 'expired' | 'order_pending' | 'prescription_waiting' | 'system';
      alert_priority: 'low' | 'medium' | 'high' | 'critical';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}