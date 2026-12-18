import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { SUPABASE_ANON_KEY as anon, SUPABASE_URL as url } from './config';

// Null in demo mode (EXPO_PUBLIC_DEMO=1). Screens then fall back to sample data.
export const supabase =
  url && anon
    ? createClient(url, anon, {
        auth: {
          storage: Platform.OS === 'web' ? undefined : AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: Platform.OS === 'web',
        },
      })
    : null;
