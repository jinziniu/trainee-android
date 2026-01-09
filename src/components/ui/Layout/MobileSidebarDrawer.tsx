import { IconButton, useDisclosure, Drawer } from "@chakra-ui/react";
import { FiMenu } from "react-icons/fi";
import { Sidebar } from "./Sidebar";

export function MobileSidebarDrawer() {
  const { open, onOpen, onClose } = useDisclosure();

  return (
    <>
      <IconButton
        aria-label="Open menu"
        onClick={onOpen}
        display={{ base: "flex", md: "none" }}
        position="fixed"
        top="16px"
        left="16px"
        zIndex={10}
        bg="#FFFFFF"
        border="1px solid #F0F0F0"
        borderRadius="8px"
        boxShadow="sm"
      >
        <FiMenu />
      </IconButton>

      <Drawer.Root open={open} placement="start" onOpenChange={onClose}>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content maxW="260px">
            <Drawer.Header>Menu</Drawer.Header>
            <Drawer.Body p={0}>
              <Sidebar forceShow onItemClick={onClose} />
            </Drawer.Body>
          </Drawer.Content>
        </Drawer.Positioner>
      </Drawer.Root>
    </>
  );
}
