"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";

const PdfTransferContext = createContext(null);

export function PdfTransferProvider({ children }) {
  const { user } = useAuth();
  const [transferredFile, setTransferredFile] = useState(null);
  const [stats, setStats] = useState({ count: 0, bytesProcessed: 0 });
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    try {
      const savedStats = JSON.parse(localStorage.getItem("oneclicpdf-stats") || "null");
      if (savedStats) setStats(savedStats);
      const savedTheme = localStorage.getItem("oneclicpdf-theme");
      if (savedTheme === "dark") {
        setTheme("dark");
        document.documentElement.classList.add("dark");
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase || !user) return;

    supabase
      .from("user_preferences")
      .select("files_processed, bytes_processed")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setStats((prev) => ({
            count: Math.max(prev.count, data.files_processed || 0),
            bytesProcessed: Math.max(prev.bytesProcessed, Number(data.bytes_processed || 0))
          }));
        }
      });
  }, [user]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem("oneclicpdf-theme", next);
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const recordProcess = (bytes = 0) => {
    setStats((prev) => {
      const next = {
        count: prev.count + 1,
        bytesProcessed: prev.bytesProcessed + Math.max(0, bytes)
      };
      try {
        localStorage.setItem("oneclicpdf-stats", JSON.stringify(next));
      } catch {
        // Ignore
      }
      const supabase = getSupabase();
      if (supabase && user) {
        supabase
          .from("user_preferences")
          .upsert({
            user_id: user.id,
            files_processed: next.count,
            bytes_processed: next.bytesProcessed,
            updated_at: new Date().toISOString()
          })
          .then(() => {});
      }
      return next;
    });
  };

  const consumeTransferredFile = () => {
    const file = transferredFile;
    setTransferredFile(null);
    return file;
  };

  return (
    <PdfTransferContext.Provider
      value={{
        transferredFile,
        setTransferredFile,
        consumeTransferredFile,
        stats,
        recordProcess,
        theme,
        toggleTheme
      }}
    >
      {children}
    </PdfTransferContext.Provider>
  );
}

export function usePdfTransfer() {
  const ctx = useContext(PdfTransferContext);
  if (!ctx) {
    return {
      transferredFile: null,
      setTransferredFile: () => {},
      consumeTransferredFile: () => null,
      stats: { count: 0, bytesProcessed: 0 },
      recordProcess: () => {},
      theme: "light",
      toggleTheme: () => {}
    };
  }
  return ctx;
}
