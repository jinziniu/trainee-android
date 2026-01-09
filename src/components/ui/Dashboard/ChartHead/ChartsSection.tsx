
import { SimpleGrid, Flex } from "@chakra-ui/react";
import { UserOverviewCard } from "../Chartcard/UserOverviewCard";
import { RevenueOverviewCard } from "../Chartcard/RevenueOverviewCard";



export function ChartsSection() {
  return (
    <SimpleGrid
      columns={{ base: 1, md: 2 }}
      gap={{ base: "16px", md: "24px" }}
      w="full"
      minW={0}
      overflowX="hidden"
    >
      <Flex minW={0}>
        <UserOverviewCard />
      </Flex>

      <Flex minW={0}>
        <RevenueOverviewCard />
      </Flex>
    </SimpleGrid>
  );
}
