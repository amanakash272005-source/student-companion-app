import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "../types";

const AuthContext = createContext<{
  user: User | null;
  signIn: (user: User) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}>({
  user: null,
  signIn: async () => {},
  signOut: async () => {},
  updateUser: async () => {},
});

const USER_KEY = "user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const stored = await AsyncStorage.getItem(USER_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        const mockUser: User = {
          id: "1",
          name: "Aakash",
          email: "aakash@studentcompanion.app",
          avatar: "",
        };
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(mockUser));
        setUser(mockUser);
      }
    };
    loadUser();
  }, []);

  const signIn = async (nextUser: User) => {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const signOut = async () => {
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const updateUser = async (updates: Partial<User>) => {
    const nextUser = { ...user, ...updates } as User;
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signOut, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
