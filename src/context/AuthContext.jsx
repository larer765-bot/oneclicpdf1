"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabaseClient";

const AuthContext = createContext(null);

function mapSupabaseUser(sbUser) {
  if (!sbUser) return null;
  return {
    id: sbUser.id,
    email: sbUser.email || "",
    name: sbUser.user_metadata?.full_name || sbUser.email?.split("@")[0] || "Utilisateur",
    createdAt: sbUser.created_at
  };
}

function translateAuthError(message) {
  const msg = String(message || "").toLowerCase();
  if (msg.includes("invalid login credentials")) return "Adresse e-mail ou mot de passe incorrect.";
  if (msg.includes("user already registered")) return "Un compte existe déjà avec cette adresse e-mail.";
  if (msg.includes("email not confirmed")) return "Veuillez confirmer votre adresse e-mail avant de vous connecter.";
  if (msg.includes("password should be at least")) return "Le mot de passe doit contenir au moins 6 caractères.";
  return message || "Une erreur est survenue.";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const configured = isSupabaseConfigured();

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setReady(true);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(mapSupabaseUser(data?.session?.user));
      setReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(mapSupabaseUser(session?.user));
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const register = async ({ name, email, password }) => {
    const supabase = getSupabase();
    if (!supabase) {
      throw new Error("Supabase n'est pas encore configuré (.env.local manquant).");
    }
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (cleanName.length < 2) throw new Error("Indiquez un nom d'au moins 2 caractères.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Adresse e-mail invalide.");
    if (!password || password.length < 6) throw new Error("Le mot de passe doit contenir au moins 6 caractères.");

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { full_name: cleanName },
        emailRedirectTo: new URL("/connexion", window.location.origin).toString()
      }
    });

    if (error) throw new Error(translateAuthError(error.message));

    const mapped = mapSupabaseUser(data.user);
    if (data.session) setUser(mapped);
    return { user: mapped, needsEmailConfirmation: !data.session };
  };

  const login = async ({ email, password }) => {
    const supabase = getSupabase();
    if (!supabase) {
      throw new Error("Supabase n'est pas encore configuré (.env.local manquant).");
    }
    const cleanEmail = String(email || "").trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });
    if (error) throw new Error(translateAuthError(error.message));
    const mapped = mapSupabaseUser(data.user);
    setUser(mapped);
    return mapped;
  };

  const logout = async () => {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  };

  const updateProfile = async (name) => {
    const supabase = getSupabase();
    if (!supabase || !user) return;
    const cleanName = String(name || "").trim();
    if (cleanName.length < 2) throw new Error("Le nom doit contenir au moins 2 caractères.");

    const { data, error } = await supabase.auth.updateUser({
      data: { full_name: cleanName }
    });
    if (error) throw new Error(translateAuthError(error.message));

    await supabase
      .from("profiles")
      .update({ full_name: cleanName, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    setUser(mapSupabaseUser(data.user));
  };

  const deleteAccount = async () => {
    const supabase = getSupabase();
    if (!supabase || !user) return;
    const { error } = await supabase.rpc("delete_own_account");
    if (error) throw new Error(translateAuthError(error.message));
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, ready, configured, register, login, logout, updateProfile, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      user: null,
      ready: true,
      configured: false,
      register: async () => ({ user: null, needsEmailConfirmation: false }),
      login: async () => null,
      logout: async () => {},
      updateProfile: async () => {},
      deleteAccount: async () => {}
    };
  }
  return ctx;
}
