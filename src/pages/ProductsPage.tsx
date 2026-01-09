import { Flex, Text } from "@chakra-ui/react";
import {
  ViewToggle,
  type ViewMode,
} from "../components/ui/Products/ViewToggle";
import { useState } from "react";
import { ProductGrid } from "../components/ui/Products/ProductGrid";
import { ProductList } from "../components/ui/Products/ProductList";

export function HeaderRow({
  mode,
  onChange,
}: {
  mode: ViewMode;
  onChange: (m: ViewMode) => void;
}) {
  return (
    <Flex 
      w="full" 
      h={{ base: "auto", md: "40px" }} 
      align="center" 
      justify="space-between"
      direction={{ base: "column", md: "row" }}
      gap={{ base: "12px", md: "0" }}
    >
      <Text
        fontSize={{ base: "18px", md: "22px", lg: "24px" }}
        fontWeight="500"
        lineHeight="150%"
        color="#0D0D0D"
        fontFamily="Inter, sans-serif"
      >
        Products
      </Text>

      <ViewToggle mode={mode} onChange={onChange} />
    </Flex>
  );
}

export default function ProductsPage() {
  const [mode, setMode] = useState<ViewMode>("grid");

  return (
    <Flex 
      direction="column" 
      align="center" 
      bg="#F7F8FA" 
      gap={{ base: "16px", md: "24px" }} 
      py={{ base: "16px", md: "24px" }}
    >
      <HeaderRow mode={mode} onChange={setMode} />

      {mode === "grid" ? <ProductGrid /> : <ProductList />}
    </Flex>
  );
}
