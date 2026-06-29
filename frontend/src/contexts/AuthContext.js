import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ra_user") || "null"); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  const persist = (token, userObj) => {
    if (token) localStorage.setItem("ra_token", token);
    if (userObj) localStorage.setItem("ra_user", JSON.stringify(userObj));
    setUser(userObj);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    persist(data.access_token, data.user);
    return data.user;
  };

  const register = async (email, full_name, password) => {
    const { data } = await api.post("/auth/register", { email, full_name, password });
    persist(data.access_token, data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("ra_token");
    localStorage.removeItem("ra_user");
    setUser(null);
  };

  const refresh = useCallback(async () => {
    const token = localStorage.getItem("ra_token");
    if (!token) { setLoading(false); return; }
    try {
      const { data } = await api.get("/auth/me");
      persist(null, data);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser: (u) => persist(null, u) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
