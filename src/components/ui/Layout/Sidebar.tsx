import { Box, Flex, Text } from "@chakra-ui/react";

import { Menucard } from "./Menucard_sidebar";
import dashboardIcon from "../../static/Dashboard.svg";
import productsIcon from "../../static/Products.svg";
import usersIcon from "../../static/Users.svg";
import adminsIcon from "../../static/Admins.svg";
import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

interface SidebarProps {
  forceShow?: boolean;
  onItemClick?: () => void;
}

export function Sidebar({ forceShow = false, onItemClick }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const items = useMemo(
    () => [
      { label: "Dashboard", icon: dashboardIcon, to: "/dashboard" },
      { label: "Products", icon: productsIcon, to: "/products" },
      { label: "Users", icon: usersIcon, to: "/users" },
      { label: "Admins", icon: adminsIcon, to: "/admins" },
      { label: "To-Do Lists", icon: usersIcon, to: "/todos" },
    ],
    []
  );

  const handleItemClick = (to: string) => {
    navigate(to);
    onItemClick?.();
  };

  return (
    <Box
      as="aside"
      w="240px"
      h={forceShow ? "100%" : "100dvh"}
      bg="#FFFFFF"
      borderRight={forceShow ? "none" : "1px solid #F0F0F0"}
      position={forceShow ? "relative" : "sticky"}
      top="0"
      flexShrink={0}
      zIndex={1}
      pt="16px"
      pl="12px"
      pr="12px"
      display={{ base: forceShow ? "block" : "none", md: "block" }}
    >
      <Flex direction="column" top="16px" left="12px" w="full" gap="24px">
        <Flex
          align="center"
          w="full"
          h="48px"
          px="12px"
          py="12px"
          borderRadius="8px"
          borderRightWidth="1px"
        >
          <Text
            fontFamily="Inter, sans-serif"
            fontWeight="500"
            fontSize="18px"
            lineHeight="150%"
            color="#0D0D0D"
          >
            Intern Docs
          </Text>
        </Flex>

        <Flex direction="column" gap="16px">
          {items.map((it) => (
            <Menucard
              key={it.to}
              icon={it.icon}
              label={it.label}
              isActive={location.pathname.startsWith(it.to)}
              onClick={() => handleItemClick(it.to)}
            />
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}
