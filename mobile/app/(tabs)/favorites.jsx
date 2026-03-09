import { View, Text, Alert, ScrollView, TouchableOpacity, FlatList, Image, StatusBar, Platform } from "react-native";
import { useEffect, useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";
import RecipeCard from "../../components/RecipeCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import { premiumStyles, THEME } from "../../constants/PremiumStyles";

const FavoritesScreen = () => {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedFavorites = data.map((favorite) => ({
        ...favorite,
        id: favorite.recipe_id,
        cookTime: favorite.cook_time,
        servings: favorite.servings,
      }));

      setFavoriteRecipes(transformedFavorites);
    } catch (error) {
      console.log("Error loading favorites", error);
      Alert.alert("Error", "Failed to load favorites");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [user])
  );

  const handleSignOut = () => {
    Alert.alert("CulinaShare", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: signOut },
    ]);
  };

  if (loading) return <LoadingSpinner message="Curating your library..." />;

  return (
    <Animated.View entering={FadeIn.duration(800)} style={premiumStyles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <Animated.View
        entering={FadeInDown.delay(200).duration(800)}
        style={{
          paddingTop: Platform.OS === 'ios' ? 60 : 40,
          paddingHorizontal: 20,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20
        }}
      >
        <TouchableOpacity
          onPress={() => router.push('/')}
          style={{ flexDirection: 'row', alignItems: 'center' }}
          activeOpacity={0.7}
        >
          <Image
            source={require("../../assets/images/logo.png")}
            style={{ width: 40, height: 40, marginRight: 10 }}
            resizeMode="contain"
          />
          <Text style={[premiumStyles.title, { fontSize: 24, marginBottom: 0 }]}>CulinaShare</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleSignOut}
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            padding: 8,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: 'rgba(239, 68, 68, 0.2)'
          }}
        >
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 20, paddingBottom: 100 }}>
          {favoriteRecipes.length > 0 ? (
            <FlatList
              data={favoriteRecipes}
              renderItem={({ item }) => <RecipeCard recipe={item} />}
              keyExtractor={(item) => item.id.toString()}
              numColumns={2}
              columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 20 }}
              scrollEnabled={false}
            />
          ) : (
            <View style={{ alignItems: 'center', marginTop: 80 }}>
              <View style={{
                width: 120,
                height: 120,
                backgroundColor: THEME.colors.surface,
                borderRadius: 60,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
                borderWidth: 1,
                borderColor: THEME.colors.border
              }}>
                <Ionicons name="bookmark-outline" size={48} color={THEME.colors.secondary} />
              </View>
              <Text style={{ color: THEME.colors.text, fontSize: 18, fontWeight: '700' }}>Your library is empty</Text>
              <Text style={{ color: THEME.colors.textDim, fontSize: 14, marginTop: 10, textAlign: 'center' }}>
                Discover premium recipes and save them here for quick access.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </Animated.View>
  );
};
export default FavoritesScreen;
