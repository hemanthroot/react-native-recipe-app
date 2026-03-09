import { Redirect } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import * as SecureStore from 'expo-secure-store';
import { Platform } from "react-native";
import LoadingSpinner from "../components/LoadingSpinner";

export default function Index() {
    const { session, loading } = useAuth();
    const [authResolved, setAuthResolved] = useState(false);
    const [needsOnboarding, setNeedsOnboarding] = useState(true);

    useEffect(() => {
        const checkLocation = async () => {
            if (!loading) {
                if (session) {
                    try {
                        let configStr;
                        if (Platform.OS === 'web') {
                            configStr = localStorage.getItem('location_config');
                        } else {
                            configStr = await SecureStore.getItemAsync('location_config');
                        }
                        if (configStr) setNeedsOnboarding(false);
                    } catch (e) { }
                }
                setAuthResolved(true);
            }
        };
        checkLocation();
    }, [loading, session]);

    if (!authResolved) return <LoadingSpinner message="Authenticating..." />;

    if (session) {
        if (needsOnboarding) {
            return <Redirect href="/onboarding-location" />;
        }
        return <Redirect href="/(tabs)" />;
    } else {
        return <Redirect href="/sign-in" />;
    }
}
