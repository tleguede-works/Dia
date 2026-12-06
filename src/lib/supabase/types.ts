// Généré par `supabase gen types typescript --local` (T-25) ; ne pas modifier à la main.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      agency: {
        Row: {
          address_text: string | null;
          city_id: string | null;
          created_at: string;
          email: string | null;
          id: string;
          logo_path: string | null;
          name: string;
          next_property_number: number;
          opening_hours: string | null;
          phone_e164: string | null;
          primary_color: string | null;
          ref_prefix: string;
          secondary_color: string | null;
          slug: string;
          status: Database["public"]["Enums"]["agency_status"];
          updated_at: string;
          whatsapp_e164: string | null;
        };
        ComputedFields: never;
        Insert: {
          address_text?: string | null;
          city_id?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          logo_path?: string | null;
          name: string;
          next_property_number?: number;
          opening_hours?: string | null;
          phone_e164?: string | null;
          primary_color?: string | null;
          ref_prefix: string;
          secondary_color?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["agency_status"];
          updated_at?: string;
          whatsapp_e164?: string | null;
        };
        Update: {
          address_text?: string | null;
          city_id?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          logo_path?: string | null;
          name?: string;
          next_property_number?: number;
          opening_hours?: string | null;
          phone_e164?: string | null;
          primary_color?: string | null;
          ref_prefix?: string;
          secondary_color?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["agency_status"];
          updated_at?: string;
          whatsapp_e164?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "agency_city_id_fkey";
            columns: ["city_id"];
            isOneToOne: false;
            referencedRelation: "city";
            referencedColumns: ["id"];
          },
        ];
      };
      agency_domain: {
        Row: {
          agency_id: string;
          created_at: string;
          hostname: string;
          id: string;
          is_primary: boolean;
          kind: Database["public"]["Enums"]["domain_kind"];
          updated_at: string;
          verified_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          created_at?: string;
          hostname: string;
          id?: string;
          is_primary?: boolean;
          kind?: Database["public"]["Enums"]["domain_kind"];
          updated_at?: string;
          verified_at?: string | null;
        };
        Update: {
          agency_id?: string;
          created_at?: string;
          hostname?: string;
          id?: string;
          is_primary?: boolean;
          kind?: Database["public"]["Enums"]["domain_kind"];
          updated_at?: string;
          verified_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "agency_domain_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      agency_legal_text: {
        Row: {
          agency_id: string;
          body: string;
          created_at: string;
          id: string;
          kind: Database["public"]["Enums"]["legal_text_kind"];
          published_at: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          body: string;
          created_at?: string;
          id?: string;
          kind: Database["public"]["Enums"]["legal_text_kind"];
          published_at?: string;
          updated_at?: string;
        };
        Update: {
          agency_id?: string;
          body?: string;
          created_at?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["legal_text_kind"];
          published_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "agency_legal_text_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      agency_settings: {
        Row: {
          agency_id: string;
          created_at: string;
          default_visit_fee: number;
          max_featured: number;
          min_photos: number;
          response_delay_hours: number;
          timezone: string;
          updated_at: string;
          visit_booking_mode: Database["public"]["Enums"]["visit_booking_mode"];
          visit_duration_min: number;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          created_at?: string;
          default_visit_fee?: number;
          max_featured?: number;
          min_photos?: number;
          response_delay_hours?: number;
          timezone?: string;
          updated_at?: string;
          visit_booking_mode?: Database["public"]["Enums"]["visit_booking_mode"];
          visit_duration_min?: number;
        };
        Update: {
          agency_id?: string;
          created_at?: string;
          default_visit_fee?: number;
          max_featured?: number;
          min_photos?: number;
          response_delay_hours?: number;
          timezone?: string;
          updated_at?: string;
          visit_booking_mode?: Database["public"]["Enums"]["visit_booking_mode"];
          visit_duration_min?: number;
        };
        Relationships: [
          {
            foreignKeyName: "agency_settings_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: true;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_log: {
        Row: {
          action: string;
          actor_user_id: string | null;
          after: Json | null;
          agency_id: string | null;
          before: Json | null;
          created_at: string;
          id: string;
          target_id: string | null;
          target_table: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_user_id?: string | null;
          after?: Json | null;
          agency_id?: string | null;
          before?: Json | null;
          created_at?: string;
          id?: string;
          target_id?: string | null;
          target_table?: string | null;
        };
        Update: {
          action?: string;
          actor_user_id?: string | null;
          after?: Json | null;
          agency_id?: string | null;
          before?: Json | null;
          created_at?: string;
          id?: string;
          target_id?: string | null;
          target_table?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "audit_log_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      city: {
        Row: {
          country: string;
          created_at: string;
          id: string;
          name: string;
          slug: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          country?: string;
          created_at?: string;
          id?: string;
          name: string;
          slug: string;
          updated_at?: string;
        };
        Update: {
          country?: string;
          created_at?: string;
          id?: string;
          name?: string;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      contact: {
        Row: {
          agency_id: string;
          consent_at: string | null;
          consent_source: Database["public"]["Enums"]["consent_source"] | null;
          created_at: string;
          deleted_at: string | null;
          email: string | null;
          full_name: string;
          id: string;
          phone_e164: string | null;
          stage: Database["public"]["Enums"]["contact_stage"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          consent_at?: string | null;
          consent_source?: Database["public"]["Enums"]["consent_source"] | null;
          created_at?: string;
          deleted_at?: string | null;
          email?: string | null;
          full_name: string;
          id?: string;
          phone_e164?: string | null;
          stage?: Database["public"]["Enums"]["contact_stage"];
          updated_at?: string;
        };
        Update: {
          agency_id?: string;
          consent_at?: string | null;
          consent_source?: Database["public"]["Enums"]["consent_source"] | null;
          created_at?: string;
          deleted_at?: string | null;
          email?: string | null;
          full_name?: string;
          id?: string;
          phone_e164?: string | null;
          stage?: Database["public"]["Enums"]["contact_stage"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contact_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_event: {
        Row: {
          agency_id: string;
          author_user_id: string | null;
          contact_id: string;
          created_at: string;
          data: NonNullable<Json>;
          id: string;
          type: Database["public"]["Enums"]["contact_event_type"];
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          author_user_id?: string | null;
          contact_id: string;
          created_at?: string;
          data?: NonNullable<Json>;
          id?: string;
          type: Database["public"]["Enums"]["contact_event_type"];
        };
        Update: {
          agency_id?: string;
          author_user_id?: string | null;
          contact_id?: string;
          created_at?: string;
          data?: NonNullable<Json>;
          id?: string;
          type?: Database["public"]["Enums"]["contact_event_type"];
        };
        Relationships: [
          {
            foreignKeyName: "contact_event_agency_id_contact_id_fkey";
            columns: ["agency_id", "contact_id"];
            isOneToOne: false;
            referencedRelation: "contact";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "contact_event_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      feature: {
        Row: {
          agency_id: string;
          base_key: string | null;
          category: Database["public"]["Enums"]["feature_category"];
          created_at: string;
          icon: string;
          id: string;
          is_active: boolean;
          is_filterable: boolean;
          name: string;
          position: number;
          unit: string | null;
          updated_at: string;
          value_type: Database["public"]["Enums"]["feature_value_type"];
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          base_key?: string | null;
          category?: Database["public"]["Enums"]["feature_category"];
          created_at?: string;
          icon?: string;
          id?: string;
          is_active?: boolean;
          is_filterable?: boolean;
          name: string;
          position?: number;
          unit?: string | null;
          updated_at?: string;
          value_type: Database["public"]["Enums"]["feature_value_type"];
        };
        Update: {
          agency_id?: string;
          base_key?: string | null;
          category?: Database["public"]["Enums"]["feature_category"];
          created_at?: string;
          icon?: string;
          id?: string;
          is_active?: boolean;
          is_filterable?: boolean;
          name?: string;
          position?: number;
          unit?: string | null;
          updated_at?: string;
          value_type?: Database["public"]["Enums"]["feature_value_type"];
        };
        Relationships: [
          {
            foreignKeyName: "feature_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      inquiry: {
        Row: {
          agency_id: string;
          contact_id: string;
          created_at: string;
          handled_at: string | null;
          handled_by_user_id: string | null;
          id: string;
          kind: Database["public"]["Enums"]["inquiry_kind"];
          message: string | null;
          preferred_date: string | null;
          preferred_period: Database["public"]["Enums"]["day_period"] | null;
          property_id: string;
          refusal_reason: string | null;
          source: Database["public"]["Enums"]["inquiry_source"];
          status: Database["public"]["Enums"]["inquiry_status"];
          submitted_name: string | null;
          updated_at: string;
          visit_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          contact_id: string;
          created_at?: string;
          handled_at?: string | null;
          handled_by_user_id?: string | null;
          id?: string;
          kind: Database["public"]["Enums"]["inquiry_kind"];
          message?: string | null;
          preferred_date?: string | null;
          preferred_period?: Database["public"]["Enums"]["day_period"] | null;
          property_id: string;
          refusal_reason?: string | null;
          source?: Database["public"]["Enums"]["inquiry_source"];
          status?: Database["public"]["Enums"]["inquiry_status"];
          submitted_name?: string | null;
          updated_at?: string;
          visit_id?: string | null;
        };
        Update: {
          agency_id?: string;
          contact_id?: string;
          created_at?: string;
          handled_at?: string | null;
          handled_by_user_id?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["inquiry_kind"];
          message?: string | null;
          preferred_date?: string | null;
          preferred_period?: Database["public"]["Enums"]["day_period"] | null;
          property_id?: string;
          refusal_reason?: string | null;
          source?: Database["public"]["Enums"]["inquiry_source"];
          status?: Database["public"]["Enums"]["inquiry_status"];
          submitted_name?: string | null;
          updated_at?: string;
          visit_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "inquiry_agency_id_contact_id_fkey";
            columns: ["agency_id", "contact_id"];
            isOneToOne: false;
            referencedRelation: "contact";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "inquiry_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inquiry_agency_id_property_id_fkey";
            columns: ["agency_id", "property_id"];
            isOneToOne: false;
            referencedRelation: "property";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "inquiry_agency_id_visit_id_fkey";
            columns: ["agency_id", "visit_id"];
            isOneToOne: false;
            referencedRelation: "visit";
            referencedColumns: ["agency_id", "id"];
          },
        ];
      };
      invitation: {
        Row: {
          accepted_at: string | null;
          agency_id: string;
          created_at: string;
          email: string;
          expires_at: string;
          id: string;
          invited_by_user_id: string | null;
          kind: Database["public"]["Enums"]["invitation_kind"];
          revoked_at: string | null;
          role_id: string;
          token_hash: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string | null;
          agency_id: string;
          created_at?: string;
          email: string;
          expires_at?: string;
          id?: string;
          invited_by_user_id?: string | null;
          kind?: Database["public"]["Enums"]["invitation_kind"];
          revoked_at?: string | null;
          role_id: string;
          token_hash: string;
          updated_at?: string;
        };
        Update: {
          accepted_at?: string | null;
          agency_id?: string;
          created_at?: string;
          email?: string;
          expires_at?: string;
          id?: string;
          invited_by_user_id?: string | null;
          kind?: Database["public"]["Enums"]["invitation_kind"];
          revoked_at?: string | null;
          role_id?: string;
          token_hash?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invitation_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invitation_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "role";
            referencedColumns: ["id"];
          },
        ];
      };
      membership: {
        Row: {
          agency_id: string;
          created_at: string;
          deactivated_at: string | null;
          deactivated_by_user_id: string | null;
          id: string;
          is_active: boolean;
          role_id: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          created_at?: string;
          deactivated_at?: string | null;
          deactivated_by_user_id?: string | null;
          id?: string;
          is_active?: boolean;
          role_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          agency_id?: string;
          created_at?: string;
          deactivated_at?: string | null;
          deactivated_by_user_id?: string | null;
          id?: string;
          is_active?: boolean;
          role_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "membership_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "membership_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "role";
            referencedColumns: ["id"];
          },
        ];
      };
      neighborhood: {
        Row: {
          agency_id: string;
          base_key: string | null;
          city_id: string;
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          slug: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          base_key?: string | null;
          city_id: string;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          slug: string;
          updated_at?: string;
        };
        Update: {
          agency_id?: string;
          base_key?: string | null;
          city_id?: string;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "neighborhood_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "neighborhood_city_id_fkey";
            columns: ["city_id"];
            isOneToOne: false;
            referencedRelation: "city";
            referencedColumns: ["id"];
          },
        ];
      };
      notification: {
        Row: {
          agency_id: string;
          attempts: number;
          channel: Database["public"]["Enums"]["notification_channel"];
          created_at: string;
          event_type: string;
          id: string;
          last_error: string | null;
          next_attempt_at: string;
          payload: NonNullable<Json>;
          read_at: string | null;
          recipient_email: string | null;
          recipient_user_id: string | null;
          sent_at: string | null;
          status: Database["public"]["Enums"]["notification_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          attempts?: number;
          channel: Database["public"]["Enums"]["notification_channel"];
          created_at?: string;
          event_type: string;
          id?: string;
          last_error?: string | null;
          next_attempt_at?: string;
          payload?: NonNullable<Json>;
          read_at?: string | null;
          recipient_email?: string | null;
          recipient_user_id?: string | null;
          sent_at?: string | null;
          status?: Database["public"]["Enums"]["notification_status"];
          updated_at?: string;
        };
        Update: {
          agency_id?: string;
          attempts?: number;
          channel?: Database["public"]["Enums"]["notification_channel"];
          created_at?: string;
          event_type?: string;
          id?: string;
          last_error?: string | null;
          next_attempt_at?: string;
          payload?: NonNullable<Json>;
          read_at?: string | null;
          recipient_email?: string | null;
          recipient_user_id?: string | null;
          sent_at?: string | null;
          status?: Database["public"]["Enums"]["notification_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notification_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      permission: {
        Row: {
          created_at: string;
          key: string;
          supports_own: boolean;
          version: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          key: string;
          supports_own?: boolean;
          version: string;
        };
        Update: {
          created_at?: string;
          key?: string;
          supports_own?: boolean;
          version?: string;
        };
        Relationships: [];
      };
      profile: {
        Row: {
          created_at: string;
          email: string | null;
          full_name: string | null;
          phone_e164: string | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email?: string | null;
          full_name?: string | null;
          phone_e164?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          full_name?: string | null;
          phone_e164?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      property: {
        Row: {
          advance_months: number | null;
          agency_id: string;
          agent_id: string | null;
          archived_at: string | null;
          availability_confirmed_at: string | null;
          city_id: string | null;
          commission_kind: Database["public"]["Enums"]["commission_kind"];
          commission_note: string | null;
          commission_value: number | null;
          created_at: string;
          created_by_user_id: string | null;
          deposit_months: number | null;
          description: string | null;
          featured_until: string | null;
          freshness_notified_at: string | null;
          hidden_notified_at: string | null;
          id: string;
          landmark_text: string | null;
          neighborhood_id: string | null;
          period: Database["public"]["Enums"]["price_period"] | null;
          price: number | null;
          price_monthly_equiv: number | null;
          property_type_id: string | null;
          published_at: string | null;
          reference: string;
          slug: string | null;
          status: Database["public"]["Enums"]["property_status"];
          title: string | null;
          transaction: Database["public"]["Enums"]["transaction_type"] | null;
          updated_at: string;
          visit_fee: number | null;
        };
        ComputedFields: never;
        Insert: {
          advance_months?: number | null;
          agency_id: string;
          agent_id?: string | null;
          archived_at?: string | null;
          availability_confirmed_at?: string | null;
          city_id?: string | null;
          commission_kind?: Database["public"]["Enums"]["commission_kind"];
          commission_note?: string | null;
          commission_value?: number | null;
          created_at?: string;
          created_by_user_id?: string | null;
          deposit_months?: number | null;
          description?: string | null;
          featured_until?: string | null;
          freshness_notified_at?: string | null;
          hidden_notified_at?: string | null;
          id?: string;
          landmark_text?: string | null;
          neighborhood_id?: string | null;
          period?: Database["public"]["Enums"]["price_period"] | null;
          price?: number | null;
          price_monthly_equiv?: never;
          property_type_id?: string | null;
          published_at?: string | null;
          reference: string;
          slug?: string | null;
          status?: Database["public"]["Enums"]["property_status"];
          title?: string | null;
          transaction?: Database["public"]["Enums"]["transaction_type"] | null;
          updated_at?: string;
          visit_fee?: number | null;
        };
        Update: {
          advance_months?: number | null;
          agency_id?: string;
          agent_id?: string | null;
          archived_at?: string | null;
          availability_confirmed_at?: string | null;
          city_id?: string | null;
          commission_kind?: Database["public"]["Enums"]["commission_kind"];
          commission_note?: string | null;
          commission_value?: number | null;
          created_at?: string;
          created_by_user_id?: string | null;
          deposit_months?: number | null;
          description?: string | null;
          featured_until?: string | null;
          freshness_notified_at?: string | null;
          hidden_notified_at?: string | null;
          id?: string;
          landmark_text?: string | null;
          neighborhood_id?: string | null;
          period?: Database["public"]["Enums"]["price_period"] | null;
          price?: number | null;
          price_monthly_equiv?: never;
          property_type_id?: string | null;
          published_at?: string | null;
          reference?: string;
          slug?: string | null;
          status?: Database["public"]["Enums"]["property_status"];
          title?: string | null;
          transaction?: Database["public"]["Enums"]["transaction_type"] | null;
          updated_at?: string;
          visit_fee?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "property_agency_id_agent_id_fkey";
            columns: ["agency_id", "agent_id"];
            isOneToOne: false;
            referencedRelation: "membership";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "property_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "property_agency_id_neighborhood_id_fkey";
            columns: ["agency_id", "neighborhood_id"];
            isOneToOne: false;
            referencedRelation: "neighborhood";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "property_agency_id_property_type_id_fkey";
            columns: ["agency_id", "property_type_id"];
            isOneToOne: false;
            referencedRelation: "property_type";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "property_city_id_fkey";
            columns: ["city_id"];
            isOneToOne: false;
            referencedRelation: "city";
            referencedColumns: ["id"];
          },
        ];
      };
      property_daily_stats: {
        Row: {
          agency_id: string;
          day: string;
          inquiries: number;
          property_id: string;
          views: number;
          whatsapp_clicks: number;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          day: string;
          inquiries?: number;
          property_id: string;
          views?: number;
          whatsapp_clicks?: number;
        };
        Update: {
          agency_id?: string;
          day?: string;
          inquiries?: number;
          property_id?: string;
          views?: number;
          whatsapp_clicks?: number;
        };
        Relationships: [
          {
            foreignKeyName: "property_daily_stats_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "property_daily_stats_agency_id_property_id_fkey";
            columns: ["agency_id", "property_id"];
            isOneToOne: false;
            referencedRelation: "property";
            referencedColumns: ["agency_id", "id"];
          },
        ];
      };
      property_feature: {
        Row: {
          agency_id: string;
          feature_id: string;
          property_id: string;
          value_bool: boolean | null;
          value_number: number | null;
          value_text: string | null;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          feature_id: string;
          property_id: string;
          value_bool?: boolean | null;
          value_number?: number | null;
          value_text?: string | null;
        };
        Update: {
          agency_id?: string;
          feature_id?: string;
          property_id?: string;
          value_bool?: boolean | null;
          value_number?: number | null;
          value_text?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "property_feature_agency_id_feature_id_fkey";
            columns: ["agency_id", "feature_id"];
            isOneToOne: false;
            referencedRelation: "feature";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "property_feature_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "property_feature_agency_id_property_id_fkey";
            columns: ["agency_id", "property_id"];
            isOneToOne: false;
            referencedRelation: "property";
            referencedColumns: ["agency_id", "id"];
          },
        ];
      };
      property_media: {
        Row: {
          agency_id: string;
          created_at: string;
          height: number | null;
          id: string;
          is_cover: boolean;
          position: number;
          property_id: string;
          storage_path: string;
          updated_at: string;
          variants: NonNullable<Json>;
          width: number | null;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          created_at?: string;
          height?: number | null;
          id?: string;
          is_cover?: boolean;
          position?: number;
          property_id: string;
          storage_path: string;
          updated_at?: string;
          variants?: NonNullable<Json>;
          width?: number | null;
        };
        Update: {
          agency_id?: string;
          created_at?: string;
          height?: number | null;
          id?: string;
          is_cover?: boolean;
          position?: number;
          property_id?: string;
          storage_path?: string;
          updated_at?: string;
          variants?: NonNullable<Json>;
          width?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "property_media_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "property_media_agency_id_property_id_fkey";
            columns: ["agency_id", "property_id"];
            isOneToOne: false;
            referencedRelation: "property";
            referencedColumns: ["agency_id", "id"];
          },
        ];
      };
      property_private_location: {
        Row: {
          access_notes: string | null;
          address_text: string | null;
          agency_id: string;
          created_at: string;
          property_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          access_notes?: string | null;
          address_text?: string | null;
          agency_id: string;
          created_at?: string;
          property_id: string;
          updated_at?: string;
        };
        Update: {
          access_notes?: string | null;
          address_text?: string | null;
          agency_id?: string;
          created_at?: string;
          property_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "property_private_location_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "property_private_location_agency_id_property_id_fkey";
            columns: ["agency_id", "property_id"];
            isOneToOne: false;
            referencedRelation: "property";
            referencedColumns: ["agency_id", "id"];
          },
        ];
      };
      property_type: {
        Row: {
          agency_id: string;
          base_key: string | null;
          created_at: string;
          icon: string;
          id: string;
          is_active: boolean;
          name: string;
          position: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          base_key?: string | null;
          created_at?: string;
          icon?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          position?: number;
          updated_at?: string;
        };
        Update: {
          agency_id?: string;
          base_key?: string | null;
          created_at?: string;
          icon?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          position?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "property_type_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      property_type_feature: {
        Row: {
          agency_id: string;
          feature_id: string;
          is_required: boolean;
          position: number;
          property_type_id: string;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          feature_id: string;
          is_required?: boolean;
          position?: number;
          property_type_id: string;
        };
        Update: {
          agency_id?: string;
          feature_id?: string;
          is_required?: boolean;
          position?: number;
          property_type_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "property_type_feature_agency_id_feature_id_fkey";
            columns: ["agency_id", "feature_id"];
            isOneToOne: false;
            referencedRelation: "feature";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "property_type_feature_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "property_type_feature_agency_id_property_type_id_fkey";
            columns: ["agency_id", "property_type_id"];
            isOneToOne: false;
            referencedRelation: "property_type";
            referencedColumns: ["agency_id", "id"];
          },
        ];
      };
      rate_limit: {
        Row: {
          count: number;
          key: string;
          window_start: string;
        };
        ComputedFields: never;
        Insert: {
          count?: number;
          key: string;
          window_start: string;
        };
        Update: {
          count?: number;
          key?: string;
          window_start?: string;
        };
        Relationships: [];
      };
      role: {
        Row: {
          agency_id: string | null;
          created_at: string;
          id: string;
          is_system: boolean;
          key: string | null;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agency_id?: string | null;
          created_at?: string;
          id?: string;
          is_system?: boolean;
          key?: string | null;
          name: string;
          updated_at?: string;
        };
        Update: {
          agency_id?: string | null;
          created_at?: string;
          id?: string;
          is_system?: boolean;
          key?: string | null;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "role_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
        ];
      };
      role_permission: {
        Row: {
          permission_key: string;
          role_id: string;
          scope: Database["public"]["Enums"]["permission_scope"];
        };
        ComputedFields: never;
        Insert: {
          permission_key: string;
          role_id: string;
          scope: Database["public"]["Enums"]["permission_scope"];
        };
        Update: {
          permission_key?: string;
          role_id?: string;
          scope?: Database["public"]["Enums"]["permission_scope"];
        };
        Relationships: [
          {
            foreignKeyName: "role_permission_permission_key_fkey";
            columns: ["permission_key"];
            isOneToOne: false;
            referencedRelation: "permission";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "role_permission_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "role";
            referencedColumns: ["id"];
          },
        ];
      };
      visit: {
        Row: {
          agency_id: string;
          agent_id: string | null;
          booked_by: Database["public"]["Enums"]["visit_booked_by"];
          cancel_note: string | null;
          cancel_reason: Database["public"]["Enums"]["cancel_reason"] | null;
          cancelled_at: string | null;
          cancelled_by: Database["public"]["Enums"]["cancelled_by"] | null;
          contact_id: string;
          created_at: string;
          created_by_user_id: string | null;
          ends_at: string;
          id: string;
          inquiry_id: string | null;
          property_id: string;
          starts_at: string;
          status: Database["public"]["Enums"]["visit_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agency_id: string;
          agent_id?: string | null;
          booked_by?: Database["public"]["Enums"]["visit_booked_by"];
          cancel_note?: string | null;
          cancel_reason?: Database["public"]["Enums"]["cancel_reason"] | null;
          cancelled_at?: string | null;
          cancelled_by?: Database["public"]["Enums"]["cancelled_by"] | null;
          contact_id: string;
          created_at?: string;
          created_by_user_id?: string | null;
          ends_at: string;
          id?: string;
          inquiry_id?: string | null;
          property_id: string;
          starts_at: string;
          status?: Database["public"]["Enums"]["visit_status"];
          updated_at?: string;
        };
        Update: {
          agency_id?: string;
          agent_id?: string | null;
          booked_by?: Database["public"]["Enums"]["visit_booked_by"];
          cancel_note?: string | null;
          cancel_reason?: Database["public"]["Enums"]["cancel_reason"] | null;
          cancelled_at?: string | null;
          cancelled_by?: Database["public"]["Enums"]["cancelled_by"] | null;
          contact_id?: string;
          created_at?: string;
          created_by_user_id?: string | null;
          ends_at?: string;
          id?: string;
          inquiry_id?: string | null;
          property_id?: string;
          starts_at?: string;
          status?: Database["public"]["Enums"]["visit_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "visit_agency_id_agent_id_fkey";
            columns: ["agency_id", "agent_id"];
            isOneToOne: false;
            referencedRelation: "membership";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "visit_agency_id_contact_id_fkey";
            columns: ["agency_id", "contact_id"];
            isOneToOne: false;
            referencedRelation: "contact";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "visit_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agency";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "visit_agency_id_property_id_fkey";
            columns: ["agency_id", "property_id"];
            isOneToOne: false;
            referencedRelation: "property";
            referencedColumns: ["agency_id", "id"];
          },
          {
            foreignKeyName: "visit_inquiry_fk";
            columns: ["agency_id", "inquiry_id"];
            isOneToOne: false;
            referencedRelation: "inquiry";
            referencedColumns: ["agency_id", "id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      confirm_property: { Args: { p_property: string }; Returns: string };
      team_directory: {
        Args: { p_agency: string };
        Returns: {
          full_name: string;
          is_active: boolean;
          membership_id: string;
          role_id: string;
          user_id: string;
        }[];
      };
    };
    Enums: {
      agency_status: "active" | "suspended";
      cancel_reason:
        | "visitor_request"
        | "visitor_late"
        | "agency"
        | "agent_absent"
        | "property_unavailable"
        | "payment_expired"
        | "other";
      cancelled_by: "visitor" | "agency" | "system";
      commission_kind: "none" | "months" | "percent" | "amount";
      consent_source: "web_form" | "oral" | "account";
      contact_event_type: "note" | "name_change" | "stage_change" | "anonymized";
      contact_stage: "new" | "visit_scheduled" | "visited" | "negotiating" | "won" | "lost";
      day_period: "morning" | "afternoon" | "any";
      domain_kind: "subdomain" | "custom";
      domain_status: "pending" | "active" | "error";
      feature_category: "interior" | "exterior" | "security" | "documents";
      feature_value_type: "bool" | "number" | "text";
      inquiry_kind: "information" | "visit_request";
      inquiry_source: "web_form" | "phone" | "walk_in" | "whatsapp";
      inquiry_status: "new" | "qualified" | "converted" | "refused" | "closed";
      invitation_kind: "member" | "owner";
      late_policy: "keep" | "refund";
      legal_text_kind: "legal_notice" | "privacy" | "terms";
      notification_channel: "in_app" | "email" | "sms" | "web_push";
      notification_status: "queued" | "sent" | "failed";
      payment_mode: "sandbox" | "live";
      payment_status: "pending" | "paid" | "failed" | "expired" | "refund_due" | "refunded";
      permission_scope: "own" | "all";
      price_period: "month" | "year" | "once";
      property_status:
        | "draft"
        | "published"
        | "reserved"
        | "rented"
        | "sold"
        | "archived"
        | "pending_review"
        | "changes_requested"
        | "rejected";
      report_interest: "high" | "medium" | "low";
      report_next_step: "second_visit" | "negotiation" | "application" | "abandon";
      report_objection: "price" | "condition" | "location" | "terms" | "other";
      stat_kind: "view" | "inquiry" | "whatsapp_click";
      transaction_type: "rent" | "sale";
      visit_booked_by: "member" | "visitor";
      visit_booking_mode: "contact_only" | "on_request" | "slots";
      visit_status:
        | "assigned"
        | "to_reassign"
        | "done"
        | "no_show"
        | "cancelled"
        | "pending_payment"
        | "confirmed"
        | "expired";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public_api: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_agency_by_host: { Args: { p_host: string }; Returns: Json };
      get_home_sections: { Args: { p_agency: string }; Returns: Json };
      get_legal_text: {
        Args: {
          p_agency: string;
          p_kind: Database["public"]["Enums"]["legal_text_kind"];
        };
        Returns: Json;
      };
      get_property: {
        Args: { p_agency: string; p_reference: string };
        Returns: Json;
      };
      get_search_facets: { Args: { p_agency: string }; Returns: Json };
      get_similar_properties: {
        Args: { p_agency: string; p_property_id: string };
        Returns: Json;
      };
      search_properties: {
        Args: {
          p_agency: string;
          p_filters?: Json;
          p_page?: number;
          p_sort?: string;
        };
        Returns: Json;
      };
      submit_inquiry: {
        Args: {
          p_agency: string;
          p_email: string;
          p_ip_hash: string;
          p_kind: Database["public"]["Enums"]["inquiry_kind"];
          p_message: string;
          p_name: string;
          p_phone: string;
          p_preferred_date: string;
          p_preferred_period: Database["public"]["Enums"]["day_period"];
          p_property_id: string;
        };
        Returns: Json;
      };
      track: {
        Args: {
          p_agency: string;
          p_ip_hash: string;
          p_kind: Database["public"]["Enums"]["stat_kind"];
          p_property_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      agency_status: ["active", "suspended"],
      cancel_reason: [
        "visitor_request",
        "visitor_late",
        "agency",
        "agent_absent",
        "property_unavailable",
        "payment_expired",
        "other",
      ],
      cancelled_by: ["visitor", "agency", "system"],
      commission_kind: ["none", "months", "percent", "amount"],
      consent_source: ["web_form", "oral", "account"],
      contact_event_type: ["note", "name_change", "stage_change", "anonymized"],
      contact_stage: ["new", "visit_scheduled", "visited", "negotiating", "won", "lost"],
      day_period: ["morning", "afternoon", "any"],
      domain_kind: ["subdomain", "custom"],
      domain_status: ["pending", "active", "error"],
      feature_category: ["interior", "exterior", "security", "documents"],
      feature_value_type: ["bool", "number", "text"],
      inquiry_kind: ["information", "visit_request"],
      inquiry_source: ["web_form", "phone", "walk_in", "whatsapp"],
      inquiry_status: ["new", "qualified", "converted", "refused", "closed"],
      invitation_kind: ["member", "owner"],
      late_policy: ["keep", "refund"],
      legal_text_kind: ["legal_notice", "privacy", "terms"],
      notification_channel: ["in_app", "email", "sms", "web_push"],
      notification_status: ["queued", "sent", "failed"],
      payment_mode: ["sandbox", "live"],
      payment_status: ["pending", "paid", "failed", "expired", "refund_due", "refunded"],
      permission_scope: ["own", "all"],
      price_period: ["month", "year", "once"],
      property_status: [
        "draft",
        "published",
        "reserved",
        "rented",
        "sold",
        "archived",
        "pending_review",
        "changes_requested",
        "rejected",
      ],
      report_interest: ["high", "medium", "low"],
      report_next_step: ["second_visit", "negotiation", "application", "abandon"],
      report_objection: ["price", "condition", "location", "terms", "other"],
      stat_kind: ["view", "inquiry", "whatsapp_click"],
      transaction_type: ["rent", "sale"],
      visit_booked_by: ["member", "visitor"],
      visit_booking_mode: ["contact_only", "on_request", "slots"],
      visit_status: [
        "assigned",
        "to_reassign",
        "done",
        "no_show",
        "cancelled",
        "pending_payment",
        "confirmed",
        "expired",
      ],
    },
  },
  public_api: {
    Enums: {},
  },
} as const;
