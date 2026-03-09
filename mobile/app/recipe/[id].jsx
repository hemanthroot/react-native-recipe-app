import { View, Text, Alert, ScrollView, TouchableOpacity, Image, StatusBar, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { MealAPI } from "../../services/mealAPI";
import LoadingSpinner from "../../components/LoadingSpinner";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import Animated, { FadeIn, FadeInDown, FadeInUp, useAnimatedStyle, withSpring, withTiming } from "react-native-reanimated";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";
import { premiumStyles, THEME } from "../../constants/PremiumStyles";

const RecipeDetailScreen = () => {
  const { id: recipeId } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const checkIfSaved = async () => {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('favorites')
          .select('id')
          .eq('user_id', user.id)
          .eq('recipe_id', recipeId)
          .single();

        if (data) setIsSaved(true);
      } catch (error) {
        console.error("Error checking if recipe is saved:", error);
      }
    };

    const loadRecipeDetail = async () => {
      setLoading(true);
      try {
        const mealData = await MealAPI.getMealById(recipeId);
        if (mealData) {
          const transformedRecipe = MealAPI.transformMealData(mealData);
          setRecipe({
            ...transformedRecipe,
            youtubeUrl: mealData.strYoutube || null,
          });
        }
      } catch (error) {
        console.error("Error loading recipe detail:", error);
      } finally {
        setLoading(false);
      }
    };

    checkIfSaved();
    loadRecipeDetail();
  }, [recipeId, user]);

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;
    const videoId = url.split("v=")[1];
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const handleToggleSave = async () => {
    if (!user) {
      Alert.alert("Authentication Required", "Please sign in to save recipes.");
      return;
    }
    setIsSaving(true);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('recipe_id', recipeId);

        if (error) throw error;
        setIsSaved(false);
      } else {
        const { error } = await supabase
          .from('favorites')
          .insert([{
            user_id: user.id,
            recipe_id: recipeId,
            title: recipe.title,
            image: recipe.image,
            cook_time: recipe.cookTime,
            servings: recipe.servings.toString(),
          }]);

        if (error) throw error;
        setIsSaved(true);
      }
    } catch (error) {
      console.error("Error toggling recipe save:", error);
      Alert.alert("Error", `Something went wrong. Please try again.`);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Curating recipe details..." />;
  if (!recipe) return <View style={premiumStyles.container}><Text style={{ color: 'white', textAlign: 'center', marginTop: 50 }}>Recipe not found</Text></View>;

  return (
    <View style={premiumStyles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HERO IMAGE SECTION */}
        <Animated.View
          entering={FadeIn.duration(1000)}
          style={{ height: 450, position: 'relative' }}
        >
          <Image
            source={{ uri: recipe.image }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['rgba(2, 44, 34, 0.4)', 'transparent', 'rgba(2, 44, 34, 1)']}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />

          <View style={{
            position: 'absolute',
            top: Platform.OS === 'ios' ? 60 : 40,
            left: 20,
            right: 20,
            flexDirection: 'row',
            justifyContent: 'space-between'
          }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                backgroundColor: 'rgba(0,0,0,0.5)',
                padding: 10,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.2)'
              }}
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleToggleSave}
              disabled={isSaving}
              style={{
                backgroundColor: isSaved ? THEME.colors.secondary : 'rgba(0,0,0,0.5)',
                padding: 10,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: THEME.colors.border
              }}
            >
              <Ionicons
                name={isSaved ? "bookmark" : "bookmark-outline"}
                size={24}
                color={isSaved ? THEME.colors.background : "white"}
              />
            </TouchableOpacity>
          </View>

          <Animated.View
            entering={FadeInUp.delay(300).duration(800)}
            style={{ position: 'absolute', bottom: 40, left: 20, right: 20 }}
          >
            <View style={{
              backgroundColor: THEME.colors.secondary,
              alignSelf: 'flex-start',
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
              marginBottom: 12
            }}>
              <Text style={{ color: THEME.colors.background, fontWeight: '800', fontSize: 13, letterSpacing: 1 }}>{recipe.category.toUpperCase()}</Text>
            </View>
            <Text style={{
              color: 'white',
              fontSize: 34,
              fontWeight: '800',
              fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif',
              textShadowColor: 'rgba(0, 0, 0, 0.75)',
              textShadowOffset: { width: -1, height: 1 },
              textShadowRadius: 10
            }}>{recipe.title}</Text>
          </Animated.View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(500).duration(800)}
          style={{ padding: 25, marginTop: -20, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: THEME.colors.background }}
        >
          {/* STATS */}
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 40,
            backgroundColor: THEME.colors.surface,
            padding: 20,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: THEME.colors.border
          }}>
            <View style={{ alignItems: 'center' }}>
              <Ionicons name="time-outline" size={24} color={THEME.colors.secondary} />
              <Text style={{ color: 'white', fontWeight: '800', marginTop: 5, fontSize: 16 }}>{recipe.cookTime}</Text>
              <Text style={{ color: THEME.colors.textDim, fontSize: 11, fontWeight: '600' }}>PREP TIME</Text>
            </View>
            <View style={{ width: 1, height: '100%', backgroundColor: THEME.colors.border }} />
            <View style={{ alignItems: 'center' }}>
              <Ionicons name="people-outline" size={24} color={THEME.colors.secondary} />
              <Text style={{ color: 'white', fontWeight: '800', marginTop: 5, fontSize: 16 }}>{recipe.servings}</Text>
              <Text style={{ color: THEME.colors.textDim, fontSize: 11, fontWeight: '600' }}>SERVINGS</Text>
            </View>
            <View style={{ width: 1, height: '100%', backgroundColor: THEME.colors.border }} />
            {recipe.area && (
              <View style={{ alignItems: 'center' }}>
                <Ionicons name="globe-outline" size={24} color={THEME.colors.secondary} />
                <Text style={{ color: 'white', fontWeight: '800', marginTop: 5, fontSize: 16 }}>{recipe.area}</Text>
                <Text style={{ color: THEME.colors.textDim, fontSize: 11, fontWeight: '600' }}>CUISINE</Text>
              </View>
            )}
          </View>

          {/* VIDEO SECTION */}
          {recipe.youtubeUrl && (
            <View style={{ marginBottom: 40 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
                <Ionicons name="play-circle" size={20} color={THEME.colors.secondary} style={{ marginRight: 10 }} />
                <Text style={{ color: THEME.colors.secondary, fontWeight: '800', letterSpacing: 1.5, fontSize: 12 }}>MASTERCLASS VIDEO</Text>
              </View>
              <View style={{
                height: 220,
                borderRadius: 20,
                overflow: 'hidden',
                backgroundColor: 'black',
                borderWidth: 1,
                borderColor: THEME.colors.border,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.5,
                shadowRadius: 15,
              }}>
                {Platform.OS === 'web' ? (
                  <iframe
                    src={getYouTubeEmbedUrl(recipe.youtubeUrl)}
                    style={{ width: '100%', height: '100%', border: 'none' }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <WebView
                    source={{ uri: getYouTubeEmbedUrl(recipe.youtubeUrl) }}
                    allowsFullscreenVideo
                    style={{ flex: 1 }}
                  />
                )}
              </View>
            </View>
          )}

          {/* INGREDIENTS */}
          <View style={{ marginBottom: 40 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <Ionicons name="basket" size={20} color={THEME.colors.secondary} style={{ marginRight: 10 }} />
              <Text style={{ color: THEME.colors.secondary, fontWeight: '800', letterSpacing: 1.5, fontSize: 12 }}>INGREDIENTS</Text>
            </View>
            <View style={[premiumStyles.glassCard, { padding: 20, borderRadius: 24 }]}>
              {recipe.ingredients.map((item, idx) => (
                <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: 'rgba(242, 185, 13, 0.1)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 15
                  }}>
                    <Ionicons name="checkmark" size={12} color={THEME.colors.secondary} />
                  </View>
                  <Text style={{ color: THEME.colors.text, fontSize: 16, fontWeight: '500' }}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* INSTRUCTIONS */}
          <View style={{ marginBottom: 100 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <Ionicons name="restaurant" size={20} color={THEME.colors.secondary} style={{ marginRight: 10 }} />
              <Text style={{ color: THEME.colors.secondary, fontWeight: '800', letterSpacing: 1.5, fontSize: 12 }}>PREPARATION STEPS</Text>
            </View>
            {recipe.instructions.map((step, idx) => (
              <View key={idx} style={{ flexDirection: 'row', marginBottom: 30 }}>
                <View style={{ marginRight: 20, alignItems: 'center' }}>
                  <Text style={{
                    color: THEME.colors.secondary,
                    fontSize: 28,
                    fontWeight: '800',
                    opacity: 0.3,
                    fontStyle: 'italic'
                  }}>
                    {(idx + 1).toString().padStart(2, '0')}
                  </Text>
                  <View style={{ width: 2, flex: 1, backgroundColor: THEME.colors.border, marginVertical: 5, opacity: 0.3 }} />
                </View>
                <Text style={{ color: THEME.colors.text, fontSize: 17, flex: 1, lineHeight: 28, fontWeight: '400' }}>{step}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

export default RecipeDetailScreen;
