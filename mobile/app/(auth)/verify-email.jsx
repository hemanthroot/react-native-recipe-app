import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import { premiumStyles, THEME } from "../../constants/PremiumStyles";

const VerifyEmail = () => {
  const router = useRouter();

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

          <Text style={premiumStyles.title}>Check Your Email</Text>
          <Text style={premiumStyles.subtitle}>We've sent a confirmation link to your inbox.</Text>

          <View style={premiumStyles.glassCard}>
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <View style={{
                backgroundColor: 'rgba(242, 185, 13, 0.1)',
                padding: 20,
                borderRadius: 50,
                marginBottom: 20
              }}>
                <Ionicons name="mail-open-outline" size={60} color={THEME.colors.secondary} />
              </View>
              <Text style={{
                color: 'white',
                textAlign: 'center',
                fontSize: 16,
                lineHeight: 24,
                marginBottom: 10
              }}>
                Please tap the link in the email to verify your account and start your culinary journey.
              </Text>
            </View>

            <TouchableOpacity
              style={premiumStyles.primaryButton}
              onPress={() => router.replace("/sign-in")}
              activeOpacity={0.8}
            >
              <Text style={premiumStyles.buttonText}>BACK TO SIGN IN</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[premiumStyles.secondaryButton, { marginTop: 10 }]}
              onPress={() => {
                // Logic for resending could go here if needed
              }}
            >
              <Text style={premiumStyles.secondaryButtonText}>
                Didn't receive code? <Text style={premiumStyles.linkText}>Resend Link</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

export default VerifyEmail;
