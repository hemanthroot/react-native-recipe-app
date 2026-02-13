import { Slot } from "expo-router";
import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import SafeScreen from "@/components/SafeScreen";
import { createContext, useContext, useState } from "react";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

// Demo mode context for when Clerk is not configured
const DemoAuthContext = createContext();

export const useDemoAuth = () => {
  const context = useContext(DemoAuthContext);
  if (!context) {
    throw new Error("useDemoAuth must be used within DemoAuthProvider");
  }
  return context;
};

function DemoAuthProvider({ children }) {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [user, setUser] = useState(null);

  const signIn = () => {
    setIsSignedIn(true);
    setUser({ id: "demo-user-123", emailAddresses: [{ emailAddress: "demo@example.com" }] });
  };

  const signOut = () => {
    setIsSignedIn(false);
    setUser(null);
  };

  return (
    <DemoAuthContext.Provider value={{ isSignedIn, user, signIn, signOut }}>
      {children}
    </DemoAuthContext.Provider>
  );
}

export default function RootLayout() {
  // If no Clerk key is provided, use demo mode
  if (!publishableKey) {
    return (
      <DemoAuthProvider>
        <SafeScreen>
          <Slot />
        </SafeScreen>
      </DemoAuthProvider>
    );
  }

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <SafeScreen>
        <Slot />
      </SafeScreen>
    </ClerkProvider>
  );
}
