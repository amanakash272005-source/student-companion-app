import React, { createContext, useContext, useEffect, useState } from "react";
import { Appearance } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeType } from "../types";

const ThemeContext = createContext<{
  theme: ThemeType;
  currentTheme: "light" | "dark";
  setTheme: (theme: ThemeType) => void;
}>({
  theme: "system",
  currentTheme: "light",
  setTheme: () => {},
});

const THEME_KEY = "theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeType>("system");
  const [currentTheme, setCurrentTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme = await AsyncStorage.getItem(THEME_KEY);
      if (
        savedTheme === "light" ||
        savedTheme === "dark" ||
        savedTheme === "system"
      ) {
        setThemeState(savedTheme);
      }
    };
    loadTheme();
  }, []);

  useEffect(() => {
    const colorScheme = Appearance.getColorScheme();
    if (theme === "light") {
      setCurrentTheme("light");
    } else if (theme === "dark") {
      setCurrentTheme("dark");
    } else {
      setCurrentTheme(colorScheme === "dark" ? "dark" : "light");
    }
  }, [theme]);

  const setTheme = async (nextTheme: ThemeType) => {
    setThemeState(nextTheme);
    await AsyncStorage.setItem(THEME_KEY, nextTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, currentTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
