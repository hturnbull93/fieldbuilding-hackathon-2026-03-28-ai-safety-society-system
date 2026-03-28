// Hand-written stub. Replace with generated types:
// npx supabase gen types typescript --project-id <your-project-ref> --schema public > types/database.ts

export type UserRole = 'committee_member'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          display_name: string
          role: UserRole
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          display_name: string
          role?: UserRole
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          display_name?: string
          role?: UserRole
          updated_at?: string
        }
        Relationships: []
      }
      society_info: {
        Row: {
          id: string
          name: string
          purpose_text: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          name?: string
          purpose_text?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          name?: string
          purpose_text?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      committee_roles: {
        Row: {
          id: string
          name: string
          description: string
          display_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          display_order?: number
          created_at?: string
        }
        Update: {
          name?: string
          description?: string
          display_order?: number
        }
        Relationships: []
      }
      members: {
        Row: {
          id: string
          profile_id: string
          committee_role_id: string
          year: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          committee_role_id: string
          year: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          profile_id?: string
          committee_role_id?: string
          year?: number
          is_active?: boolean
        }
        Relationships: []
      }
      processes: {
        Row: {
          id: string
          title: string
          description: string
          frequency: string
          instructions_markdown: string
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string
          frequency?: string
          instructions_markdown?: string
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          description?: string
          frequency?: string
          instructions_markdown?: string
          display_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      process_role_assignments: {
        Row: {
          process_id: string
          committee_role_id: string
        }
        Insert: {
          process_id: string
          committee_role_id: string
        }
        Update: {
          process_id?: string
          committee_role_id?: string
        }
        Relationships: []
      }
      event_types: {
        Row: {
          id: string
          title: string
          description: string
          cadence: string
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string
          cadence?: string
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          description?: string
          cadence?: string
          display_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      event_type_role_instructions: {
        Row: {
          id: string
          event_type_id: string
          committee_role_id: string
          instructions_markdown: string
        }
        Insert: {
          id?: string
          event_type_id: string
          committee_role_id: string
          instructions_markdown?: string
        }
        Update: {
          instructions_markdown?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_role: UserRole
    }
    CompositeTypes: Record<string, never>
  }
}
