import { View, Text, ScrollView, TouchableOpacity, Image, StatusBar, Platform, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeInUp, ZoomIn } from "react-native-reanimated";
import { premiumStyles, THEME } from "../constants/PremiumStyles";
import SafeScreen from "../components/SafeScreen";

const { width } = Dimensions.get('window');

const DietFlowScreen = () => {
    const router = useRouter();

    const FlowCard = ({ title, description, icon, color, onPress, delay = 0 }) => (
        <Animated.View entering={FadeInDown.delay(delay).duration(800)}>
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.9}
                style={{
                    backgroundColor: THEME.colors.surface,
                    borderRadius: 24,
                    padding: 24,
                    marginBottom: 20,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.05)',
                    flexDirection: 'row',
                    alignItems: 'center',
                    shadowColor: color,
                    shadowOpacity: 0.2,
                    shadowRadius: 10,
                    elevation: 5
                }}
            >
                <LinearGradient
                    colors={[color, 'rgba(0,0,0,0.5)']}
                    style={{
                        width: 60,
                        height: 60,
                        borderRadius: 30,
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 20
                    }}
                >
                    <Ionicons name={icon} size={32} color="white" />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                    <Text style={{ color: 'white', fontSize: 20, fontWeight: '800', marginBottom: 4 }}>{title}</Text>
                    <Text style={{ color: THEME.colors.textDim, fontSize: 13, lineHeight: 18 }}>{description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color={THEME.colors.secondary} />
            </TouchableOpacity>
        </Animated.View>
    );

    return (
        <View style={premiumStyles.container}>
            <SafeScreen>
                <StatusBar barStyle="light-content" />
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 50 }}>

                    {/* BACK BUTTON */}
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={{ marginTop: 20, marginBottom: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>

                    <Animated.View entering={FadeInUp.duration(800)}>
                        <Text style={[premiumStyles.title, { fontSize: 36, marginBottom: 10 }]}>Diet Flow</Text>
                        <Text style={{ color: THEME.colors.textDim, fontSize: 16, marginBottom: 40, lineHeight: 24 }}>
                            Select your fitness quest and let CulinaShare guide your nutritional journey.
                        </Text>
                    </Animated.View>

                    <FlowCard
                        title="Nutrition"
                        description="Wholesome and balanced meals tailored for a healthier, vibrant lifestyle."
                        icon="nutrition-outline"
                        color="#4CAF50"
                        delay={100}
                        onPress={() => router.push('/search?query=Nutrition')}
                    />

                    <FlowCard
                        title="Kids Specials"
                        description="Fun, engaging, and nutrient-packed meals that children actually love."
                        icon="happy-outline"
                        color="#2196F3"
                        delay={400}
                        onPress={() => router.push('/search?query=Kids')}
                    />

                    {/* NUTRITION CHART IMAGE PLACEHOLDER */}
                    <Animated.View
                        entering={ZoomIn.delay(500).duration(800)}
                        style={{
                            marginTop: 20,
                            height: 200,
                            borderRadius: 24,
                            backgroundColor: THEME.colors.surface,
                            overflow: 'hidden',
                            borderWidth: 1,
                            borderColor: THEME.colors.border,
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <LinearGradient
                            colors={['rgba(242, 185, 13, 0.1)', 'transparent']}
                            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                        />
                        <Ionicons name="analytics" size={48} color={THEME.colors.secondary} style={{ opacity: 0.5 }} />
                        <Text style={{ color: THEME.colors.secondary, fontWeight: '700', marginTop: 10 }}>Interactive Data Visualization</Text>
                        <Text style={{ color: THEME.colors.textDim, fontSize: 12 }}>Coming soon in the next v2.0 update</Text>
                    </Animated.View>

                </ScrollView>
            </SafeScreen>
        </View>
    );
};

export default DietFlowScreen;
