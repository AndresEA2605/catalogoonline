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
      legal_requests: {
        Row: {
          id: string;
          ticket_code: string;
          full_name: string;
          email: string;
          request_type: "personal_data" | "consumer" | "service" | "security" | "other";
          message: string;
          privacy_notice_version: string;
          status: "received" | "in_review" | "responded" | "closed";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          ticket_code?: string;
          full_name: string;
          email: string;
          request_type: "personal_data" | "consumer" | "service" | "security" | "other";
          message: string;
          privacy_notice_version: string;
          status?: "received" | "in_review" | "responded" | "closed";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          ticket_code?: string;
          full_name?: string;
          email?: string;
          request_type?: "personal_data" | "consumer" | "service" | "security" | "other";
          message?: string;
          privacy_notice_version?: string;
          status?: "received" | "in_review" | "responded" | "closed";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          role: "customer" | "admin";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: "customer" | "admin";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: "customer" | "admin";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      stores: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          slug: string;
          description: string | null;
          logo_url: string | null;
          cover_url: string | null;
          cover_position_x: number;
          cover_position_y: number;
          background_color: string | null;
          surface_color: string | null;
          body_color: string | null;
          heading_color: string | null;
          subtitle_color: string | null;
          muted_color: string | null;
          muted_text_color: string | null;
          primary_color: string | null;
          primary_text_color: string | null;
          accent_color: string | null;
          border_color: string | null;
          heading_font: "sans" | "serif" | "rounded" | "mono";
          subtitle_font: "sans" | "serif" | "rounded" | "mono";
          whatsapp_number: string | null;
          instagram_username: string | null;
          currency: string;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          slug: string;
          description?: string | null;
          logo_url?: string | null;
          cover_url?: string | null;
          cover_position_x?: number;
          cover_position_y?: number;
          background_color?: string | null;
          surface_color?: string | null;
          body_color?: string | null;
          heading_color?: string | null;
          subtitle_color?: string | null;
          muted_color?: string | null;
          muted_text_color?: string | null;
          primary_color?: string | null;
          primary_text_color?: string | null;
          accent_color?: string | null;
          border_color?: string | null;
          heading_font?: "sans" | "serif" | "rounded" | "mono";
          subtitle_font?: "sans" | "serif" | "rounded" | "mono";
          whatsapp_number?: string | null;
          instagram_username?: string | null;
          currency?: string;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          logo_url?: string | null;
          cover_url?: string | null;
          cover_position_x?: number;
          cover_position_y?: number;
          background_color?: string | null;
          surface_color?: string | null;
          body_color?: string | null;
          heading_color?: string | null;
          subtitle_color?: string | null;
          muted_color?: string | null;
          muted_text_color?: string | null;
          primary_color?: string | null;
          primary_text_color?: string | null;
          accent_color?: string | null;
          border_color?: string | null;
          heading_font?: "sans" | "serif" | "rounded" | "mono";
          subtitle_font?: "sans" | "serif" | "rounded" | "mono";
          whatsapp_number?: string | null;
          instagram_username?: string | null;
          currency?: string;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stores_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          description: string | null;
          price: number | null;
          currency: string | null;
          sku: string | null;
          is_published: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          description?: string | null;
          price?: number | null;
          currency?: string | null;
          sku?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          price?: number | null;
          currency?: string | null;
          sku?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          storage_key: string | null;
          url: string;
          alt_text: string | null;
          sort_order: number;
          is_primary: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          storage_key?: string | null;
          url: string;
          alt_text?: string | null;
          sort_order?: number;
          is_primary?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          storage_key?: string | null;
          url?: string;
          alt_text?: string | null;
          sort_order?: number;
          is_primary?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      categories: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          description: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "categories_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      product_categories: {
        Row: {
          product_id: string;
          category_id: string;
          created_at: string;
        };
        Insert: {
          product_id: string;
          category_id: string;
          created_at?: string;
        };
        Update: {
          product_id?: string;
          category_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_categories_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_categories_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      purchase_links: {
        Row: {
          id: string;
          product_id: string;
          label: string;
          url: string;
          platform: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          label: string;
          url: string;
          platform?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          label?: string;
          url?: string;
          platform?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "purchase_links_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      store_domains: {
        Row: {
          id: string;
          store_id: string;
          domain: string;
          is_primary: boolean;
          is_verified: boolean;
          verification_token: string | null;
          verified_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          domain: string;
          is_primary?: boolean;
          is_verified?: boolean;
          verification_token?: string | null;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          domain?: string;
          is_primary?: boolean;
          is_verified?: boolean;
          verification_token?: string | null;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_domains_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
