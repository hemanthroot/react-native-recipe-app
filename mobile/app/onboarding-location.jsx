import { View, Text, TouchableOpacity, ScrollView, Platform, Alert, Dimensions, StatusBar } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { premiumStyles, THEME } from "../constants/PremiumStyles";
import SafeScreen from "../components/SafeScreen";
import { CUISINE_MAPPING, INDIAN_STATES } from "../utils/locationMapping";
import * as SecureStore from 'expo-secure-store';

// Helper to save data cross-platform
const saveLocationConfig = async (config) => {
    try {
        const jsonValue = JSON.stringify(config);
        if (Platform.OS === 'web') {
            localStorage.setItem('location_config', jsonValue);
        } else {
            await SecureStore.setItemAsync('location_config', jsonValue);
        }
    } catch (e) {
        console.error("Error saving location config", e);
    }
};

const OnboardingLocationScreen = () => {
    const router = useRouter();
    const [step, setStep] = useState(1); // 1: Method Selection, 2: Country, 3: State (if India), 4: Radius
    const [selectedConfig, setSelectedConfig] = useState({ type: null, name: null, country: null, radius: null, coords: null });

    const finishOnboarding = async (config) => {
        await saveLocationConfig(config);
        router.replace('/(tabs)');
    };

    const handleGpsSelection = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            const msg = "We need location access to find recipes near you.";
            Platform.OS === 'web' ? alert(msg) : Alert.alert("Permission Denied", msg);
            return;
        }

        try {
            let loc = await Location.getLastKnownPositionAsync({});
            if (!loc) {
                loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
            }
            const [addr] = await Location.reverseGeocodeAsync({
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude
            });

            setSelectedConfig({
                ...selectedConfig,
                type: 'gps',
                country: addr?.country || 'Global',
                state: addr?.region,
                coords: { lat: loc.coords.latitude, lng: loc.coords.longitude }
            });
            setStep(4); // Move to Radius selection
        } catch (error) {
            console.error("Location timeout error:", error);
            if (Platform.OS !== 'web') {
                Alert.alert("Location Error", "Taking too long to get GPS lock. Falling back to Global Discovery.");
            } else {
                alert("Location Error: Falling back to Global Discovery.");
            }
            setSelectedConfig({ type: 'global', name: 'Global' });
        }
    };

    const renderStep1 = () => (
        <Animated.View entering={FadeInDown.duration(800)} style={{ paddingHorizontal: 20 }}>
            <Text style={[premiumStyles.title, { fontSize: 32, marginBottom: 10 }]}>Where are you cooking?</Text>
            <Text style={{ color: THEME.colors.textDim, fontSize: 16, marginBottom: 40, lineHeight: 24 }}>
                Select your location preference to discover recipes, ingredients, and community creations tailored to your area.
            </Text>

            <TouchableOpacity
                onPress={handleGpsSelection}
                activeOpacity={0.9}
                style={{
                    backgroundColor: THEME.colors.surface,
                    borderRadius: 20,
                    padding: 24,
                    marginBottom: 20,
                    borderWidth: 1,
                    borderColor: THEME.colors.secondary,
                    flexDirection: 'row',
                    alignItems: 'center'
                }}
            >
                <LinearGradient
                    colors={['rgba(242, 185, 13, 0.2)', 'transparent']}
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 20 }}
                />
                <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(242, 185, 13, 0.1)', alignItems: 'center', justifyContent: 'center', marginRight: 20 }}>
                    <Ionicons name="location" size={32} color={THEME.colors.secondary} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{ color: 'white', fontSize: 18, fontWeight: '800', marginBottom: 4 }}>Detect My Location</Text>
                    <Text style={{ color: THEME.colors.textDim, fontSize: 13, lineHeight: 18 }}>Find recipes within a specific radius of where you are right now.</Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => setStep(2)}
                activeOpacity={0.9}
                style={{
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    borderRadius: 20,
                    padding: 24,
                    marginBottom: 20,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.1)',
                    flexDirection: 'row',
                    alignItems: 'center'
                }}
            >
                <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', marginRight: 20 }}>
                    <Ionicons name="earth" size={32} color="white" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{ color: 'white', fontSize: 18, fontWeight: '800', marginBottom: 4 }}>Manual Selection</Text>
                    <Text style={{ color: THEME.colors.textDim, fontSize: 13, lineHeight: 18 }}>Choose any country or state in the world manually.</Text>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );

    const renderStep2 = () => (
        <Animated.View entering={FadeInDown.duration(800)} style={{ flex: 1, paddingHorizontal: 20 }}>
            <TouchableOpacity onPress={() => setStep(1)} style={{ marginBottom: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

            <Text style={[premiumStyles.title, { fontSize: 28, marginBottom: 10 }]}>Select Country</Text>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 50 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 20 }}>
                    {Object.keys(CUISINE_MAPPING).map((country) => (
                        <TouchableOpacity
                            key={country}
                            onPress={() => {
                                if (country === 'India') {
                                    setSelectedConfig({ type: 'country', name: country, country: country });
                                    setStep(3); // Go to State selection
                                } else {
                                    finishOnboarding({ type: 'country', name: country, country: country });
                                }
                            }}
                            style={{
                                width: '48%',
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                padding: 20,
                                borderRadius: 16,
                                marginBottom: 15,
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor: 'rgba(255,255,255,0.1)'
                            }}
                        >
                            <Text style={{ color: 'white', fontWeight: '700', fontSize: 14 }}>{country}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </Animated.View>
    );

    const renderStep3 = () => (
        <Animated.View entering={FadeInDown.duration(800)} style={{ flex: 1, paddingHorizontal: 20 }}>
            <TouchableOpacity onPress={() => setStep(2)} style={{ marginBottom: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

            <Text style={[premiumStyles.title, { fontSize: 28, marginBottom: 10 }]}>Select State</Text>
            <Text style={{ color: THEME.colors.textDim, marginBottom: 20 }}>You selected India. Narrow down your culinary journey.</Text>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 50 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                    {INDIAN_STATES.map((state) => (
                        <TouchableOpacity
                            key={state}
                            onPress={() => finishOnboarding({ type: 'state', name: state, country: 'India' })}
                            style={{
                                width: '48%',
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                padding: 15,
                                borderRadius: 12,
                                marginBottom: 10,
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor: 'rgba(255,255,255,0.1)'
                            }}
                        >
                            <Text style={{ color: 'white', fontWeight: '600', fontSize: 13 }} numberOfLines={1}>{state}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </Animated.View>
    );

    const renderStep4 = () => (
        <Animated.View entering={FadeInUp.duration(800)} style={{ flex: 1, paddingHorizontal: 20, justifyContent: 'center' }}>
            <TouchableOpacity onPress={() => setStep(1)} style={{ position: 'absolute', top: 0, left: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

            <View style={{ alignItems: 'center', marginBottom: 40 }}>
                <View style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(242, 185, 13, 0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                    <Ionicons name="radar-outline" size={50} color={THEME.colors.secondary} />
                </View>
                <Text style={[premiumStyles.title, { fontSize: 28, textAlign: 'center', marginBottom: 10 }]}>Search Radius</Text>
                <Text style={{ color: THEME.colors.textDim, textAlign: 'center', paddingHorizontal: 20, lineHeight: 22 }}>
                    How far are you willing to travel to explore community recipes around you?
                </Text>
            </View>

            <TouchableOpacity
                onPress={() => finishOnboarding({ ...selectedConfig, radius: 5 })}
                style={{
                    backgroundColor: THEME.colors.surface,
                    padding: 20,
                    borderRadius: 16,
                    marginBottom: 15,
                    borderWidth: 1,
                    borderColor: THEME.colors.secondary,
                    alignItems: 'center',
                    flexDirection: 'row',
                    justifyContent: 'space-between'
                }}
            >
                <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Local Neighborhood</Text>
                <Text style={{ color: THEME.colors.secondary, fontSize: 18, fontWeight: '800' }}>5km</Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => finishOnboarding({ ...selectedConfig, radius: 30 })}
                style={{
                    backgroundColor: THEME.colors.surface,
                    padding: 20,
                    borderRadius: 16,
                    marginBottom: 15,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.2)',
                    alignItems: 'center',
                    flexDirection: 'row',
                    justifyContent: 'space-between'
                }}
            >
                <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Extended City Area</Text>
                <Text style={{ color: '#aaa', fontSize: 18, fontWeight: '800' }}>30km</Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => finishOnboarding({ ...selectedConfig, radius: 0 })}
                style={{ marginTop: 20, alignItems: 'center' }}
            >
                <Text style={{ color: THEME.colors.textDim, textDecorationLine: 'underline' }}>Show exact GPS (no radius limit)</Text>
            </TouchableOpacity>
        </Animated.View>
    );

    return (
        <View style={premiumStyles.container}>
            <StatusBar barStyle="light-content" />
            <SafeScreen>
                <View style={{ flex: 1, paddingTop: 40 }}>
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                    {step === 4 && renderStep4()}
                </View>
            </SafeScreen>
        </View>
    );
};

export default OnboardingLocationScreen;
