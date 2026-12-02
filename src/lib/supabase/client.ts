// ============================================================================
// SUPABASE CLIENT - Configuration centralisée
// ============================================================================

import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

// Client côté navigateur (React components)
export function createSupabaseBrowserClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase browser client requires the public URL and anon key.');
  }

  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
}

// Instance singleton pour le navigateur
let browserClient: ReturnType<typeof createSupabaseBrowserClient> | null = null;

export function getSupabaseBrowserClient() {
  if (!browserClient) {
    browserClient = createSupabaseBrowserClient();
  }
  return browserClient;
}

// ============================================================================
// HELPERS TYPES
// ============================================================================

// Type pour les réponses Supabase
export type SupabaseResponse<T> =
  | { data: T; error: null }
  | { data: null; error: { message: string; code?: string; details?: string; hint?: string } };

// Helper pour gérer les erreurs
export function handleSupabaseError<T>(response: SupabaseResponse<T>): T {
  if (response.error) {
    throw new Error(response.error.message);
  }
  return response.data as T;
}

// Helper pour les requêtes paginées
export interface PaginationParams {
  page?: number;
  pageSize?: number;
  orderBy?: string;
  ascending?: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function paginatedQuery<T>(
  query: ReturnType<
    ReturnType<ReturnType<typeof createSupabaseBrowserClient>['from']>['select']
  >,
  params: PaginationParams = {}
): Promise<PaginatedResult<T>> {
  const { page = 1, pageSize = 20, orderBy = 'created_at', ascending = false } = params;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query
    .order(orderBy, { ascending })
    .range(from, to)
    .returns<T[]>();

  if (error) throw new Error(error.message);

  return {
    data: data || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize)
  };
}

// ============================================================================
// REALTIME HELPERS
// ============================================================================

export type RealtimeCallback<T> = (payload: {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  new: T | null;
  old: T | null;
}) => void;

export function subscribeToTable<T>(
  table: string,
  callback: RealtimeCallback<T>,
  filter?: string
) {
  const supabase = getSupabaseBrowserClient();

  let channel = supabase
    .channel(`realtime:${table}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table,
        filter
      },
      (payload) => callback(payload as unknown as Parameters<RealtimeCallback<T>>[0])
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

// ============================================================================
// STORAGE HELPERS
// ============================================================================

export async function uploadFile(
  bucket: string,
  path: string,
  file: File | Blob,
  options?: { contentType?: string; upsert?: boolean }
) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, options);

  if (error) throw new Error(error.message);
  return data;
}

export async function downloadFile(bucket: string, path: string) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.storage.from(bucket).download(path);
  if (error) throw new Error(error.message);
  return data;
}

export function getPublicUrl(bucket: string, path: string) {
  const supabase = getSupabaseBrowserClient();
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteFile(bucket: string, paths: string[]) {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.storage.from(bucket).remove(paths);
  if (error) throw new Error(error.message);
}

// ============================================================================
// AUTH HELPERS (déjà dans AuthContext, mais utiles ici aussi)
// ============================================================================

export async function getCurrentUser() {
  const supabase = getSupabaseBrowserClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw new Error(error.message);
  return user;
}

export async function getCurrentSession() {
  const supabase = getSupabaseBrowserClient();
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  return session;
}

export async function getPharmacyId(): Promise<string> {
  const supabase = getSupabaseBrowserClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Utilisateur non connecté');

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('pharmacy_id')
    .eq('id', user.id)
    .single();

  if (error) throw new Error(error.message);
  if (!profile?.pharmacy_id) throw new Error('Pharmacie non configurée');

  return profile.pharmacy_id;
}

export async function getUserRole(): Promise<string> {
  const supabase = getSupabaseBrowserClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Utilisateur non connecté');

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (error) throw new Error(error.message);
  return profile?.role || 'preparateur';
}

// ============================================================================
// RPC HELPERS
// ============================================================================

type RpcFunctionName = keyof Database['public']['Functions'];
type RpcArgs<Name extends RpcFunctionName> = Database['public']['Functions'][Name]['Args'];
type RpcParameters<Name extends RpcFunctionName> =
  RpcArgs<Name> extends Record<PropertyKey, never> ? [params?: RpcArgs<Name>] : [params: RpcArgs<Name>];

export async function callRPC<Name extends RpcFunctionName>(
  functionName: Name,
  ...args: RpcParameters<Name>
): Promise<Database['public']['Functions'][Name]['Returns']> {
  const supabase = getSupabaseBrowserClient();
  const params = args[0] ?? ({} as RpcArgs<Name>);
  const { data, error } = await supabase.rpc(functionName, params);
  if (error) throw new Error(error.message);
  return data;
}