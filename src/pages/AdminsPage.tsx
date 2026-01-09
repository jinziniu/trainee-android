import {
  Flex,
  Text,
  Button,
  HStack,
  Box,
  Spinner,
  Center,
  IconButton,
} from "@chakra-ui/react";
import type { ReactNode } from "react";
import { useState, useEffect } from "react";
import { api } from "../apis/cilent";
import { FiPlus } from "react-icons/fi";
import Table from "../components/ui/Table/SharedTable";
import { NameWithEmail, Pill } from "../components/ui/Table/cells";
import { admins } from "../components/ui/Table/data/admin";
import { MoreHorizontal } from "lucide-react";
import TableShell from "../components/ui/Table/TableShell";
import { useAuth } from "../pages/AuthContext";
import { Navigate } from "react-router-dom";

export function HeaderRow({ onAdd }: { onAdd?: () => void }) {
  return (
    <Flex
      w="100%"
      mx="auto"
      h="40px"
      align="center"
      justify="space-between"
      px="24px"
    >
      <Text
        fontSize="24px"
        fontWeight="500"
        lineHeight="150%"
        color="#0D0D0D"
        fontFamily="Inter, sans-serif"
      >
        Admins
      </Text>

      <Button
        w="149px"
        h="40px"
        px="12px"
        py="8px"
        gap="8px"
        borderRadius="8px"
        bg="#C9F8C1"
        color="#0D0D0D"
        fontFamily="Inter, sans-serif"
        fontWeight="500"
        fontSize="14px"
        lineHeight="150%"
        _hover={{ bg: "#BFF2B7" }}
        onClick={onAdd}
      >
        <HStack gap="8px">
          <FiPlus size={20} />
          <span>Add New Admin</span>
        </HStack>
      </Button>
    </Flex>
  );
}

type BackendRole = "admin" | "user" | null;

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  const [backendRole, setBackendRole] = useState<BackendRole>(null);
  const [backendLoading, setBackendLoading] = useState(true);

  // 1. 先等 Firebase 把前端登录状态搞清楚
  if (isLoading) {
    return (
      <Center w="100%" h="100%">
        <Spinner />
      </Center>
    );
  }

  // 2. 没登录 → 去登录页
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // 3. 调后端 /auth/me，拿 role
  useEffect(() => {
    let cancelled = false;

    async function fetchBackendRole() {
      try {
        if (!user) {
          // If user is unexpectedly null, stop and mark backend as not loading
          if (!cancelled) {
            setBackendRole(null);
            setBackendLoading(false);
          }
          return;
        }

        // 使用 api 实例，interceptor 会自动处理 token
        const res = await api.get("/auth_me/");

        if (!cancelled) {
          console.log("[AdminsPage] Full response:", res.data);
          console.log("[AdminsPage] Response structure:", {
            authenticated: res.data?.authenticated,
            user: res.data?.user,
            role: res.data?.user?.role,
            roleType: typeof res.data?.user?.role,
          });
          
          const role = res.data?.user?.role as BackendRole;
          console.log("[AdminsPage] Extracted role:", role, "Type:", typeof role);
          
          if (role === "admin") {
            console.log("[AdminsPage] ✅ Admin role confirmed, allowing access");
            setBackendRole("admin");
          } else {
            console.log("[AdminsPage] ❌ Not admin role:", role, "Redirecting to dashboard");
            setBackendRole(role ?? "user");
          }
          setBackendLoading(false);
        }
      } catch (err: any) {
        console.error("[AdminsPage] auth_me error:", err);
        console.error("[AdminsPage] Error details:", {
          message: err?.message,
          status: err?.response?.status,
          data: err?.response?.data,
        });
        if (!cancelled) {
          setBackendRole(null);
          setBackendLoading(false);
        }
      }
    }

    fetchBackendRole();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // 4. 后端还在验证 → loading
  if (backendLoading) {
    return (
      <Center w="100%" h="100%">
        <Spinner />
      </Center>
    );
  }

  // 5. 后端验证通过但 role 不是 admin → 回 dashboard
  console.log("[AdminsPage] Final check - backendRole:", backendRole, "Type:", typeof backendRole, "Is admin?", backendRole === "admin");
  if (backendRole !== "admin") {
    console.log("[AdminsPage] ❌ Access denied, redirecting to dashboard");
    return <Navigate to="/dashboard" replace />;
  }
  
  console.log("[AdminsPage] ✅ Access granted, rendering admin page");

  // 6. 前后端都认为是 admin → 放行
  return <>{children}</>;
}

export default function AdminsPage() {
  const columns = [
    "Admin",
    "Total Earnings",
    "Total Projects",
    "Status",
    "Type",
    "",
  ];

  const rows = admins.map((a) => [
    <NameWithEmail name={a.name} email={a.email} avatar={a.avatar} />,
    <Text fontWeight={600}>€{a.totalEarnings}</Text>,
    <Text>{a.totalProjects}</Text>,
    <Pill label={a.status} tone={a.status === "Active" ? "green" : "red"} />,
    <Pill
      label={a.workType}
      tone={a.workType === "Remote" ? "purple" : "green"}
    />,
    <IconButton aria-label="more" variant="ghost" p="6px" minW="32px" h="32px">
      <MoreHorizontal size={18} />
    </IconButton>,
  ]);

  return (
    <RequireAdmin>
      <Flex
        direction="column"
        w="full"
        align="center"
        bg="#F7F8FA"
        gap="24px"
        py="24px"
      >
        <HeaderRow />
        <TableShell>
          <Box w="full">
            <Table title="" columns={columns} rows={rows} />
          </Box>
        </TableShell>
      </Flex>
    </RequireAdmin>
  );
}
