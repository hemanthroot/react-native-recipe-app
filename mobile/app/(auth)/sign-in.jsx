import { useRouter, useLocalSearchParams, Redirect } from "expo-router";
import { useState, useEffect } from "react";
import {
  View,
  Text,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { supabase } from "../../lib/supabase";
import { premiumStyles, THEME } from "../../constants/PremiumStyles";

const SignInScreen = () => {
  const router = useRouter();
  const { email: initialEmail } = useLocalSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);

  if (session) {
    return <Redirect href={"/"} />;
  }

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        Alert.alert("Error", error.message);
      } else {
        router.replace("/onboarding-location");
      }
    } catch (err) {
      Alert.alert("Error", "An unexpected error occurred");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[THEME.colors.background, THEME.colors.primary]}
      style={premiumStyles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={premiumStyles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={premiumStyles.logoContainer}>
            <Image
              source={require("../../assets/images/logo.png")}
              style={premiumStyles.logo}
              resizeMode="contain"
            />
          </View>

          <Text style={premiumStyles.title}>CulinaShare</Text>
          <Text style={premiumStyles.subtitle}>Experience Culinary Excellence</Text>

          {/* FORM CONTAINER */}
          <View style={premiumStyles.glassCard}>
            <View style={premiumStyles.inputGroup}>
              <Text style={premiumStyles.label}>Email Address</Text>
              <TextInput
                style={premiumStyles.input}
                placeholder="chef@culinashare.com"
                placeholderTextColor={THEME.colors.textDim}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={premiumStyles.inputGroup}>
              <Text style={premiumStyles.label}>Password</Text>
              <View style={{ position: 'relative' }}>
                <TextInput
                  style={premiumStyles.input}
                  placeholder="••••••••"
                  placeholderTextColor={THEME.colors.textDim}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={{ position: 'absolute', right: 15, top: 15 }}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color={THEME.colors.textDim}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[premiumStyles.primaryButton, loading && { opacity: 0.7 }]}
              onPress={handleSignIn}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={premiumStyles.buttonText}>{loading ? "AUTHENTICATING..." : "SIGN IN"}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={premiumStyles.secondaryButton}
              onPress={() => router.push("/sign-up")}
            >
              <Text style={premiumStyles.secondaryButtonText}>
                New to CulinaShare? <Text style={premiumStyles.linkText}>Create Account</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};
export default SignInScreen;
