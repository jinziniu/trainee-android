import { VStack, Box, Flex, Image, Text, IconButton } from "@chakra-ui/react";
import { products } from "./data/Product";
import ProductListRowShell from "./ProductListRowShell";
import { MoreHorizontal } from "lucide-react";

// 移动端卡片列表组件
function MobileProductCardList() {
  return (
    <VStack w="full" gap="12px" align="stretch">
      {products.map((p) => {
        // Status Pill 渲染逻辑
        const badge =
          p.status !== "ok" &&
          (p.status === "removed" ? (
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              borderRadius="8px"
              fontSize="14px"
              fontWeight={500}
              w="95px"
              h="34px"
              px="12px"
              py="6px"
              bg="#FFE5E8"
              color="#C12E2E"
              flexShrink={0}
            >
              Removed
            </Box>
          ) : (
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              borderRadius="8px"
              fontSize="14px"
              fontWeight={500}
              w="131px"
              h="34px"
              px="16px"
              py="6px"
              bg="#FFEFE7"
              color="#B76B00"
              flexShrink={0}
            >
              Reminder Sent
            </Box>
          ));

        return (
          <Box
            key={p.id}
            w="full"
            minW={0}
            p="16px"
            borderRadius="12px"
            bg="#FFFFFF"
            border="1px solid #F0F0F0"
            _hover={{ boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
            cursor="pointer"
          >
            {/* 顶部：图片 + 标题 + url + More按钮 */}
            <Flex align="center" gap="12px" minW={0} mb="12px">
              <Box
                w="68px"
                h="68px"
                borderRadius="8px"
                overflow="hidden"
                bg="#F4F6F7"
                flexShrink={0}
              >
                <Image
                  src={p.image}
                  alt={p.title}
                  w="full"
                  h="full"
                  objectFit="cover"
                />
              </Box>
              <Box minW={0} flex={1}>
                <Text
                  fontFamily="Inter, sans-serif"
                  fontWeight={500}
                  fontSize="16px"
                  lineHeight="160%"
                  color="#161819"
                  truncate
                >
                  {p.title}
                </Text>
                <Text
                  fontFamily="Inter, sans-serif"
                  fontWeight={400}
                  fontSize="12px"
                  lineHeight="160%"
                  color="#7A7A7A"
                  truncate
                  mt="4px"
                >
                  {p.url}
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

            {/* 底部：Status Pill + 两个按钮 */}
            <Flex
              direction={{ base: "column", sm: "row" }}
              align={{ base: "stretch", sm: "center" }}
              justify={badge ? "space-between" : "flex-end"}
              gap="12px"
              minW={0}
            >
              {badge}
              <Flex
                align="center"
                gap="12px"
                minW={0}
                w={{ base: "full", sm: badge ? "auto" : "full" }}
                flexWrap="wrap"
              >
                <Box
                  as="button"
                  w={{ base: "calc(50% - 6px)", sm: "auto" }}
                  minW={{ base: "auto", sm: "101px" }}
                  h="54px"
                  borderRadius="8px"
                  bg="#161819"
                  color="#FFFFFF"
                  fontFamily="Inter, sans-serif"
                  fontWeight={500}
                  fontSize="14px"
                  px={{ base: "16px", sm: "24px" }}
                  backdropFilter="blur(8px)"
                  _hover={{ bg: "#262626" }}
                  flexShrink={0}
                >
                  Source
                </Box>
                <Box
                  as="button"
                  w={{ base: "calc(50% - 6px)", sm: "auto" }}
                  minW={{ base: "auto", sm: "160px" }}
                  h="54px"
                  borderRadius="8px"
                  bg="#C9F8C1"
                  color="#0D0D0D"
                  fontFamily="Inter, sans-serif"
                  fontWeight={500}
                  fontSize="14px"
                  px="24px"
                  py="16px"
                  _hover={{ bg: "#BFF2B7" }}
                  flexShrink={0}
                >
                  View Details
                </Box>
              </Flex>
            </Flex>
          </Box>
        );
      })}
    </VStack>
  );
}

export function ProductList() {
  return (
    <>
      {/* 桌面端列表视图 */}
      <Box w="full" display={{ base: "none", md: "block" }} minW={0}>
        <VStack gap="12px" w="full">
          {products.map((p) => (
            <ProductListRowShell key={p.id} product={p} />
          ))}
        </VStack>
      </Box>

      {/* 移动端卡片列表 */}
      <Box w="full" display={{ base: "block", md: "none" }} minW={0}>
        <MobileProductCardList />
      </Box>
    </>
  );
}
