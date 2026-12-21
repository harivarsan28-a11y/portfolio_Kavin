"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { FALLBACK_PORTFOLIO } from "@/data/fallback";
import { fetchPortfolioOverview } from "@/lib/api";
import type { PortfolioData } from "@/types/portfolio";

export type ThemeMode = "dark" | "light";

interface PortfolioContextValue {
  data: PortfolioData;
  apiConnected: boolean;
  loading: boolean;
  theme: ThemeMode;
  toggleTheme: () => void;
  refreshPortfolio: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioData>(FALLBACK_PORTFOLIO);
  const [apiConnected, setApiConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<ThemeMode>("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("kavin-theme") as ThemeMode | null;
    const initial: ThemeMode = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      window.localStorage.setItem("kavin-theme", next);
      return next;
    });
  }, []);

  const refreshPortfolio = useCallback(async () => {
    setLoading(true);
    try {
      const live = await fetchPortfolioOverview();
      setData({
        profile: live.profile || FALLBACK_PORTFOLIO.profile,
        projects:
          live.projects && live.projects.length > 0
            ? live.projects
            : FALLBACK_PORTFOLIO.projects,
        skills:
          live.skills && live.skills.length > 0
            ? live.skills
            : FALLBACK_PORTFOLIO.skills,
        experiences:
          live.experiences && live.experiences.length > 0
            ? live.experiences
            : FALLBACK_PORTFOLIO.experiences,
      });
      setApiConnected(true);
    } catch {
      setApiConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        apiConnected,
        loading,
        theme,
        toggleTheme,
        refreshPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }
  return ctx;
}
