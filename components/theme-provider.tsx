import { createContext, useContext } from "react";

type ThemeContextValue = {
  theme: "light" | "dark";
  setTheme(theme: "light" | "dark"): void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  children,
  value
}: {
  children: React.ReactNode;
  value: ThemeContextValue;
}) {
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
