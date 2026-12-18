import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { isAxiosError } from "axios";

import {
  login as loginRequest,
  register as registerRequest,
  getCurrentUser,
  logout as logoutRequest,
} from "../../services/api/auth.api";

import type {
  AuthUser,
  LoginInput,
  RegisterInput,
} from "../../types/auth.types";

const AUTH_CHANNEL_NAME = "grab24-auth";

type AuthMessage = {
  type: "SESSION_CHANGED";
};

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  clearSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check the existing login session when the app starts.
  useEffect(() => {
    async function checkSession() {
      try {
        const response = await getCurrentUser();
        setUser(response.user);
      } catch {
        // No valid session exists.
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    checkSession();
  }, []);

  useEffect(() => {
    const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);

    channel.onmessage = async (event: MessageEvent<AuthMessage>) => {
      if (event.data?.type !== "SESSION_CHANGED") return;

      setIsLoading(true);

      try {
        const response = await getCurrentUser();
        setUser(response.user);
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    return () => {
      channel.close();
    };
  }, []);

  function notifyOtherTabs() {
    const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);

    channel.postMessage({
      type: "SESSION_CHANGED",
    });

    channel.close();
  }

  function clearSession(): void {
    setUser(null);
    notifyOtherTabs();
  }

  async function login(input: LoginInput): Promise<AuthUser> {
    await loginRequest(input);

    // Ask the backend to verify the newly created session.
    const response = await getCurrentUser();

    setUser(response.user);
    notifyOtherTabs();

    return response.user;
  }
  
  async function register(input: RegisterInput): Promise<AuthUser> {
    await registerRequest(input);

    // Registration creates a login session, so retrieve the authenticated user.
    const response = await getCurrentUser();

    setUser(response.user);
    notifyOtherTabs();

    return response.user;
  }

  async function logout(): Promise<void> {
    try {
      await logoutRequest();
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== 401) throw error;
    }
    clearSession();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: user !== null,
        login,
        register,
        logout,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for accessing authentication.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
