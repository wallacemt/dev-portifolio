"use client";
import { OwnerResponse } from "@/types/owner";
import { cookieUtils } from "@/lib/cookies";
import { createContext, useCallback, useContext, useState, useEffect, useMemo, useRef } from "react";
import { getOwnerProfile } from "@/services/ownerApi";
import { errorMessage } from "@/services/ownerRequest";
import { useRouter } from "next/navigation";

interface OwnerContext {
  owner: OwnerResponse | null;
  updatedAt: number | null;
  setOwner: (owner: OwnerResponse) => void;
  login: (token: string) => void;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
  handleOwner: (background?: boolean) => Promise<void>;
  isVerifySecret: boolean;
  handleVerifySecret: () => void;
}

const OwnerContext = createContext<OwnerContext>({
  owner: null,
  updatedAt: null,
  setOwner: () => {},
  login: () => {},
  logout: () => {},
  isLoading: true,
  error: null,
  isVerifySecret: true,
  handleOwner: async () => {},
  handleVerifySecret: () => {},
});

export const OwnerProvider = ({ children }: { children: React.ReactNode }) => {
  const [owner, setOwner] = useState<OwnerResponse | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [isVerifySecret, setIsVerifySecret] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);
  const router = useRouter();

  const logout = useCallback(() => {
    cookieUtils.removeAuthToken();
    request.current++;
    setOwner(null);
    setUpdatedAt(null);
    setIsLoading(false);
    setError(null);
    router.push("/owner/auth");
    setIsVerifySecret(false);
  }, [router]);

  const handleOwner = useCallback(async (background = false) => {
    const current = ++request.current;
    if (!background) setIsLoading(true);
    setError(null);
    try {
      const owner = await getOwnerProfile();
      if (current === request.current) {
        setOwner(owner);
        setUpdatedAt(Date.now());
      }
    } catch (reason) {
      if (current === request.current) {
        setError(errorMessage(reason, "Não foi possível carregar seu perfil."));
        if (background) throw reason;
      }
    } finally {
      if (current === request.current) setIsLoading(false);
    }
  }, []);

  // A API só devolve o token no login; o perfil vem por handleOwner, sem segurar a navegação.
  const login = useCallback((token: string) => {
    try {
      localStorage.setItem("umami.disabled", "1");
    } catch {
      // localStorage can be unavailable in private browsing or restricted contexts.
    }
    cookieUtils.setAuthToken(token);
    setOwner(null);
    setUpdatedAt(null);
    void handleOwner();
  }, [handleOwner]);

  useEffect(() => {
    if (cookieUtils.getAuthToken()) void handleOwner();
    else setIsLoading(false);
    return () => { request.current++; };
  }, [handleOwner]);

  const handleVerifySecret = useCallback(() => setIsVerifySecret((prev) => !prev), []);

  const value = useMemo(
    () => ({
      owner,
      updatedAt,
      setOwner,
      login,
      logout,
      isLoading,
      error,
      isVerifySecret,
      handleOwner,
      handleVerifySecret,
    }),
    [owner, updatedAt, login, logout, isLoading, error, isVerifySecret, handleOwner, handleVerifySecret]
  );

  return <OwnerContext.Provider value={value}>{children}</OwnerContext.Provider>;
};

export const useOwner = () => useContext(OwnerContext);
