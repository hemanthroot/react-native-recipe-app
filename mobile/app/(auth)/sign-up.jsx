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
import { useRouter } from "expo-router";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { supabase } from "../../lib/supabase";
import { premiumStyles, THEME } from "../../constants/PremiumStyles";

const SignUpScreen = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!email || !password || !confirmPassword) {
      return Alert.alert("Error", "Please fill in all fields");
    }
    if (password !== confirmPassword) {
      return Alert.alert("Error", "Passwords do not match");
    }
    if (password.length < 6) {
      return Alert.alert("Error", "Password must be at least 6 characters");
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        Alert.alert("Error", error.message);
      } else {
        Alert.alert(
          "Success",
          "Account created! Please check your email for a confirmation link.",
          [{
            text: "OK", onPress: () => router.replace({
              pathname: "/sign-in",
              params: { email }
            })
          }]
        );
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

          <Text style={premiumStyles.title}>Join CulinaShare</Text>
          <Text style={premiumStyles.subtitle}>Start Your Culinary Journey</Text>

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
              <TextInput
                style={premiumStyles.input}
                placeholder="••••••••"
                placeholderTextColor={THEME.colors.textDim}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
            </View>

            <View style={premiumStyles.inputGroup}>
              <Text style={premiumStyles.label}>Confirm Password</Text>
              <TextInput
                style={premiumStyles.input}
                placeholder="••••••••"
                placeholderTextColor={THEME.colors.textDim}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
            </View>

            <TouchableOpacity
              style={[premiumStyles.primaryButton, loading && { opacity: 0.7 }]}
              onPress={handleSignUp}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={premiumStyles.buttonText}>{loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={premiumStyles.secondaryButton}
              onPress={() => router.back()}
            >
              <Text style={premiumStyles.secondaryButtonText}>
                Already a member? <Text style={premiumStyles.linkText}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};
export default SignUpScreen;
