import { AuthProvider, useAuth } from "./pages/AuthContext";
import ThemeProvider from "./providers/ThemeProvider";
import AppRouter from "./Router";
import { useDeviceShake } from "./hooks/useDeviceShake";
import { Toast } from "@capacitor/toast";

function AppContent() {
  const { isAuthenticated } = useAuth();

  useDeviceShake(isAuthenticated, async () => {
    console.log("SHAKE RECEIVED ✅ isAuthenticated=", isAuthenticated);
    await Toast.show({ text: "SHAKE ✅", duration: "short" });
    // alert("Shake detected. Do you want to log out?");
  });

  return <AppRouter />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
