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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      distance_matrix: {
        Row: {
          email_distance_matrix: string
          projeto_distance_matrix: string | null
          projeto_id: number
          senha_email_distance_matrix: string | null
          token_distance_matrix: string | null
        }
        ComputedFields: never
        Insert: {
          email_distance_matrix: string
          projeto_distance_matrix?: string | null
          projeto_id: number
          senha_email_distance_matrix?: string | null
          token_distance_matrix?: string | null
        }
        Update: {
          email_distance_matrix?: string
          projeto_distance_matrix?: string | null
          projeto_id?: number
          senha_email_distance_matrix?: string | null
          token_distance_matrix?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "distance_matrix_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos_matriz: {
        Row: {
          cliente_ts: string | null
          config_toml: string | null
          created_at: string
          env: string | null
          firebase_ts: string | null
          id: number
          nome_projeto: string | null
          restaurant_header: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_ts?: string | null
          config_toml?: string | null
          created_at?: string
          env?: string | null
          firebase_ts?: string | null
          id?: number
          nome_projeto?: string | null
          restaurant_header?: string | null
        }
        Update: {
          cliente_ts?: string | null
          config_toml?: string | null
          created_at?: string
          env?: string | null
          firebase_ts?: string | null
          id?: number
          nome_projeto?: string | null
          restaurant_header?: string | null
        }
        Relationships: []
      }
      firebase: {
        Row: {
          email_firebase: string | null
          firebase_config_json: string | null
          projeto_id: number
          senha_email_firebase: string | null
          service_account_json: string | null
        }
        ComputedFields: never
        Insert: {
          email_firebase?: string | null
          firebase_config_json?: string | null
          projeto_id: number
          senha_email_firebase?: string | null
          service_account_json?: string | null
        }
        Update: {
          email_firebase?: string | null
          firebase_config_json?: string | null
          projeto_id?: number
          senha_email_firebase?: string | null
          service_account_json?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "firebase_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      github: {
        Row: {
          email_github: string
          projeto_id: number
          senha_email_github: string | null
          webhook: string | null
        }
        ComputedFields: never
        Insert: {
          email_github: string
          projeto_id: number
          senha_email_github?: string | null
          webhook?: string | null
        }
        Update: {
          email_github?: string
          projeto_id?: number
          senha_email_github?: string | null
          webhook?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "github_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      google_cloud: {
        Row: {
          email_google_cloud: string | null
          projeto_id: number
          senha_email_google_cloud: string | null
        }
        ComputedFields: never
        Insert: {
          email_google_cloud?: string | null
          projeto_id: number
          senha_email_google_cloud?: string | null
        }
        Update: {
          email_google_cloud?: string | null
          projeto_id?: number
          senha_email_google_cloud?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "google_cloud_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      keep_alive: {
        Row: {
          check: string | null
          created_at: string
          id: number
        }
        ComputedFields: never
        Insert: {
          check?: string | null
          created_at?: string
          id?: number
        }
        Update: {
          check?: string | null
          created_at?: string
          id?: number
        }
        Relationships: []
      }
      lovable: {
        Row: {
          email_lovable: string | null
          lovable: string | null
          projeto_id: number
        }
        ComputedFields: never
        Insert: {
          email_lovable?: string | null
          lovable?: string | null
          projeto_id: number
        }
        Update: {
          email_lovable?: string | null
          lovable?: string | null
          projeto_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "lovable_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      postgres: {
        Row: {
          connections: string | null
          database: string | null
          host: string | null
          name: string | null
          password: string | null
          port: string | null
          projeto_id: number
          ssl: string | null
          type: string | null
          user: string | null
          webhook: string | null
        }
        ComputedFields: never
        Insert: {
          connections?: string | null
          database?: string | null
          host?: string | null
          name?: string | null
          password?: string | null
          port?: string | null
          projeto_id: number
          ssl?: string | null
          type?: string | null
          user?: string | null
          webhook?: string | null
        }
        Update: {
          connections?: string | null
          database?: string | null
          host?: string | null
          name?: string | null
          password?: string | null
          port?: string | null
          projeto_id?: number
          ssl?: string | null
          type?: string | null
          user?: string | null
          webhook?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "postgres_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_destino: {
        Row: {
          ".env": string | null
          "client.ts": string | null
          "config.toml": string | null
          cor1_empresa: string | null
          cor2_empresa: string | null
          created_at: string
          cred_firebase: string | null
          cred_github: string | null
          cred_supabase: string | null
          "firebase.ts": string | null
          id: number
          linha1_empresa: string | null
          linha2_empresa: string | null
          linha3_empresa: string | null
          linha4_empresa: string | null
          linha5_empresa: string | null
          nome_empresa: string | null
          Restaurant_Header: string | null
          url_logo_empresa: string | null
          url_restaurant_banner_empresa: string | null
        }
        ComputedFields: never
        Insert: {
          ".env"?: string | null
          "client.ts"?: string | null
          "config.toml"?: string | null
          cor1_empresa?: string | null
          cor2_empresa?: string | null
          created_at?: string
          cred_firebase?: string | null
          cred_github?: string | null
          cred_supabase?: string | null
          "firebase.ts"?: string | null
          id?: number
          linha1_empresa?: string | null
          linha2_empresa?: string | null
          linha3_empresa?: string | null
          linha4_empresa?: string | null
          linha5_empresa?: string | null
          nome_empresa?: string | null
          Restaurant_Header?: string | null
          url_logo_empresa?: string | null
          url_restaurant_banner_empresa?: string | null
        }
        Update: {
          ".env"?: string | null
          "client.ts"?: string | null
          "config.toml"?: string | null
          cor1_empresa?: string | null
          cor2_empresa?: string | null
          created_at?: string
          cred_firebase?: string | null
          cred_github?: string | null
          cred_supabase?: string | null
          "firebase.ts"?: string | null
          id?: number
          linha1_empresa?: string | null
          linha2_empresa?: string | null
          linha3_empresa?: string | null
          linha4_empresa?: string | null
          linha5_empresa?: string | null
          nome_empresa?: string | null
          Restaurant_Header?: string | null
          url_logo_empresa?: string | null
          url_restaurant_banner_empresa?: string | null
        }
        Relationships: []
      }
      projeto_google_cloud: {
        Row: {
          ga4_data_api_key_google_cloud: string | null
          google_maps_api_key_google_cloud: string | null
          projeto_google_cloud: string | null
          projeto_id: number
          service_account_google_cloud: string | null
        }
        ComputedFields: never
        Insert: {
          ga4_data_api_key_google_cloud?: string | null
          google_maps_api_key_google_cloud?: string | null
          projeto_google_cloud?: string | null
          projeto_id: number
          service_account_google_cloud?: string | null
        }
        Update: {
          ga4_data_api_key_google_cloud?: string | null
          google_maps_api_key_google_cloud?: string | null
          projeto_google_cloud?: string | null
          projeto_id?: number
          service_account_google_cloud?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projeto_google_cloud_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_matriz: {
        Row: {
          ".env": string | null
          "client.ts": string | null
          "config.toml": string | null
          cor1_empresa: string | null
          cor2_empresa: string | null
          created_at: string
          cred_firebase: string | null
          cred_github: string | null
          cred_supabase: string | null
          "firebase.ts": string | null
          id: number
          linha1_empresa: string | null
          linha2_empresa: string | null
          linha3_empresa: string | null
          linha4_empresa: string | null
          linha5_empresa: string | null
          nome_empresa: string | null
          Restaurant_Header: string | null
          url_logo_empresa: string | null
          url_restaurant_banner_empresa: string | null
        }
        ComputedFields: never
        Insert: {
          ".env"?: string | null
          "client.ts"?: string | null
          "config.toml"?: string | null
          cor1_empresa?: string | null
          cor2_empresa?: string | null
          created_at?: string
          cred_firebase?: string | null
          cred_github?: string | null
          cred_supabase?: string | null
          "firebase.ts"?: string | null
          id?: number
          linha1_empresa?: string | null
          linha2_empresa?: string | null
          linha3_empresa?: string | null
          linha4_empresa?: string | null
          linha5_empresa?: string | null
          nome_empresa?: string | null
          Restaurant_Header?: string | null
          url_logo_empresa?: string | null
          url_restaurant_banner_empresa?: string | null
        }
        Update: {
          ".env"?: string | null
          "client.ts"?: string | null
          "config.toml"?: string | null
          cor1_empresa?: string | null
          cor2_empresa?: string | null
          created_at?: string
          cred_firebase?: string | null
          cred_github?: string | null
          cred_supabase?: string | null
          "firebase.ts"?: string | null
          id?: number
          linha1_empresa?: string | null
          linha2_empresa?: string | null
          linha3_empresa?: string | null
          linha4_empresa?: string | null
          linha5_empresa?: string | null
          nome_empresa?: string | null
          Restaurant_Header?: string | null
          url_logo_empresa?: string | null
          url_restaurant_banner_empresa?: string | null
        }
        Relationships: []
      }
      projetos: {
        Row: {
          created_at: string
          descricao: string | null
          email_perfil: string | null
          id: number
          nome_do_projeto: string
          observacoes: string | null
          url_do_projeto: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string | null
          email_perfil?: string | null
          id?: number
          nome_do_projeto: string
          observacoes?: string | null
          url_do_projeto?: string | null
        }
        Update: {
          created_at?: string
          descricao?: string | null
          email_perfil?: string | null
          id?: number
          nome_do_projeto?: string
          observacoes?: string | null
          url_do_projeto?: string | null
        }
        Relationships: []
      }
      redis: {
        Row: {
          database_number_redis: string | null
          email_redis: string | null
          host_redis: string | null
          nome_da_credencial: string | null
          port_redis: string | null
          projeto_id: number
          senha_email_redis: string | null
          senha_redis: string | null
          ssl: string | null
          user_redis: string | null
          webhook: string | null
        }
        ComputedFields: never
        Insert: {
          database_number_redis?: string | null
          email_redis?: string | null
          host_redis?: string | null
          nome_da_credencial?: string | null
          port_redis?: string | null
          projeto_id: number
          senha_email_redis?: string | null
          senha_redis?: string | null
          ssl?: string | null
          user_redis?: string | null
          webhook?: string | null
        }
        Update: {
          database_number_redis?: string | null
          email_redis?: string | null
          host_redis?: string | null
          nome_da_credencial?: string | null
          port_redis?: string | null
          projeto_id?: number
          senha_email_redis?: string | null
          senha_redis?: string | null
          ssl?: string | null
          user_redis?: string | null
          webhook?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "redis_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      repositorio_github: {
        Row: {
          branch_padrao: string | null
          email_github: string | null
          pat_github: string | null
          projeto_github: string | null
          projeto_id: number
          repositorio_github: string | null
          url_github: string | null
          webhook: string | null
        }
        ComputedFields: never
        Insert: {
          branch_padrao?: string | null
          email_github?: string | null
          pat_github?: string | null
          projeto_github?: string | null
          projeto_id: number
          repositorio_github?: string | null
          url_github?: string | null
          webhook?: string | null
        }
        Update: {
          branch_padrao?: string | null
          email_github?: string | null
          pat_github?: string | null
          projeto_github?: string | null
          projeto_id?: number
          repositorio_github?: string | null
          url_github?: string | null
          webhook?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "repositorio_github_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      supabase: {
        Row: {
          database_password_supabase: string | null
          email_supabase: string | null
          id_projeto_supabase: string | null
          organizacao_supabase: string | null
          projeto_id: number
          publishable_key_supabase: string | null
          secret_key_supabase: string | null
          senha_email_supabase: string | null
          token_supabase: string | null
          url_supabase: string | null
          webhook: string | null
        }
        ComputedFields: never
        Insert: {
          database_password_supabase?: string | null
          email_supabase?: string | null
          id_projeto_supabase?: string | null
          organizacao_supabase?: string | null
          projeto_id: number
          publishable_key_supabase?: string | null
          secret_key_supabase?: string | null
          senha_email_supabase?: string | null
          token_supabase?: string | null
          url_supabase?: string | null
          webhook?: string | null
        }
        Update: {
          database_password_supabase?: string | null
          email_supabase?: string | null
          id_projeto_supabase?: string | null
          organizacao_supabase?: string | null
          projeto_id?: number
          publishable_key_supabase?: string | null
          secret_key_supabase?: string | null
          senha_email_supabase?: string | null
          token_supabase?: string | null
          url_supabase?: string | null
          webhook?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supabase_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: true
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      tokens: {
        Row: {
          created_at: string | null
          id: string
          token: string
          used: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          token: string
          used?: boolean | null
        }
        Update: {
          created_at?: string | null
          id?: string
          token?: string
          used?: boolean | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_projeto_completo: { Args: { p_projeto_id: number }; Returns: Json }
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
