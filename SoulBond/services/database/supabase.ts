import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          phone_number: string | null;
          email: string | null;
          full_name: string;
          age: number;
          gender: string;
          city: string;
          state: string | null;
          latitude: number | null;
          longitude: number | null;
          height_cm: number | null;
          religion: string | null;
          education: string | null;
          profession: string | null;
          income_lpa: number | null;
          relationship_intent: string | null;
          marriage_timeline: string | null;
          is_verified: boolean;
          phone_verified: boolean;
          email_verified: boolean;
          selfie_verified: boolean;
          profile_photos: string[];
          online_status: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['users']['Row']>;
      };
      matches: {
        Row: {
          id: string;
          user_id_1: string;
          user_id_2: string;
          is_exclusive: boolean;
          exclusive_since: string | null;
          created_at: string;
        };
      };
      messages: {
        Row: {
          id: string;
          match_id: string;
          sender_id: string;
          receiver_id: string;
          content: string;
          media_url: string | null;
          message_type: string;
          is_read: boolean;
          read_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'created_at'>;
      };
      likes: {
        Row: {
          id: string;
          user_id: string;
          liked_user_id: string;
          is_super_like: boolean;
          comment: string | null;
          created_at: string;
        };
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          transaction_type: string;
          transaction_subtype: string | null;
          amount_inr: number;
          gst_amount: number;
          total_amount_inr: number;
          payment_method: string;
          razorpay_payment_id: string | null;
          status: string;
          coins_given: number;
          invoice_number: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['transactions']['Row'], 'id' | 'created_at'>;
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan_name: string;
          plan_duration_days: number;
          plan_price_inr: number;
          subscription_start: string;
          subscription_end: string;
          status: string;
          auto_renew: boolean;
          created_at: string;
        };
      };
      wallets: {
        Row: {
          id: string;
          user_id: string;
          soul_coins: number;
          created_at: string;
        };
      };
    };
  };
};
