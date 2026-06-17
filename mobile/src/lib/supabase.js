// src/lib/supabase.js
// Creates the Supabase client for the React Native mobile app.
// Uses AsyncStorage to persist the session (keeps user logged in between app restarts).

import Constants from 'expo-constants'
import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'

const expoExtra = Constants.expoConfig?.extra ?? {}
const supabaseUrl = expoExtra.EXPO_PUBLIC_SUPABASE_URL ?? process.env.EXPO_PUBLIC_SUPABASE_URL
const supabaseKey = expoExtra.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase environment variables are missing. Check mobile/.env and mobile/app.json extra.')
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})
