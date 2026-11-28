export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      products: Table<
        {
          id: number;
          name: string;
          category: string;
          price: number;
          stock: number;
          is_active: boolean;
          created_at: string;
        },
        {
          id?: number;
          name: string;
          category: string;
          price: number;
          stock?: number;
          is_active?: boolean;
          created_at?: string;
        },
        {
          id?: number;
          name?: string;
          category?: string;
          price?: number;
          stock?: number;
          is_active?: boolean;
          created_at?: string;
        }
      >;
      vouchers: Table<
        {
          code: string;
          discount_type: "percent" | "fixed";
          discount_value: number;
          min_order: number;
          max_discount: number | null;
          description: string;
          is_active: boolean;
        },
        {
          code: string;
          discount_type: "percent" | "fixed";
          discount_value: number;
          min_order?: number;
          max_discount?: number | null;
          description: string;
          is_active?: boolean;
        },
        {
          code?: string;
          discount_type?: "percent" | "fixed";
          discount_value?: number;
          min_order?: number;
          max_discount?: number | null;
          description?: string;
          is_active?: boolean;
        }
      >;
      profiles: Table<
        {
          id: string;
          full_name: string;
          phone: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          full_name?: string;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        {
          id?: string;
          full_name?: string;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      addresses: Table<
        {
          id: string;
          user_id: string;
          full_name: string;
          phone: string;
          province: string;
          district: string;
          ward: string;
          street: string;
          note: string;
          is_default: boolean;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          full_name: string;
          phone: string;
          province: string;
          district?: string;
          ward: string;
          street: string;
          note?: string;
          is_default?: boolean;
          created_at?: string;
        },
        {
          id?: string;
          user_id?: string;
          full_name?: string;
          phone?: string;
          province?: string;
          district?: string;
          ward?: string;
          street?: string;
          note?: string;
          is_default?: boolean;
          created_at?: string;
        }
      >;
      orders: Table<
        {
          id: string;
          order_code: string;
          user_id: string;
          status: "pending" | "confirmed" | "completed" | "cancelled";
          subtotal: number;
          shipping_fee: number;
          discount: number;
          total: number;
          voucher_code: string | null;
          shipping_address: Json;
          created_at: string;
        },
        {
          id?: string;
          order_code: string;
          user_id: string;
          status?: "pending" | "confirmed" | "completed" | "cancelled";
          subtotal: number;
          shipping_fee: number;
          discount?: number;
          total: number;
          voucher_code?: string | null;
          shipping_address: Json;
          created_at?: string;
        },
        {
          id?: string;
          order_code?: string;
          user_id?: string;
          status?: "pending" | "confirmed" | "completed" | "cancelled";
          subtotal?: number;
          shipping_fee?: number;
          discount?: number;
          total?: number;
          voucher_code?: string | null;
          shipping_address?: Json;
          created_at?: string;
        }
      >;
      order_items: Table<
        {
          id: string;
          order_id: string;
          product_id: number | null;
          product_name: string;
          unit_price: number;
          quantity: number;
          created_at: string;
        },
        {
          id?: string;
          order_id: string;
          product_id?: number | null;
          product_name: string;
          unit_price: number;
          quantity: number;
          created_at?: string;
        },
        {
          id?: string;
          order_id?: string;
          product_id?: number | null;
          product_name?: string;
          unit_price?: number;
          quantity?: number;
          created_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      place_order: {
        Args: {
          p_items: { product_id: number; quantity: number }[];
          p_voucher_code: string | null;
          p_address: {
            fullName: string;
            phone: string;
            province: string;
            district: string;
            ward: string;
            street: string;
            note: string;
          };
        };
        Returns: {
          id: string;
          order_code: string;
          subtotal: number;
          shipping_fee: number;
          discount: number;
          total: number;
        };
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
