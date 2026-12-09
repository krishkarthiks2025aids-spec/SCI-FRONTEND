import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { socket } from '../services/socket';

const AuthContext = createContext(null);

export const homeFor = (user) =>
  user?.role === 'admin' ? '/admin' : user?.role === 'officer' ? '/officer' : '/dashboard';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService.me().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  // (Re)connect the live channel whenever the signed-in account changes
  useEffect(() => {
    socket.disconnect();
    if (user?._id) socket.connect();
    return () => socket.disconnect();
  }, [user?._id]);

  const login = async (form) => { const u = await authService.login(form); setUser(u); return u; };
  const register = async (form) => { const u = await authService.register(form); setUser(u); return u; };
  const logout = async () => { await authService.logout().catch(() => {}); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
