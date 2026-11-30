"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { Session, User } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";
import { aviso } from "@/components/ui/Toast";
import { sairDoPainel } from "@/lib/sairPainel";

interface Perfil {
  tipo: "admin" | "visitante" | null;
  role?: string;
  nome?: string;
  avatar_url?: string;
  isGod?: boolean; // Adm Deus
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  perfil: Perfil | null;
  loading: boolean;
  logout: () => Promise<void>;
  sairPainel: () => Promise<void>;
  isAdmin: boolean;
  isGod: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadPerfil(currentUser: User | null) {
    if (!currentUser) {
      setPerfil(null);
      return;
    }

    const email = currentUser.email;

    // Verificar se é Adm Deus
    const { data: admin } = await supabase
      .from("admins")
      .select("nome, email, role, avatar_url, ativo")
      .eq("email", email)
      .eq("ativo", true)
      .maybeSingle();

    if (admin) {
      setPerfil({
        tipo: "admin",
        role: admin.role,
        nome: admin.nome,
        avatar_url: admin.avatar_url,
        // Deus = role "deus" no banco (migration admins_papeis). O e-mail
        // fica como reserva enquanto a migration não for rodada.
        isGod: admin.role === "deus" || admin.email === "joaovictorrc25@gmail.com",
      });
      return;
    }

    // Visitante
    const { data: visitante } = await supabase
      .from("visitantes")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (visitante) {
      setPerfil({
        tipo: "visitante",
        role: visitante.role,
        nome: visitante.nome,
        avatar_url: visitante.avatar_url,
        isGod: false,
      });
      return;
    }

    setPerfil(null);
  }

  useEffect(() => {
    async function initialize() {
      setLoading(true);

      const { data } = await supabase.auth.getSession();
      const currentSession = data.session;
      const currentUser = currentSession?.user ?? null;

      setSession(currentSession);
      setUser(currentUser);
      await loadPerfil(currentUser);

      setLoading(false);
    }

    initialize();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const currentUser = session?.user ?? null;
        setSession(session);
        setUser(currentUser);
        await loadPerfil(currentUser);
        setLoading(false);
      },
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      aviso("erro", "Não deu para sair agora. Tente de novo.");
      return;
    }
    // a página recarrega, então guardo um sinal para mostrar o aviso depois
    try { sessionStorage.setItem("acmrb-saiu", "1"); } catch {}
    window.location.href = "/";
  }

  // mostra "você saiu" depois do recarregamento do logout
  useEffect(() => {
    try {
      if (sessionStorage.getItem("acmrb-saiu")) {
        sessionStorage.removeItem("acmrb-saiu");
        // espera o Toaster montar
        setTimeout(() => aviso("sucesso", "Você saiu da sua conta."), 400);
      }
    } catch {}
  }, []);

  const isAdmin = perfil?.tipo === "admin";
  const isGod = perfil?.isGod === true;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        perfil,
        loading,
        logout,
        sairPainel: sairDoPainel,
        isAdmin,
        isGod,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth precisa estar dentro do AuthProvider");
  }
  return context;
}
