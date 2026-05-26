import { ThemeProvider as NextThemes } from "next-themes";

export const ThemeProvider = ({ children }) => (
  <NextThemes attribute="class" defaultTheme="dark" enableSystem={false}>
    {children}
  </NextThemes>
);
