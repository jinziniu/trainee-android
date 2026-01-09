import { Capacitor } from "@capacitor/core";
import { FirebaseAuthentication } from "@capacitor-firebase/authentication";
import { auth } from "../firebase/firebase";
import {
  signInWithEmailAndPassword as firebaseSignIn,
  createUserWithEmailAndPassword as firebaseCreateUser,
  signOut as firebaseSignOut,
  updateProfile as firebaseUpdateProfile,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";

// 存储 token 到 localStorage
function storeIdToken(token: string): void {
  try {
    localStorage.setItem("idToken", token);
    console.log("[authService] Token stored to localStorage");
  } catch (error) {
    console.error("[authService] Failed to store token:", error);
  }
}

export type AuthResult = {
  user: FirebaseUser;
  token: string;
};

/**
 * 统一的登录方法
 * - Web 平台：使用 Firebase JS SDK
 * - Native 平台（Android/iOS）：使用 Capacitor Firebase Authentication
 */
export async function login(
  email: string,
  password: string
): Promise<AuthResult> {
  const platform = Capacitor.getPlatform();
  console.log("[authService] Login started, platform:", platform);
  console.log("[authService] Email:", email);

  try {
    if (platform === "web") {
      // Web 平台：使用 Firebase JS SDK
      console.log("[authService] Using Firebase JS SDK for web platform");
      const userCredential = await firebaseSignIn(auth, email, password);
      console.log("[authService] Firebase signIn successful, getting ID token...");
      const token = await userCredential.user.getIdToken();
      console.log("[authService] ID token obtained, length:", token.length);
      
      // 存储 token 到 localStorage
      storeIdToken(token);
      
      console.log("[authService] Login successful on web platform");
      return {
        user: userCredential.user,
        token,
      };
    } else {
      // Native 平台（android/ios）：使用 Capacitor Firebase Authentication
      console.log("[authService] Using Capacitor Firebase Authentication for native platform");
      const result = await FirebaseAuthentication.signInWithEmailAndPassword({
        email,
        password,
      });
      console.log("[authService] Capacitor signIn successful, user ID:", result.user?.uid);

      // 获取 ID Token
      console.log("[authService] Getting ID token from Capacitor...");
      const tokenResult = await FirebaseAuthentication.getIdToken();
      const token = tokenResult.token || "";
      console.log("[authService] ID token obtained, length:", token.length);

      // 存储 token 到 localStorage
      storeIdToken(token);

      // 将 Capacitor 的 User 转换为 Firebase User 格式
      // 注意：Capacitor 返回的 user 对象结构不同，我们需要创建一个兼容的对象
      // 或者直接使用 Capacitor 的 user 对象，但为了保持类型一致性，我们创建一个适配器
      const firebaseUser = {
        uid: result.user!.uid,
        email: result.user!.email || null,
        emailVerified: result.user!.emailVerified || false,
        displayName: result.user!.displayName || null,
        photoURL: result.user!.photoUrl || null,
        phoneNumber: result.user!.phoneNumber || null,
        // 其他 Firebase User 属性可以根据需要添加
      } as FirebaseUser;

      console.log("[authService] Login successful on native platform");
      return {
        user: firebaseUser,
        token,
      };
    }
  } catch (error) {
    console.error("[authService] Login failed with error:", error);
    console.error("[authService] Error details:", {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined,
    });
    throw error;
  }
}

/**
 * 统一的注册方法
 */
export async function register(
  email: string,
  password: string,
  displayName?: string
): Promise<AuthResult> {
  const platform = Capacitor.getPlatform();

  if (platform === "web") {
    // Web 平台：使用 Firebase JS SDK
    const userCredential = await firebaseCreateUser(auth, email, password);
    if (displayName) {
      await firebaseUpdateProfile(userCredential.user, { displayName });
    }
    const token = await userCredential.user.getIdToken();
    
    // 存储 token 到 localStorage
    storeIdToken(token);
    
    return {
      user: userCredential.user,
      token,
    };
  } else {
    // Native 平台：使用 Capacitor Firebase Authentication
    const result = await FirebaseAuthentication.createUserWithEmailAndPassword({
      email,
      password,
    });

    // 如果提供了 displayName，更新用户资料
    if (displayName) {
      await FirebaseAuthentication.updateProfile({
        displayName,
      });
    }

    // 获取 ID Token
    const tokenResult = await FirebaseAuthentication.getIdToken();
    const token = tokenResult.token || "";
    
    // 存储 token 到 localStorage
    storeIdToken(token);

    const firebaseUser = {
      uid: result.user!.uid,
      email: result.user!.email || null,
      emailVerified: result.user!.emailVerified || false,
      displayName: result.user!.displayName || displayName || null,
      photoURL: result.user!.photoUrl || null,
      phoneNumber: result.user!.phoneNumber || null,
    } as FirebaseUser;

    return {
      user: firebaseUser,
      token,
    };
  }
}

/**
 * 统一的登出方法
 */
export async function logout(): Promise<void> {
  const platform = Capacitor.getPlatform();

  if (platform === "web") {
    // Web 平台：使用 Firebase JS SDK
    await firebaseSignOut(auth);
  } else {
    // Native 平台：使用 Capacitor Firebase Authentication
    await FirebaseAuthentication.signOut();
  }
}

/**
 * 获取当前用户
 * Web 平台：从 Firebase Auth 获取
 * Native 平台：从 Capacitor Firebase Authentication 获取
 */
export async function getCurrentUser(): Promise<FirebaseUser | null> {
  const platform = Capacitor.getPlatform();

  if (platform === "web") {
    return auth.currentUser;
  } else {
    const result = await FirebaseAuthentication.getCurrentUser();
    if (!result.user) {
      return null;
    }

    // 转换为 Firebase User 格式
    return {
      uid: result.user.uid,
      email: result.user.email || null,
      emailVerified: result.user.emailVerified || false,
      displayName: result.user.displayName || null,
      photoURL: result.user.photoUrl || null,
      phoneNumber: result.user.phoneNumber || null,
    } as FirebaseUser;
  }
}

/**
 * 监听认证状态变化
 * Web 平台：使用 Firebase JS SDK 的 onAuthStateChanged
 * Native 平台：使用 Capacitor Firebase Authentication 的 authStateChange 监听器
 */
export function onAuthStateChanged(
  callback: (user: FirebaseUser | null) => void
): () => void {
  const platform = Capacitor.getPlatform();

  if (platform === "web") {
    // Web 平台：使用 Firebase JS SDK 的 onAuthStateChanged
    return firebaseOnAuthStateChanged(auth, callback);
  } else {
    // Native 平台：使用 Capacitor Firebase Authentication 的 authStateChange 监听器
    let listenerHandle: any = null;
    let isCleanedUp = false;

    // 设置监听器
    FirebaseAuthentication.addListener("authStateChange", (change) => {
      if (isCleanedUp) return;
      
      if (change.user) {
        // 将 Capacitor 的 User 转换为 Firebase User 格式
        const firebaseUser = {
          uid: change.user.uid,
          email: change.user.email || null,
          emailVerified: change.user.emailVerified || false,
          displayName: change.user.displayName || null,
          photoURL: change.user.photoUrl || null,
          phoneNumber: change.user.phoneNumber || null,
        } as FirebaseUser;
        callback(firebaseUser);
      } else {
        callback(null);
      }
    }).then((handle) => {
      if (!isCleanedUp) {
        listenerHandle = handle;
      } else {
        // 如果已经清理，立即移除监听器
        handle.remove();
      }
    });

    // 立即检查一次当前用户
    getCurrentUser().then(callback).catch(() => callback(null));

    // 返回清理函数
    return () => {
      isCleanedUp = true;
      if (listenerHandle) {
        listenerHandle.remove().catch(() => {
          // 忽略清理错误
        });
      }
    };
  }
}

