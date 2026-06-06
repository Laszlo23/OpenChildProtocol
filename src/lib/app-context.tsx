import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { backend } from "@/lib/api/backend";
import { localLogin, type LocalUser } from "@/lib/local-auth";
import { seedDemoEnvironment } from "@/lib/demo-seed";

interface User {
  id: string;
  email: string;
  displayName: string;
  role: string;
  localOnly?: boolean;
}

interface AppContextValue {
  user: User | null;
  login: (email: string, displayName?: string) => Promise<{ localOnly: boolean }>;
  loginDemo: () => void;
  logout: () => void;
  activeCaseId: string | null;
  setActiveCaseId: (id: string | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = "ks_user";
const ACTIVE_CASE_KEY = "ks_active_case";

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [activeCaseId, setActiveCaseIdState] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setUser(JSON.parse(stored));
    const caseId = localStorage.getItem(ACTIVE_CASE_KEY);
    if (caseId) setActiveCaseIdState(caseId);
  }, []);

  function setActiveCaseId(id: string | null) {
    setActiveCaseIdState(id);
    if (id) localStorage.setItem(ACTIVE_CASE_KEY, id);
    else localStorage.removeItem(ACTIVE_CASE_KEY);
  }

  async function login(email: string, displayName = ""): Promise<{ localOnly: boolean }> {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = displayName.trim() || trimmedEmail.split("@")[0] || "Elternteil";

    try {
      const result = await backend.auth.login(trimmedEmail);
      const u: User = result.found
        ? { id: result.id, email: result.email, displayName: result.displayName || trimmedName, role: result.role }
        : await backend.auth.register({ email: trimmedEmail, displayName: trimmedName, role: "parent" });
      if (!result.found && u) {
        /* registered fresh */
      }
      setUser(u);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      return { localOnly: false };
    } catch {
      const local = localLogin(trimmedEmail, trimmedName) as LocalUser;
      const u: User = { ...local };
      setUser(u);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      return { localOnly: true };
    }
  }

  function loginDemo() {
    const { user: demoUser, caseId } = seedDemoEnvironment();
    const u: User = { ...demoUser };
    setUser(u);
    setActiveCaseId(caseId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  }

  function logout() {
    setUser(null);
    setActiveCaseId(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AppContext.Provider value={{ user, login, loginDemo, logout, activeCaseId, setActiveCaseId }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export function isLocalUser(user: User | null): boolean {
  return user?.localOnly === true;
}
