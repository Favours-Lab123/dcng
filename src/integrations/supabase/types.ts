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
      availability_logs: {
        Row: {
          id: string
          landlord_name: string
          property_id: string
          responded_at: string
          response: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          landlord_name: string
          property_id: string
          responded_at?: string
          response: string
        }
        Update: {
          id?: string
          landlord_name?: string
          property_id?: string
          responded_at?: string
          response?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_logs_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          annual_rent_ngn: number
          area: string
          availability_status: string
          condition: string
          created_at: string
          description: string
          founding_50_waiver: boolean
          id: string
          image_url: string
          landlord_name: string
          landlord_nin: string
          landlord_phone: string
          last_confirmed_at: string
          ownership_doc_file: string | null
          ownership_doc_type: string
          property_type: string
          security_features: string
          title: string
          unlock_count: number
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          annual_rent_ngn: number
          area: string
          availability_status?: string
          condition?: string
          created_at?: string
          description?: string
          founding_50_waiver?: boolean
          id?: string
          image_url?: string
          landlord_name: string
          landlord_nin?: string
          landlord_phone: string
          last_confirmed_at?: string
          ownership_doc_file?: string | null
          ownership_doc_type: string
          property_type: string
          security_features?: string
          title: string
          unlock_count?: number
          verification_status?: string
        }
        Update: {
          annual_rent_ngn?: number
          area?: string
          availability_status?: string
          condition?: string
          created_at?: string
          description?: string
          founding_50_waiver?: boolean
          id?: string
          image_url?: string
          landlord_name?: string
          landlord_nin?: string
          landlord_phone?: string
          last_confirmed_at?: string
          ownership_doc_file?: string | null
          ownership_doc_type?: string
          property_type?: string
          security_features?: string
          title?: string
          unlock_count?: number
          verification_status?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          details: string
          id: string
          property_id: string
          property_title: string
          reason: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string
          id?: string
          property_id: string
          property_title: string
          reason: string
          status?: string
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          property_id?: string
          property_title?: string
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      unlock_transactions: {
        Row: {
          amount_ngn: number
          id: string
          payment_reference: string
          payment_status: string
          property_id: string
          tenant_id_file: string | null
          tenant_id_number: string
          tenant_id_type: string
          tenant_name: string
          unlocked_at: string
        }
        ComputedFields: never
        Insert: {
          amount_ngn?: number
          id?: string
          payment_reference: string
          payment_status?: string
          property_id: string
          tenant_id_file?: string | null
          tenant_id_number: string
          tenant_id_type: string
          tenant_name: string
          unlocked_at?: string
        }
        Update: {
          amount_ngn?: number
          id?: string
          payment_reference?: string
          payment_status?: string
          property_id?: string
          tenant_id_file?: string | null
          tenant_id_number?: string
          tenant_id_type?: string
          tenant_name?: string
          unlocked_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "unlock_transactions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      unlock_property: {
        Args: {
          p_property_id: string
          p_tenant_id_file?: string
          p_tenant_id_number: string
          p_tenant_id_type: string
          p_tenant_name: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
