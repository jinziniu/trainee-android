import { FiPlus } from "react-icons/fi";
import { Flex, Text, Button, HStack, Box, VStack, Image } from "@chakra-ui/react";

import Table from "../components/ui/Table/SharedTable";
import { NameWithEmail, Pill } from "../components/ui/Table/cells";
import { users } from "../components/ui/Table/data/users";
import { IconButton } from "@chakra-ui/react";
import { MoreHorizontal } from "lucide-react";
import TableShell from "../components/ui/Table/TableShell";

export function HeaderRow() {
  return (
    <Flex
      w="100%"
      mx="auto"
      minH="40px"
      align={{ base: "flex-start", md: "center" }}
      justify="space-between"
      px="24px"
      direction={{ base: "column", md: "row" }}
      gap={{ base: "16px", md: "0" }}
    >
      <Text
        fontSize="24px"
        fontWeight="500"
        lineHeight="150%"
        color="#0D0D0D"
        fontFamily="Inter, sans-serif"
      >
        Users
      </Text>

      <Button
        h="40px"
        px="16px"
        borderRadius="8px"
        bg="#C9F8C1"
        color="#0D0D0D"
        fontFamily="Inter, sans-serif"
        fontWeight="500"
        fontSize="14px"
        lineHeight="150%"
        _hover={{ bg: "#BFF2B7" }}
        w={{ base: "full", md: "auto" }}
      >
        <HStack gap="8px">
          <FiPlus size="20px" />
          <span>Add New User</span>
        </HStack>
      </Button>
    </Flex>
  );
}

// 移动端卡片列表组件
function MobileUserCardList() {
  return (
    <VStack w="full" gap="12px" align="stretch">
      {users.map((u) => {
        const statusTone =
          u.status === "In Negotiation"
            ? "purple"
            : u.status === "Closed - Won"
            ? "green"
            : "red";

        return (
          <Box
            key={u.id}
            w="full"
            minW={0}
            p="16px"
            borderRadius="12px"
            bg="#FFFFFF"
            border="1px solid #F0F0F0"
            _hover={{ boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
            cursor="pointer"
          >
            {/* 顶部：头像 + 姓名 + 邮箱 + More按钮 */}
            <Flex align="center" gap="12px" minW={0} mb="12px">
              <Image
                src={u.avatar}
                alt={u.name}
                w="48px"
                h="48px"
                borderRadius="full"
                objectFit="cover"
                flexShrink={0}
              />
              <Box minW={0} flex={1}>
                <Text
                  fontWeight={600}
                  color="#111827"
                  fontSize="16px"
                  truncate
                >
                  {u.name}
                </Text>
                <Text
                  fontSize="12px"
                  color="#6B7280"
                  truncate
                  mt="4px"
                >
                  {u.email}
                </Text>
              </Box>
              <IconButton
                aria-label="more"
                variant="ghost"
                p="6px"
                h="32px"
                w="32px"
                flexShrink={0}
                _hover={{ bg: "transparent" }}
              >
                <MoreHorizontal size={18} />
              </IconButton>
            </Flex>

            {/* 底部：Project Name + Revenue + Status */}
            <Flex
              direction="row"
              align="center"
              justify="space-between"
              gap="8px"
              minW={0}
              flexWrap="wrap"
            >
              <Box minW={0} flex={1}>
                <Text fontSize="12px" color="#64748B" mb="4px">
                  Project Name
                </Text>
                <Text fontWeight={600} fontSize="14px" truncate>
                  {u.projectName}
                </Text>
              </Box>
              <Box minW={0}>
                <Text fontSize="12px" color="#64748B" mb="4px">
                  Revenue
                </Text>
                <Text fontWeight={600} fontSize="14px">
                  € {u.revenue}
                </Text>
              </Box>
              <Box flexShrink={0} mt="20px">
                <Pill label={u.status} tone={statusTone} />
              </Box>
            </Flex>
          </Box>
        );
      })}
    </VStack>
  );
}

export default function UsersPage() {
  const columns = ["User", "Project Name", "Project Revenue", "Status", ""];

  // ✅ 构建行数据
  const rows = users.map((u) => [
    <NameWithEmail name={u.name} email={u.email} avatar={u.avatar} />,
    <Text fontWeight={600}>{u.projectName}</Text>,
    <Text fontWeight={600}>€ {u.revenue}</Text>,
    <Pill
      label={u.status}
      tone={
        u.status === "In Negotiation"
          ? "purple"
          : u.status === "Closed - Won"
          ? "green"
          : "red"
      }
    />,
    <IconButton
      aria-label="more"
      variant="ghost"
      p="6px"
      h="32px"
      _hover={{ bg: "transparent" }}
    >
      <MoreHorizontal size={18} />
    </IconButton>,
  ]);

  return (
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
        {/* 桌面端表格 */}
        <Box w="full" display={{ base: "none", md: "block" }} minW={0}>
          <Table title="" columns={columns} rows={rows} />
        </Box>

        {/* 移动端卡片列表 */}
        <Box w="full" display={{ base: "block", md: "none" }} minW={0}>
          <MobileUserCardList />
        </Box>
      </TableShell>
    </Flex>
  );
}
