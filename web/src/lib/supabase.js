// src/lib/supabase.js
// This file creates the Supabase client for the web dashboard.
// Supabase handles our database, authentication, and real-time updates.

import { createClient } from '@supabase/supabase-js'

// These values come from your .env file
const supabaseUrl        = import.meta.env.VITE_SUPABASE_URL
const supabasePublishKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Create and export the Supabase client
// Note: newer Supabase projects use a "publishable key" (sb_publishable_...)
// instead of the old anon JWT key — we pass it the same way
export const supabase = createClient(supabaseUrl, supabasePublishKey)
