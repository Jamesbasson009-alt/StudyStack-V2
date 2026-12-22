/**
 * Single shared Supabase client for StudyStack.
 *
 * Assumes a Vite project, so env vars come from import.meta.env and must be prefixed
 * VITE_ (Vite only exposes prefixed vars to browser code). If this is a Create React App
 * project instead, swap the two lines below for:
 *   const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
 *   const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;
 * and rename the keys in your .env file to match.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

function createMissingSupabaseError() {
  return {
    message:
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file to enable accounts and database sync.',
  };
}

function createQueryStub() {
  let isSingle = false;
  let isMaybeSingle = false;
  let isMutation = false;

  const resolve = () => {
    if (isMutation) {
      return Promise.resolve({ data: null, error: createMissingSupabaseError() });
    }
    return Promise.resolve({
      data: isSingle || isMaybeSingle ? null : [],
      count: 0,
      error: null,
    });
  };

  const builder = {
    select: () => builder,
    eq: () => builder,
    neq: () => builder,
    or: () => builder,
    ilike: () => builder,
    like: () => builder,
    lte: () => builder,
    gte: () => builder,
    lt: () => builder,
    gt: () => builder,
    in: () => builder,
    order: () => builder,
    limit: () => builder,
    insert: () => {
      isMutation = true;
      return builder;
    },
    update: () => {
      isMutation = true;
      return builder;
    },
    upsert: () => {
      isMutation = true;
      return builder;
    },
    delete: () => {
      isMutation = true;
      return builder;
    },
    single: () => {
      isSingle = true;
      return resolve();
    },
    maybeSingle: () => {
      isMaybeSingle = true;
      return resolve();
    },
    then: (onFulfilled, onRejected) => resolve().then(onFulfilled, onRejected),
    catch: (onRejected) => resolve().catch(onRejected),
    finally: (onFinally) => resolve().finally(onFinally),
  };

  return builder;
}

function createStubClient() {
  console.warn(
    '[AI Studio] Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY — running with offline Supabase stub.'
  );

  return {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signOut: async () => ({ error: null }),
      signInWithPassword: async () => ({
        data: { user: null, session: null },
        error: createMissingSupabaseError(),
      }),
      signUp: async () => ({
        data: { user: null, session: null },
        error: createMissingSupabaseError(),
      }),
      resend: async () => ({ error: createMissingSupabaseError() }),
    },
    from: () => createQueryStub(),
    rpc: async (fnName) => {
      if (fnName === 'get_friend_timetables') {
        return { data: [], error: null };
      }
      return { data: null, error: createMissingSupabaseError() };
    },
    storage: {
      from: () => ({
        upload: async () => ({ data: null, error: createMissingSupabaseError() }),
        remove: async () => ({ data: [], error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  };
}

// The anon key is meant to be public - it's safe in browser code. Real enforcement
// (password hashing, sessions, rate limiting) happens on Supabase's servers, gated by
// the Row Level Security rules you set up in the dashboard/SQL editor.
export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : createStubClient();
