import { createContext, useContext, useEffect, useState } from 'react';
import { session } from '../services/api.js';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => session.get()?.user ?? null);

  const signIn = (data) => {
    session.set(data);
    setUser(data.user);
  };
  const signOut = () => {
    session.clear();
    setUser(null);
  };

  useEffect(() => {
    window.addEventListener('session-expired', signOut);
    return () => window.removeEventListener('session-expired', signOut);
  }, []);

  return <AuthContext value={{ user, isAdmin: user?.role === 'admin', signIn, signOut }}>{children}</AuthContext>;
}
