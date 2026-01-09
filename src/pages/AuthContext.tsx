// src/pages/AuthContext.tsx
import {
  createContext,
  useState,
  useEffect,
  type ReactNode,
  useContext,
} from "react";
import {
  type User as FirebaseUser,
} from "firebase/auth";
import {
  logout as authServiceLogout,
  register as authServiceRegister,
  login as authServiceLogin,
  onAuthStateChanged as authServiceOnAuthStateChanged,
} from "../services/authService";

// User 就是 Firebase 的 User
type User = FirebaseUser | null;

type AuthContextType = {
  user: User;
  isAuthenticated: boolean;
  isLoading: boolean; // ✅ 不要再用 ?，必须有
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    phone?: string,
    dob?: string
  ) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(true); // ✅ 默认在"检测中"

  // 监听认证状态变化（支持刷新后保持登录）
  useEffect(() => {
    const unsub = authServiceOnAuthStateChanged(
      (fbUser) => {
        setUser(fbUser);
        setIsLoading(false); // ✅ 第一次拿到结果，结束 loading
      }
    );
    return unsub;
  }, []);

  // 统一的登录方法：使用 authService（自动处理平台差异）
  const login = async (email: string, password: string) => {
    console.log("[AuthContext] Login called with email:", email);
    try {
      const result = await authServiceLogin(email, password);
      console.log("[AuthContext] Login successful, user:", result.user.uid);
      // token 已由 authService 存储到 localStorage
      // user 会由 onAuthStateChanged 自动更新
    } catch (error) {
      console.error("[AuthContext] Login failed:", error);
      throw error;
    }
  };

  // 统一的注册方法：使用 authService（自动处理平台差异）
  const register = async (
    name: string,
    email: string,
    password: string,
    _phone?: string,
    _dob?: string
  ) => {
    await authServiceRegister(email, password, name);
    // user 会由 onAuthStateChanged 自动更新
  };

  // 统一的登出方法：使用 authService（自动处理平台差异）
  const logout = async () => {
    await authServiceLogout();
    // user 会由 onAuthStateChanged 自动更新
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{ user, login, logout, register, isAuthenticated, isLoading }} // ✅ 把 isLoading 丢进去
    >
      {children}
    </AuthContext.Provider>
  );
}

// 保持你的 useAuth API 不变
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
