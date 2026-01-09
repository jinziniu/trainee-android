
import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { getAuth, signOut } from "firebase/auth";
import { Capacitor } from "@capacitor/core";
import { FirebaseAuthentication } from "@capacitor-firebase/authentication";

// 根据平台自动选择 baseURL
function getBaseURL(): string {
  const platform = Capacitor.getPlatform();
  
  if (platform === "android") {
    // Android 模拟器使用 10.0.2.2 访问宿主机
    return "http://10.0.2.2:8000";
  }
  
  // Web 平台使用 localhost
  return "http://localhost:8000";
}

export const api = axios.create({
  baseURL: getBaseURL(),
});

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const platform = Capacitor.getPlatform();
    
    // 优先从 localStorage 读取 token
    const storedToken = localStorage.getItem("idToken");
    
    if (storedToken) {
      console.log("[axios] Using token from localStorage");
      const headers = new AxiosHeaders(config.headers);
      headers.set("Authorization", `Bearer ${storedToken}`);
      config.headers = headers;
      return config;
    }

    // 如果没有存储的 token，根据平台获取 token
    try {
      if (platform === "web") {
        // Web 平台：从 Firebase Auth 获取
        const auth = getAuth();
        const user = auth.currentUser;

        if (user) {
          const token = await user.getIdToken();
          
          // 存储到 localStorage 以便后续使用
          localStorage.setItem("idToken", token);

          const headers = new AxiosHeaders(config.headers);
          headers.set("Authorization", `Bearer ${token}`);
          config.headers = headers;
        }
      } else {
        // Android/iOS 平台：从 Capacitor Firebase Authentication 获取
        const currentUser = await FirebaseAuthentication.getCurrentUser();
        
        if (currentUser.user) {
          const tokenResult = await FirebaseAuthentication.getIdToken();
          const token = tokenResult.token || "";
          
          if (token) {
            // 存储到 localStorage 以便后续使用
            localStorage.setItem("idToken", token);

            const headers = new AxiosHeaders(config.headers);
            headers.set("Authorization", `Bearer ${token}`);
            config.headers = headers;
          }
        }
      }
    } catch (error) {
      console.error("[axios] Failed to get token:", error);
      // 继续发送请求，让后端返回 401
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;


    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const platform = Capacitor.getPlatform();

      try {
        if (platform === "web") {
          // Web 平台：从 Firebase Auth 刷新 token
          const auth = getAuth();
          const user = auth.currentUser;

          if (user) {
            const newToken = await user.getIdToken(true);
            
            // 存储到 localStorage
            localStorage.setItem("idToken", newToken);

            const newHeaders = new AxiosHeaders(originalRequest.headers);
            newHeaders.set("Authorization", `Bearer ${newToken}`);
            originalRequest.headers = newHeaders;

            return api(originalRequest);
          }
        } else {
          // Android/iOS 平台：从 Capacitor Firebase Authentication 获取新 token
          const currentUser = await FirebaseAuthentication.getCurrentUser();
          
          if (currentUser.user) {
            const tokenResult = await FirebaseAuthentication.getIdToken({ forceRefresh: true });
            const newToken = tokenResult.token || "";
            
            if (newToken) {
              // 存储到 localStorage
              localStorage.setItem("idToken", newToken);

              const newHeaders = new AxiosHeaders(originalRequest.headers);
              newHeaders.set("Authorization", `Bearer ${newToken}`);
              originalRequest.headers = newHeaders;

              return api(originalRequest);
            }
          }
        }
      } catch (err) {
        console.error("[axios] Token refresh failed:", err);
      }

      // Token 刷新失败，清除本地存储并跳转登录（仅 web 平台）
      if (platform === "web") {
        const auth = getAuth();
        await signOut(auth);
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      } else {
        // Android/iOS 平台：清除 token
        localStorage.removeItem("idToken");
        await FirebaseAuthentication.signOut();
      }
    }

    return Promise.reject(error);
  }
);
