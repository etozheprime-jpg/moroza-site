export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      adjustments: {
        Row: {
          amount_cents: number
          created_at: string
          created_by: string
          customer_confirmed_at: string | null
          deal_id: string
          id: string
          obligation_id: string | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          created_by: string
          customer_confirmed_at?: string | null
          deal_id: string
          id?: string
          obligation_id?: string | null
          reason: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          created_by?: string
          customer_confirmed_at?: string | null
          deal_id?: string
          id?: string
          obligation_id?: string | null
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "adjustments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adjustments_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adjustments_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "payment_obligations"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string
          data: NonNullable<Json>
          id: number
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: never
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: never
          target_id?: string | null
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_log_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_users: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          role?: Database["public"]["Enums"]["admin_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          country: string
          id: number
          name_en: string
          name_lt: string
          name_ru: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          id?: never
          name_en: string
          name_lt: string
          name_ru: string
          slug: string
        }
        Update: {
          country?: string
          id?: never
          name_en?: string
          name_lt?: string
          name_ru?: string
          slug?: string
        }
        Relationships: []
      }
      commission_rules: {
        Row: {
          cap_cents: number | null
          fixed_cents: number
          offer_type: Database["public"]["Enums"]["offer_type"]
          rate_bp: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          cap_cents?: number | null
          fixed_cents?: number
          offer_type: Database["public"]["Enums"]["offer_type"]
          rate_bp?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cap_cents?: number | null
          fixed_cents?: number
          offer_type?: Database["public"]["Enums"]["offer_type"]
          rate_bp?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commission_rules_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled_at: string | null
          id: string
          message: string
          name: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handled_at?: string | null
          id?: string
          message: string
          name: string
          topic?: string
        }
        Update: {
          created_at?: string
          email?: string
          handled_at?: string | null
          id?: string
          message?: string
          name?: string
          topic?: string
        }
        Relationships: []
      }
      content_blocks: {
        Row: {
          key: string
          locale: string
          updated_at: string
          updated_by: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          locale: string
          updated_at?: string
          updated_by?: string | null
          value: string
        }
        Update: {
          key?: string
          locale?: string
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_blocks_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_confirmations: {
        Row: {
          confirmed_at: string
          deal_id: string
          party: Database["public"]["Enums"]["deal_party"]
          terms_hash: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string
          deal_id: string
          party: Database["public"]["Enums"]["deal_party"]
          terms_hash: string
          user_id: string
          version: number
        }
        Update: {
          confirmed_at?: string
          deal_id?: string
          party?: Database["public"]["Enums"]["deal_party"]
          terms_hash?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "deal_confirmations_deal_id_version_fkey"
            columns: ["deal_id", "version"]
            isOneToOne: false
            referencedRelation: "deal_terms_versions"
            referencedColumns: ["deal_id", "version"]
          },
          {
            foreignKeyName: "deal_confirmations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_documents: {
        Row: {
          created_at: string
          deal_id: string
          file_name: string
          id: string
          kind: string
          mime_type: string
          size_bytes: number
          storage_path: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deal_id: string
          file_name: string
          id?: string
          kind?: string
          mime_type: string
          size_bytes: number
          storage_path: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          deal_id?: string
          file_name?: string
          id?: string
          kind?: string
          mime_type?: string
          size_bytes?: number
          storage_path?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_documents_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_events: {
        Row: {
          actor_id: string | null
          created_at: string
          data: NonNullable<Json>
          deal_id: string
          id: number
          type: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          deal_id: string
          id?: never
          type: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          deal_id?: string
          id?: never
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_events_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_messages: {
        Row: {
          body: string
          created_at: string
          deal_id: string
          id: string
          is_agreement: boolean
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          deal_id: string
          id?: string
          is_agreement?: boolean
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          deal_id?: string
          id?: string
          is_agreement?: boolean
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_messages_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_terms_versions: {
        Row: {
          change_reason: string
          created_at: string
          deal_id: string
          proposed_by: string | null
          proposed_party: Database["public"]["Enums"]["deal_party"] | null
          terms: NonNullable<Json>
          terms_hash: string
          version: number
        }
        ComputedFields: never
        Insert: {
          change_reason?: string
          created_at?: string
          deal_id: string
          proposed_by?: string | null
          proposed_party?: Database["public"]["Enums"]["deal_party"] | null
          terms: NonNullable<Json>
          terms_hash: string
          version: number
        }
        Update: {
          change_reason?: string
          created_at?: string
          deal_id?: string
          proposed_by?: string | null
          proposed_party?: Database["public"]["Enums"]["deal_party"] | null
          terms?: NonNullable<Json>
          terms_hash?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "deal_terms_versions_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_terms_versions_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      deals: {
        Row: {
          activated_at: string | null
          closed_reason: string | null
          completed_at: string | null
          created_at: string
          current_version: number | null
          customer_id: string
          desired_start: string | null
          desired_term_weeks: number | null
          end_date: string | null
          id: string
          is_demo: boolean
          listing_id: string
          message: string
          number: string
          offer_type: Database["public"]["Enums"]["offer_type"]
          org_id: string | null
          pending_version: number | null
          seller_user_id: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["deal_status"]
          updated_at: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          closed_reason?: string | null
          completed_at?: string | null
          created_at?: string
          current_version?: number | null
          customer_id: string
          desired_start?: string | null
          desired_term_weeks?: number | null
          end_date?: string | null
          id?: string
          is_demo?: boolean
          listing_id: string
          message?: string
          number: string
          offer_type: Database["public"]["Enums"]["offer_type"]
          org_id?: string | null
          pending_version?: number | null
          seller_user_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["deal_status"]
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          activated_at?: string | null
          closed_reason?: string | null
          completed_at?: string | null
          created_at?: string
          current_version?: number | null
          customer_id?: string
          desired_start?: string | null
          desired_term_weeks?: number | null
          end_date?: string | null
          id?: string
          is_demo?: boolean
          listing_id?: string
          message?: string
          number?: string
          offer_type?: Database["public"]["Enums"]["offer_type"]
          org_id?: string | null
          pending_version?: number | null
          seller_user_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["deal_status"]
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deals_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_seller_user_id_fkey"
            columns: ["seller_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_outbox: {
        Row: {
          attempts: number
          created_at: string
          error: string | null
          id: string
          locale: string
          params: NonNullable<Json>
          sent_at: string | null
          status: string
          template: string
          to_email: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          locale?: string
          params?: NonNullable<Json>
          sent_at?: string | null
          status?: string
          template: string
          to_email: string
          user_id?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          locale?: string
          params?: NonNullable<Json>
          sent_at?: string | null
          status?: string
          template?: string
          to_email?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      faq_items: {
        Row: {
          answer: string
          audience: string
          id: string
          locale: string
          published: boolean
          question: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          answer: string
          audience?: string
          id?: string
          locale: string
          published?: boolean
          question: string
          sort?: number
        }
        Update: {
          answer?: string
          audience?: string
          id?: string
          locale?: string
          published?: boolean
          question?: string
          sort?: number
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_photos: {
        Row: {
          created_at: string
          credit: string | null
          id: string
          listing_id: string
          position: number
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit?: string | null
          id?: string
          listing_id: string
          position?: number
          url: string
        }
        Update: {
          created_at?: string
          credit?: string | null
          id?: string
          listing_id?: string
          position?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_stats: {
        Row: {
          day: string
          listing_id: string
          views: number
        }
        ComputedFields: never
        Insert: {
          day: string
          listing_id: string
          views?: number
        }
        Update: {
          day?: string
          listing_id?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "listing_stats_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_stats_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          available_from: string | null
          buyout_price_cents: number | null
          city_id: number | null
          created_at: string
          created_by: string | null
          currency: string
          deposit_cents: number
          deposit_return_terms: string
          description: string
          down_payment_cents: number | null
          excess_km_cents: number | null
          extra_fees: NonNullable<Json>
          highlighted_until: string | null
          id: string
          includes: NonNullable<Json>
          installment_cents: number | null
          installment_period:
            | Database["public"]["Enums"]["billing_period"]
            | null
          is_demo: boolean
          mileage_limit_km_week: number | null
          min_term_days: number | null
          monthly_cost_cents: number | null
          offer_type: Database["public"]["Enums"]["offer_type"]
          org_id: string | null
          owner_user_id: string | null
          price_day_cents: number | null
          price_month_cents: number | null
          price_week_cents: number | null
          promoted_until: string | null
          published_at: string | null
          rejected_reason: string | null
          residual_cents: number | null
          return_terms: string
          sale_price_cents: number | null
          status: Database["public"]["Enums"]["listing_status"]
          term_count: number | null
          title: string
          total_cost_cents: number | null
          updated_at: string
          upfront_cents: number | null
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          available_from?: string | null
          buyout_price_cents?: number | null
          city_id?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          deposit_cents?: number
          deposit_return_terms?: string
          description?: string
          down_payment_cents?: number | null
          excess_km_cents?: number | null
          extra_fees?: NonNullable<Json>
          highlighted_until?: string | null
          id?: string
          includes?: NonNullable<Json>
          installment_cents?: number | null
          installment_period?:
            | Database["public"]["Enums"]["billing_period"]
            | null
          is_demo?: boolean
          mileage_limit_km_week?: number | null
          min_term_days?: number | null
          monthly_cost_cents?: number | null
          offer_type: Database["public"]["Enums"]["offer_type"]
          org_id?: string | null
          owner_user_id?: string | null
          price_day_cents?: number | null
          price_month_cents?: number | null
          price_week_cents?: number | null
          promoted_until?: string | null
          published_at?: string | null
          rejected_reason?: string | null
          residual_cents?: number | null
          return_terms?: string
          sale_price_cents?: number | null
          status?: Database["public"]["Enums"]["listing_status"]
          term_count?: number | null
          title: string
          total_cost_cents?: number | null
          updated_at?: string
          upfront_cents?: number | null
          vehicle_id: string
        }
        Update: {
          available_from?: string | null
          buyout_price_cents?: number | null
          city_id?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          deposit_cents?: number
          deposit_return_terms?: string
          description?: string
          down_payment_cents?: number | null
          excess_km_cents?: number | null
          extra_fees?: NonNullable<Json>
          highlighted_until?: string | null
          id?: string
          includes?: NonNullable<Json>
          installment_cents?: number | null
          installment_period?:
            | Database["public"]["Enums"]["billing_period"]
            | null
          is_demo?: boolean
          mileage_limit_km_week?: number | null
          min_term_days?: number | null
          monthly_cost_cents?: number | null
          offer_type?: Database["public"]["Enums"]["offer_type"]
          org_id?: string | null
          owner_user_id?: string | null
          price_day_cents?: number | null
          price_month_cents?: number | null
          price_week_cents?: number | null
          promoted_until?: string | null
          published_at?: string | null
          rejected_reason?: string | null
          residual_cents?: number | null
          return_terms?: string
          sale_price_cents?: number | null
          status?: Database["public"]["Enums"]["listing_status"]
          term_count?: number | null
          title?: string
          total_cost_cents?: number | null
          updated_at?: string
          upfront_cents?: number | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listings_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          email_enabled: boolean
          email_types: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email_enabled?: boolean
          email_types?: string[]
          user_id: string
        }
        Update: {
          email_enabled?: boolean
          email_types?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_demo: boolean
          link: string | null
          params: NonNullable<Json>
          read_at: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_demo?: boolean
          link?: string | null
          params?: NonNullable<Json>
          read_at?: string | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_demo?: boolean
          link?: string | null
          params?: NonNullable<Json>
          read_at?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      offplatform_receipts: {
        Row: {
          amount_cents: number
          created_at: string
          customer_confirmed_at: string | null
          customer_disputed_at: string | null
          deal_id: string
          id: string
          method: string
          note: string
          obligation_id: string
          received_on: string
          recorded_by: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          customer_confirmed_at?: string | null
          customer_disputed_at?: string | null
          deal_id: string
          id?: string
          method: string
          note?: string
          obligation_id: string
          received_on: string
          recorded_by: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          customer_confirmed_at?: string | null
          customer_disputed_at?: string | null
          deal_id?: string
          id?: string
          method?: string
          note?: string
          obligation_id?: string
          received_on?: string
          recorded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "offplatform_receipts_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offplatform_receipts_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "payment_obligations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offplatform_receipts_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string
          org_id: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          org_id: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          org_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: string | null
          city_id: number | null
          company_code: string | null
          created_at: string
          created_by: string | null
          description: string
          email: string | null
          founded_year: number | null
          id: string
          is_demo: boolean
          kind: Database["public"]["Enums"]["org_kind"]
          logo_path: string | null
          name: string
          phone: string | null
          plan_code: string
          slug: string
          status: Database["public"]["Enums"]["org_status"]
          vat_code: string | null
          verified_at: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city_id?: number | null
          company_code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          email?: string | null
          founded_year?: number | null
          id?: string
          is_demo?: boolean
          kind?: Database["public"]["Enums"]["org_kind"]
          logo_path?: string | null
          name: string
          phone?: string | null
          plan_code?: string
          slug: string
          status?: Database["public"]["Enums"]["org_status"]
          vat_code?: string | null
          verified_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          city_id?: number | null
          company_code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          email?: string | null
          founded_year?: number | null
          id?: string
          is_demo?: boolean
          kind?: Database["public"]["Enums"]["org_kind"]
          logo_path?: string | null
          name?: string
          phone?: string | null
          plan_code?: string
          slug?: string
          status?: Database["public"]["Enums"]["org_status"]
          vat_code?: string | null
          verified_at?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organizations_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizations_plan_code_fkey"
            columns: ["plan_code"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["code"]
          },
        ]
      }
      payment_obligations: {
        Row: {
          amount_cents: number
          cancelled_at: string | null
          created_at: string
          currency: string
          deal_id: string
          description: string
          due_date: string
          id: string
          kind: Database["public"]["Enums"]["obligation_kind"]
          seq: number
          terms_version: number
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          deal_id: string
          description?: string
          due_date: string
          id?: string
          kind: Database["public"]["Enums"]["obligation_kind"]
          seq: number
          terms_version: number
        }
        Update: {
          amount_cents?: number
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          deal_id?: string
          description?: string
          due_date?: string
          id?: string
          kind?: Database["public"]["Enums"]["obligation_kind"]
          seq?: number
          terms_version?: number
        }
        Relationships: [
          {
            foreignKeyName: "payment_obligations_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          deal_id: string | null
          id: string
          obligation_id: string | null
          provider: string
          provider_ref: string
          raw: NonNullable<Json>
          status: Database["public"]["Enums"]["payment_status"]
          subscription_org_id: string | null
          succeeded_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          deal_id?: string | null
          id?: string
          obligation_id?: string | null
          provider: string
          provider_ref: string
          raw?: NonNullable<Json>
          status?: Database["public"]["Enums"]["payment_status"]
          subscription_org_id?: string | null
          succeeded_at?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          deal_id?: string | null
          id?: string
          obligation_id?: string | null
          provider?: string
          provider_ref?: string
          raw?: NonNullable<Json>
          status?: Database["public"]["Enums"]["payment_status"]
          subscription_org_id?: string | null
          succeeded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "payment_obligations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_subscription_org_id_fkey"
            columns: ["subscription_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          active: boolean
          code: string
          extra_listing_cents: number
          features: NonNullable<Json>
          max_listings: number
          max_members: number
          name: string
          price_cents: number
          priority_boost: number
          sort: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          extra_listing_cents?: number
          features?: NonNullable<Json>
          max_listings: number
          max_members: number
          name: string
          price_cents: number
          priority_boost?: number
          sort?: number
        }
        Update: {
          active?: boolean
          code?: string
          extra_listing_cents?: number
          features?: NonNullable<Json>
          max_listings?: number
          max_members?: number
          name?: string
          price_cents?: number
          priority_boost?: number
          sort?: number
        }
        Relationships: []
      }
      platform_fees: {
        Row: {
          amount_cents: number
          basis_cents: number
          created_at: string
          deal_id: string
          fixed_cents: number
          id: string
          obligation_id: string | null
          org_id: string | null
          rate_bp: number
          seller_user_id: string | null
          status: Database["public"]["Enums"]["fee_status"]
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          basis_cents: number
          created_at?: string
          deal_id: string
          fixed_cents?: number
          id?: string
          obligation_id?: string | null
          org_id?: string | null
          rate_bp: number
          seller_user_id?: string | null
          status?: Database["public"]["Enums"]["fee_status"]
        }
        Update: {
          amount_cents?: number
          basis_cents?: number
          created_at?: string
          deal_id?: string
          fixed_cents?: number
          id?: string
          obligation_id?: string | null
          org_id?: string | null
          rate_bp?: number
          seller_user_id?: string | null
          status?: Database["public"]["Enums"]["fee_status"]
        }
        Relationships: [
          {
            foreignKeyName: "platform_fees_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_fees_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "payment_obligations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_fees_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_fees_seller_user_id_fkey"
            columns: ["seller_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          blocked_at: string | null
          blocked_reason: string | null
          city_id: number | null
          created_at: string
          full_name: string
          id: string
          is_demo: boolean
          locale: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          blocked_at?: string | null
          blocked_reason?: string | null
          city_id?: number | null
          created_at?: string
          full_name?: string
          id: string
          is_demo?: boolean
          locale?: string
          phone?: string | null
        }
        Update: {
          avatar_path?: string | null
          blocked_at?: string | null
          blocked_reason?: string | null
          city_id?: number | null
          created_at?: string
          full_name?: string
          id?: string
          is_demo?: boolean
          locale?: string
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      promotion_products: {
        Row: {
          active: boolean
          code: string
          duration_days: number
          kind: string
          price_cents: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          duration_days: number
          kind: string
          price_cents: number
        }
        Update: {
          active?: boolean
          code?: string
          duration_days?: number
          kind?: string
          price_cents?: number
        }
        Relationships: []
      }
      promotions: {
        Row: {
          created_at: string
          created_by: string | null
          ends_at: string | null
          id: string
          listing_id: string | null
          org_id: string | null
          price_cents: number
          product_code: string
          starts_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          listing_id?: string | null
          org_id?: string | null
          price_cents: number
          product_code: string
          starts_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          listing_id?: string | null
          org_id?: string | null
          price_cents?: number
          product_code?: string
          starts_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_product_code_fkey"
            columns: ["product_code"]
            isOneToOne: false
            referencedRelation: "promotion_products"
            referencedColumns: ["code"]
          },
        ]
      }
      refunds: {
        Row: {
          amount_cents: number
          created_at: string
          created_by: string | null
          id: string
          payment_id: string
          provider_ref: string | null
          reason: string
          status: Database["public"]["Enums"]["payment_status"]
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          created_by?: string | null
          id?: string
          payment_id: string
          provider_ref?: string | null
          reason: string
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Update: {
          amount_cents?: number
          created_at?: string
          created_by?: string | null
          id?: string
          payment_id?: string
          provider_ref?: string | null
          reason?: string
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "refunds_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          details: string
          handled_by: string | null
          id: string
          reason: string
          reporter_id: string
          resolution: string | null
          status: Database["public"]["Enums"]["report_status"]
          target_id: string
          target_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string
          handled_by?: string | null
          id?: string
          reason: string
          reporter_id: string
          resolution?: string | null
          status?: Database["public"]["Enums"]["report_status"]
          target_id: string
          target_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          details?: string
          handled_by?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          resolution?: string | null
          status?: Database["public"]["Enums"]["report_status"]
          target_id?: string
          target_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          current_period_end: string | null
          org_id: string
          plan_code: string
          provider: string | null
          provider_ref: string | null
          requested_plan_code: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          current_period_end?: string | null
          org_id: string
          plan_code: string
          provider?: string | null
          provider_ref?: string | null
          requested_plan_code?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          current_period_end?: string | null
          org_id?: string
          plan_code?: string
          provider?: string | null
          provider_ref?: string | null
          requested_plan_code?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_code_fkey"
            columns: ["plan_code"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "subscriptions_requested_plan_code_fkey"
            columns: ["requested_plan_code"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["code"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_private: {
        Row: {
          plate: string | null
          vehicle_id: string
          vin: string | null
        }
        ComputedFields: never
        Insert: {
          plate?: string | null
          vehicle_id: string
          vin?: string | null
        }
        Update: {
          plate?: string | null
          vehicle_id?: string
          vin?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_private_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: true
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          body: string | null
          city_id: number | null
          color: string | null
          created_at: string
          fuel: Database["public"]["Enums"]["fuel_type"]
          gearbox: Database["public"]["Enums"]["gearbox_type"]
          id: string
          is_demo: boolean
          make: string
          mileage_km: number
          model: string
          org_id: string | null
          owner_user_id: string | null
          seats: number | null
          year: number
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          city_id?: number | null
          color?: string | null
          created_at?: string
          fuel: Database["public"]["Enums"]["fuel_type"]
          gearbox: Database["public"]["Enums"]["gearbox_type"]
          id?: string
          is_demo?: boolean
          make: string
          mileage_km: number
          model: string
          org_id?: string | null
          owner_user_id?: string | null
          seats?: number | null
          year: number
        }
        Update: {
          body?: string | null
          city_id?: number | null
          color?: string | null
          created_at?: string
          fuel?: Database["public"]["Enums"]["fuel_type"]
          gearbox?: Database["public"]["Enums"]["gearbox_type"]
          id?: string
          is_demo?: boolean
          make?: string
          mileage_km?: number
          model?: string
          org_id?: string | null
          owner_user_id?: string | null
          seats?: number | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_requests: {
        Row: {
          created_at: string
          decision_note: string | null
          document_paths: string[]
          id: string
          note: string
          org_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["verification_status"]
          submitted_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision_note?: string | null
          document_paths?: string[]
          id?: string
          note?: string
          org_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          submitted_by: string
        }
        Update: {
          created_at?: string
          decision_note?: string | null
          document_paths?: string[]
          id?: string
          note?: string
          org_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          submitted_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_requests_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verification_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verification_requests_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_listings: {
        Row: {
          available_from: string | null
          body: string | null
          buyout_price_cents: number | null
          city_en: string | null
          city_id: number | null
          city_lt: string | null
          city_ru: string | null
          city_slug: string | null
          color: string | null
          cover_url: string | null
          currency: string | null
          deposit_cents: number | null
          deposit_return_terms: string | null
          description: string | null
          down_payment_cents: number | null
          excess_km_cents: number | null
          extra_fees: Json | null
          fuel: Database["public"]["Enums"]["fuel_type"] | null
          gearbox: Database["public"]["Enums"]["gearbox_type"] | null
          highlighted_until: string | null
          id: string | null
          includes: Json | null
          installment_cents: number | null
          installment_period:
            | Database["public"]["Enums"]["billing_period"]
            | null
          is_demo: boolean | null
          is_highlighted: boolean | null
          is_promoted: boolean | null
          make: string | null
          mileage_km: number | null
          mileage_limit_km_week: number | null
          min_term_days: number | null
          model: string | null
          monthly_cost_cents: number | null
          offer_type: Database["public"]["Enums"]["offer_type"] | null
          org_id: string | null
          org_logo: string | null
          org_name: string | null
          org_slug: string | null
          org_status: Database["public"]["Enums"]["org_status"] | null
          owner_user_id: string | null
          price_day_cents: number | null
          price_month_cents: number | null
          price_week_cents: number | null
          priority_boost: number | null
          promoted_until: string | null
          published_at: string | null
          residual_cents: number | null
          return_terms: string | null
          sale_price_cents: number | null
          seats: number | null
          term_count: number | null
          title: string | null
          total_cost_cents: number | null
          upfront_cents: number | null
          year: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "listings_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_block_user: {
        Args: { p_block: boolean; p_reason?: string; p_user: string }
        Returns: undefined
      }
      admin_moderate_listing: {
        Args: { p_approve: boolean; p_listing: string; p_reason?: string }
        Returns: undefined
      }
      admin_review_verification: {
        Args: { p_approve: boolean; p_note?: string; p_request: string }
        Returns: undefined
      }
      admin_set_admin_role: {
        Args: {
          p_role: Database["public"]["Enums"]["admin_role"]
          p_user: string
        }
        Returns: undefined
      }
      admin_set_org_status: {
        Args: {
          p_note?: string
          p_org: string
          p_status: Database["public"]["Enums"]["org_status"]
        }
        Returns: undefined
      }
      admin_set_subscription: {
        Args: {
          p_note?: string
          p_org: string
          p_plan: string
          p_status: string
        }
        Returns: undefined
      }
      admin_update_report: {
        Args: {
          p_report: string
          p_resolution?: string
          p_status: Database["public"]["Enums"]["report_status"]
        }
        Returns: undefined
      }
      create_organization: {
        Args: {
          p_city: number
          p_company_code?: string
          p_description?: string
          p_email?: string
          p_kind: Database["public"]["Enums"]["org_kind"]
          p_name: string
          p_phone?: string
          p_slug: string
          p_vat_code?: string
        }
        Returns: string
      }
      deal_activate: {
        Args: { p_deal: string; p_start?: string }
        Returns: undefined
      }
      deal_cancel: {
        Args: { p_deal: string; p_reason?: string }
        Returns: undefined
      }
      deal_complete: { Args: { p_deal: string }; Returns: undefined }
      deal_confirm_terms: {
        Args: { p_deal: string; p_version: number }
        Returns: undefined
      }
      deal_decline_terms: {
        Args: { p_deal: string; p_reason?: string; p_version: number }
        Returns: undefined
      }
      deal_mark_received: { Args: { p_deal: string }; Returns: undefined }
      deal_propose_terms: {
        Args: { p_deal: string; p_reason?: string; p_terms: Json }
        Returns: number
      }
      deal_set_documents_ready: { Args: { p_deal: string }; Returns: undefined }
      org_add_member: {
        Args: {
          p_email: string
          p_org: string
          p_role: Database["public"]["Enums"]["member_role"]
        }
        Returns: undefined
      }
      org_remove_member: {
        Args: { p_org: string; p_user: string }
        Returns: undefined
      }
      record_offplatform_receipt: {
        Args: {
          p_amount: number
          p_method: string
          p_note?: string
          p_obligation: string
          p_received_on: string
        }
        Returns: string
      }
      request_deal: {
        Args: {
          p_desired_start?: string
          p_listing: string
          p_message?: string
          p_term_weeks?: number
        }
        Returns: string
      }
      request_plan_change: {
        Args: { p_org: string; p_plan: string }
        Returns: string
      }
      respond_offplatform_receipt: {
        Args: { p_confirm: boolean; p_receipt: string }
        Returns: undefined
      }
      submit_contact: {
        Args: {
          p_email: string
          p_message: string
          p_name: string
          p_topic: string
        }
        Returns: undefined
      }
      submit_report: {
        Args: {
          p_details?: string
          p_reason: string
          p_target: string
          p_target_type: string
        }
        Returns: undefined
      }
      submit_verification: {
        Args: { p_note: string; p_org: string; p_paths: string[] }
        Returns: string
      }
      track_listing_view: { Args: { p_listing: string }; Returns: undefined }
    }
    Enums: {
      admin_role:
        | "super_admin"
        | "admin"
        | "moderator"
        | "support"
        | "finance_manager"
      app_role: "driver" | "seller" | "fleet"
      billing_period: "day" | "week" | "month"
      deal_party: "customer" | "provider"
      deal_status:
        | "requested"
        | "received"
        | "terms_proposed"
        | "documents_ready"
        | "confirmed"
        | "active"
        | "completed"
        | "rejected"
        | "cancelled"
      fee_status: "expected" | "accrued" | "invoiced" | "paid" | "waived"
      fuel_type:
        | "petrol"
        | "diesel"
        | "hybrid"
        | "plug_in_hybrid"
        | "electric"
        | "lpg"
      gearbox_type: "automatic" | "manual"
      listing_status: "draft" | "pending" | "approved" | "rejected" | "archived"
      member_role: "owner" | "manager" | "staff"
      obligation_kind:
        | "deposit"
        | "down_payment"
        | "rent"
        | "installment"
        | "buyout"
        | "extra"
        | "sale_price"
      offer_type: "rent" | "rent_to_own" | "sale"
      org_kind: "fleet" | "dealer"
      org_status:
        | "unverified"
        | "pending"
        | "verified"
        | "rejected"
        | "suspended"
      payment_status:
        | "pending"
        | "succeeded"
        | "failed"
        | "refunded"
        | "cancelled"
      report_status: "open" | "in_review" | "resolved" | "dismissed"
      verification_status: "pending" | "approved" | "rejected"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      admin_role: [
        "super_admin",
        "admin",
        "moderator",
        "support",
        "finance_manager",
      ],
      app_role: ["driver", "seller", "fleet"],
      billing_period: ["day", "week", "month"],
      deal_party: ["customer", "provider"],
      deal_status: [
        "requested",
        "received",
        "terms_proposed",
        "documents_ready",
        "confirmed",
        "active",
        "completed",
        "rejected",
        "cancelled",
      ],
      fee_status: ["expected", "accrued", "invoiced", "paid", "waived"],
      fuel_type: [
        "petrol",
        "diesel",
        "hybrid",
        "plug_in_hybrid",
        "electric",
        "lpg",
      ],
      gearbox_type: ["automatic", "manual"],
      listing_status: ["draft", "pending", "approved", "rejected", "archived"],
      member_role: ["owner", "manager", "staff"],
      obligation_kind: [
        "deposit",
        "down_payment",
        "rent",
        "installment",
        "buyout",
        "extra",
        "sale_price",
      ],
      offer_type: ["rent", "rent_to_own", "sale"],
      org_kind: ["fleet", "dealer"],
      org_status: [
        "unverified",
        "pending",
        "verified",
        "rejected",
        "suspended",
      ],
      payment_status: [
        "pending",
        "succeeded",
        "failed",
        "refunded",
        "cancelled",
      ],
      report_status: ["open", "in_review", "resolved", "dismissed"],
      verification_status: ["pending", "approved", "rejected"],
    },
  },
} as const
