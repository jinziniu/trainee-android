import { ChakraProvider, defaultSystem, } from "@chakra-ui/react";
import {
  ColorModeProvider,
} from "../components/ui/color-mode";

export default function ThemeProvider({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <ChakraProvider value={defaultSystem}>
      <ColorModeProvider>
        {children ?? null}
      </ColorModeProvider>
    </ChakraProvider>
  );
}
