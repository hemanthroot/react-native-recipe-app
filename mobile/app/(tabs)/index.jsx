import { View, Text, ScrollView, TouchableOpacity, FlatList, RefreshControl, Image, StatusBar, Platform } from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { MealAPI } from "../../services/mealAPI";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, FadeInRight } from "react-native-reanimated";
import CategoryFilter from "../../components/CategoryFilter";
import RecipeCard from "../../components/RecipeCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import { premiumStyles, THEME } from "../../constants/PremiumStyles";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";
import SafeScreen from "../../components/SafeScreen";
import * as Location from "expo-location";
import { getCuisineByCountry, CUISINE_MAPPING, INDIAN_STATES } from "../../utils/locationMapping";
import { NUTRITION_MAPPING } from "../../services/mealAPI";
import { Modal } from "react-native";
import { calculateDistance } from "../../utils/distance";
import * as SecureStore from 'expo-secure-store';

const HomeScreen = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [featuredRecipe, setFeaturedRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [locationArea, setLocationArea] = useState(null);
  const [nearbyRecipes, setNearbyRecipes] = useState([]);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationConfig, setLocationConfig] = useState({ type: 'global', name: 'Global' });
  const [selectedState, setSelectedState] = useState(null);
  const [showKidsModal, setShowKidsModal] = useState(false);

  const loadData = async (config) => {
    try {
      setLoading(true);

      const [dbCategories, randomMeals, featuredMeal, communityRecipes] = await Promise.all([
        supabase.from('categories').select('*'),
        MealAPI.getRandomMeals(12),
        MealAPI.getRandomMeal(),
        supabase.from('recipes').select('*')
      ]);

      if (user) {
        const { data: favs } = await supabase
          .from('favorites')
          .select('*')
          .eq('user_id', user.id)
          .limit(5);
        if (favs) setFavoriteRecipes(favs.map(f => ({ ...f, id: f.recipe_id, cookTime: f.cook_time })));
      }

      const transformedCategories = Object.keys(NUTRITION_MAPPING).map((cat, index) => ({
        id: index + 1,
        name: cat,
        image: `https://source.unsplash.com/featured/?${cat.replace(' ', ',')},food`
      }));

      setCategories(transformedCategories);

      if (!selectedCategory && transformedCategories.length > 0) {
        setSelectedCategory('Breakfast'); // Default to Breakfast
        await loadCategoryData('Breakfast');
      }

      const transformedFeatured = MealAPI.transformMealData(featuredMeal);
      setFeaturedRecipe(transformedFeatured);

      let filteredCommunity = communityRecipes.data || [];
      if (config.type === 'gps' && config.radius > 0 && config.coords) {
        filteredCommunity = filteredCommunity.filter(r => {
          if (!r.latitude || !r.longitude) return false;
          const dist = calculateDistance(config.coords.lat, config.coords.lng, r.latitude, r.longitude);
          return dist <= config.radius;
        });
      }

      const communityTransformed = filteredCommunity.slice(0, 10).map(r => MealAPI.transformCommunityRecipe(r));
      const apiTransformed = randomMeals
        .map((meal) => MealAPI.transformMealData(meal))
        .filter((meal) => meal !== null);

      // Mix community and API recipes
      setRecipes([...communityTransformed, ...apiTransformed]);

      // Handle Location and Nearby Recipes
      try {
        let area = 'Global';
        if (config.type === 'country' || config.type === 'gps') {
          area = getCuisineByCountry(config.country || config.name || 'Global');
        } else if (config.type === 'state') {
          area = getCuisineByCountry(config.country || 'India');
        }
        setLocationArea(area);
        const areaMeals = await MealAPI.filterByArea(area);
        const transformedAreaMeals = areaMeals
          .map(meal => MealAPI.transformMealData(meal))
          .filter(meal => meal !== null)
          .slice(0, 10);
        setNearbyRecipes(transformedAreaMeals);
      } catch (locError) {
        console.log("Location error:", locError);
      }

    } catch (error) {
      console.log("Error loading the data", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSelectLocation = async (config) => {
    setLocationConfig(config);
    setShowLocationModal(false);

    try {
      const jsonValue = JSON.stringify(config);
      if (Platform.OS === 'web') {
        localStorage.setItem('location_config', jsonValue);
      } else {
        await SecureStore.setItemAsync('location_config', jsonValue);
      }
    } catch (e) { }

    await loadData(config);
  };

  const loadCategoryData = async (category) => {
    try {
      const results = await MealAPI.filterByCategory(category);
      const transformedResults = results.map(meal => MealAPI.transformMealData(meal));
      setRecipes(transformedResults);
    } catch (error) {
      console.log("Error loading category data", error);
    }
  };

  const handleCategorySelect = (category) => {
    if (category === 'Kids') {
      setShowKidsModal(true);
      return;
    }
    setSelectedCategory(category);
    loadCategoryData(category);
  };

  const handleKidsAgeSelect = async (ageType) => {
    setShowKidsModal(false);
    setSelectedCategory(ageType === 'below12' ? 'Kids (Under 12)' : 'Teens (14+)');
    setLoading(true);
    try {
      if (ageType === 'below12') {
        const results = await MealAPI.filterByCategory('Kids');
        const transformedResults = results.map(meal => MealAPI.transformMealData(meal));
        setRecipes(transformedResults);
      } else {
        // Above 14 - Fetch general diverse recipes
        const randomMeals = await MealAPI.getRandomMeals(10);
        const transformedResults = randomMeals.map(meal => MealAPI.transformMealData(meal)).filter(m => m !== null);
        setRecipes(transformedResults);
      }
    } catch (error) {
      console.log("Error loading kids data", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData(locationConfig);
  };

  useEffect(() => {
    const initLocation = async () => {
      let configStr = null;
      try {
        if (Platform.OS === 'web') {
          configStr = localStorage.getItem('location_config');
        } else {
          configStr = await SecureStore.getItemAsync('location_config');
        }
      } catch (e) { }

      let loadedConfig = { type: 'global', name: 'Global' };
      if (configStr) {
        loadedConfig = JSON.parse(configStr);
        setLocationConfig(loadedConfig);
      }

      await loadData(loadedConfig);
    };
    initLocation();
  }, [user]);

  if (loading && !refreshing) return <LoadingSpinner message="Curating your culinary experience..." />;

  return (
    <View style={premiumStyles.container}>
      <SafeScreen>
        <StatusBar barStyle="light-content" />

        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={THEME.colors.secondary}
            />
          }
        >
          {/* HEADER SECTION */}
          <Animated.View
            entering={FadeInDown.duration(800)}
            style={{
              paddingTop: 20,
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
              onPress={() => router.push('/search')}
              style={{
                backgroundColor: THEME.colors.surface,
                padding: 8,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: THEME.colors.border
              }}
            >
              <Ionicons name="search-outline" size={24} color={THEME.colors.secondary} />
            </TouchableOpacity>
          </Animated.View>

          {/* YOUR FAVORITES BAR */}
          {favoriteRecipes.length > 0 && (
            <Animated.View
              entering={FadeIn.delay(100).duration(800)}
              style={{ marginBottom: 20, paddingHorizontal: 20 }}
            >
              <Text style={{
                color: THEME.colors.text,
                fontSize: 18,
                fontWeight: '700',
                marginBottom: 10,
                fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif'
              }}>
                Your Favorites
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {favoriteRecipes.map(fav => (
                  <TouchableOpacity
                    key={`fav-${fav.id}`}
                    onPress={() => router.push(`/recipe/${fav.id}`)}
                    style={{ marginRight: 15, alignItems: 'center' }}
                  >
                    <Image
                      source={{ uri: fav.image }}
                      style={{ width: 60, height: 60, borderRadius: 30, borderWidth: 2, borderColor: THEME.colors.secondary }}
                    />
                    <Text style={{ color: 'white', fontSize: 10, marginTop: 5, width: 60 }} numberOfLines={1}>{fav.title}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Animated.View>
          )}

          {/* DIET FLOW BANNER */}
          <Animated.View
            entering={FadeInDown.delay(150).duration(800)}
            style={{ paddingHorizontal: 20, marginBottom: 25 }}
          >
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => router.push('/diet-flow')}
              style={{
                borderRadius: 24,
                overflow: 'hidden',
                backgroundColor: THEME.colors.surface,
                borderWidth: 1,
                borderColor: 'rgba(242, 185, 13, 0.3)'
              }}
            >
              <LinearGradient
                colors={['rgba(242, 185, 13, 0.2)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  padding: 20,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: THEME.colors.secondary, fontWeight: '900', fontSize: 11, letterSpacing: 2, marginBottom: 5 }}>FITNESS GOALS</Text>
                  <Text style={{ color: 'white', fontSize: 22, fontWeight: '800', fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif' }}>Interactive Diet Flow</Text>
                  <Text style={{ color: THEME.colors.textDim, fontSize: 12, marginTop: 5 }}>Visualize your journey to optimal Nutrition</Text>
                </View>
                <View style={{ backgroundColor: THEME.colors.secondary, width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', shadowColor: THEME.colors.secondary, shadowOpacity: 0.5, shadowRadius: 10 }}>
                  <Ionicons name="stats-chart" size={24} color={THEME.colors.background} />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* FEATURED SECTION */}
          {featuredRecipe && (
            <Animated.View
              entering={FadeIn.delay(200).duration(1000)}
              style={{ paddingHorizontal: 20, marginBottom: 30 }}
            >
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push(`/recipe/${featuredRecipe.id}`)}
                style={{
                  height: 300,
                  borderRadius: 24,
                  overflow: 'hidden',
                  backgroundColor: THEME.colors.surface,
                  borderWidth: 1,
                  borderColor: THEME.colors.border
                }}
              >
                <Image
                  source={{ uri: featuredRecipe.image }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={['transparent', 'rgba(1, 21, 18, 0.98)']}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: '80%',
                    padding: 24,
                    justifyContent: 'flex-end'
                  }}
                >
                  <View style={{
                    backgroundColor: THEME.colors.secondary,
                    alignSelf: 'flex-start',
                    paddingHorizontal: 14,
                    paddingVertical: 6,
                    borderRadius: 12,
                    marginBottom: 10,
                    shadowColor: THEME.colors.secondary,
                    shadowOpacity: 0.3,
                    shadowRadius: 5
                  }}>
                    <Text style={{ color: THEME.colors.background, fontWeight: '900', fontSize: 11, letterSpacing: 1 }}>MASTERCLASS FEATURE</Text>
                  </View>
                  <Text style={{
                    color: 'white',
                    fontSize: 32,
                    fontWeight: '800',
                    lineHeight: 38,
                    fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif'
                  }} numberOfLines={2}>
                    {featuredRecipe.title}
                  </Text>
                  <View style={{ flexDirection: 'row', marginTop: 15, alignItems: 'center' }}>
                    <View style={{
                      flexDirection: 'row',
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 20,
                      marginRight: 10
                    }}>
                      <Ionicons name="star" size={14} color={THEME.colors.secondary} style={{ marginRight: 5 }} />
                      <Text style={{ color: 'white', fontWeight: '700', fontSize: 12 }}>4.9</Text>
                    </View>
                    <Text style={{ color: THEME.colors.textDim, fontSize: 13, fontWeight: '600' }}>{featuredRecipe.cookTime} • {featuredRecipe.servings} Servings</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* NEARBY / LOCALIZED SECTION */}
          {nearbyRecipes.length > 0 && (
            <Animated.View
              entering={FadeInDown.delay(250).duration(800)}
              style={{ marginBottom: 30 }}
            >
              <View style={{
                paddingHorizontal: 20,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 15
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View>
                    <Text style={{
                      color: THEME.colors.text,
                      fontSize: 20,
                      fontWeight: '700',
                      fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif'
                    }}>
                      Near {locationConfig.name}
                    </Text>
                    <TouchableOpacity onPress={() => setShowLocationModal(true)}>
                      <Text style={{ color: THEME.colors.secondary, fontSize: 12, fontWeight: '600' }}>
                        Change Location <Ionicons name="chevron-down" size={12} />
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <TouchableOpacity onPress={() => router.push(`/search?query=${locationConfig.type === 'global' ? '' : getCuisineByCountry(locationConfig.name)}`)}>
                  <Text style={{ color: THEME.colors.secondary, fontWeight: '600' }}>View All</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20 }}
              >
                {nearbyRecipes.map((item) => (
                  <TouchableOpacity
                    key={`nearby-${item.id}`}
                    onPress={() => router.push(`/recipe/${item.id}`)}
                    activeOpacity={0.8}
                    style={{
                      width: 160,
                      marginRight: 15,
                      backgroundColor: THEME.colors.surface,
                      borderRadius: 20,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: THEME.colors.border
                    }}
                  >
                    <Image
                      source={{ uri: item.image }}
                      style={{ width: '100%', height: 100 }}
                      resizeMode="cover"
                    />
                    <View style={{ padding: 10 }}>
                      <Text style={{ color: 'white', fontWeight: '700', fontSize: 13 }} numberOfLines={2}>
                        {item.title}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Animated.View>
          )}

          {/* BEST COMMUNITY RECIPES */}
          <Animated.View
            entering={FadeInDown.delay(300).duration(800)}
            style={{ marginBottom: 30 }}
          >
            <View style={{
              paddingHorizontal: 20,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 15
            }}>
              <Text style={{
                color: THEME.colors.text,
                fontSize: 20,
                fontWeight: '700',
                fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif'
              }}>
                Best of Community
              </Text>
              <TouchableOpacity onPress={() => router.push('/search?filter=community')}>
                <Text style={{ color: THEME.colors.secondary, fontWeight: '600' }}>View All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20 }}
            >
              {recipes.filter(r => r.isCommunity).slice(0, 5).map((item) => (
                <TouchableOpacity
                  key={`community-${item.id}`}
                  onPress={() => router.push(`/recipe/${item.id}`)}
                  activeOpacity={0.8}
                  style={{
                    width: 200,
                    marginRight: 15,
                    backgroundColor: THEME.colors.surface,
                    borderRadius: 20,
                    overflow: 'hidden',
                    borderWidth: 1,
                    borderColor: THEME.colors.border
                  }}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={{ width: '100%', height: 120 }}
                    resizeMode="cover"
                  />
                  <View style={{ padding: 12 }}>
                    <Text style={{ color: 'white', fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <View style={{ flexDirection: 'row', marginTop: 5, alignItems: 'center' }}>
                      <Ionicons name="location-outline" size={12} color={THEME.colors.secondary} />
                      <Text style={{ color: THEME.colors.textDim, fontSize: 10, marginLeft: 2 }}>{item.area}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>

          <Animated.View entering={FadeInRight.delay(400).duration(800)}>
            {categories.length > 0 && (
              <View style={{ marginBottom: 20 }}>
                <CategoryFilter
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={handleCategorySelect}
                />
              </View>
            )}
          </Animated.View>

          {/* RECIPES SECTION */}
          <Animated.View
            entering={FadeInDown.delay(600).duration(800)}
            style={{ paddingHorizontal: 20, paddingBottom: 100 }}
          >
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20
            }}>
              <Text style={{
                color: THEME.colors.text,
                fontSize: 20,
                fontWeight: '700',
                fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif'
              }}>
                Discover {selectedCategory}
              </Text>
              <TouchableOpacity onPress={() => router.push(`/search?query=${selectedCategory}`)}>
                <Text style={{ color: THEME.colors.secondary, fontWeight: '600' }}>View All</Text>
              </TouchableOpacity>
            </View>

            {recipes.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                {recipes.map((item) => (
                  <RecipeCard key={item.id} recipe={item} />
                ))}
              </View>
            ) : (
              <View style={{ alignItems: 'center', marginTop: 50 }}>
                <Ionicons name="restaurant-outline" size={48} color={THEME.colors.border} />
                <Text style={{ color: THEME.colors.textDim, marginTop: 10 }}>No recipes found in this category.</Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </SafeScreen>

      {/* LOCATION SELECTOR MODAL */}
      <Modal
        visible={showLocationModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowLocationModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' }}>
          <Animated.View
            entering={FadeInDown}
            style={{
              backgroundColor: THEME.colors.surface,
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              padding: 25,
              maxHeight: '80%'
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
              <Text style={{ color: 'white', fontSize: 24, fontWeight: '800' }}>Select Discovery Area</Text>
              <TouchableOpacity onPress={() => setShowLocationModal(false)}>
                <Ionicons name="close" size={28} color={THEME.colors.textDim} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* GLOBAL OPTION */}
              <TouchableOpacity
                onPress={() => handleSelectLocation({ type: 'global', name: 'Global' })}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: locationConfig.type === 'global' ? THEME.colors.secondary : 'rgba(255,255,255,0.05)',
                  padding: 20,
                  borderRadius: 20,
                  marginBottom: 15
                }}
              >
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 15 }}>
                  <Ionicons name="globe-outline" size={24} color={locationConfig.type === 'global' ? THEME.colors.background : THEME.colors.secondary} />
                </View>
                <View>
                  <Text style={{ color: locationConfig.type === 'global' ? THEME.colors.background : 'white', fontWeight: '800', fontSize: 16 }}>International Discovery</Text>
                  <Text style={{ color: locationConfig.type === 'global' ? THEME.colors.background : THEME.colors.textDim, fontSize: 12 }}>Recipes from all over the world</Text>
                </View>
              </TouchableOpacity>

              {/* AUTOMATIC LOCATION */}
              <TouchableOpacity
                onPress={async () => {
                  const { status } = await Location.requestForegroundPermissionsAsync();
                  if (status === 'granted') {
                    try {
                      let loc = await Location.getLastKnownPositionAsync({});
                      if (!loc) {
                        loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
                      }
                      const [addr] = await Location.reverseGeocodeAsync({
                        latitude: loc.coords.latitude,
                        longitude: loc.coords.longitude
                      });
                      if (addr && addr.country) {
                        handleSelectLocation({ type: 'country', name: addr.country, state: addr.region });
                      } else {
                        handleSelectLocation({ type: 'global', name: 'Global' });
                      }
                    } catch (locationError) {
                      console.error("Location fetch failed:", locationError);
                      // Fallback gracefully on timeout
                      handleSelectLocation({ type: 'global', name: 'Global' });
                      if (Platform.OS !== 'web') {
                        Alert.alert("Location Unavailable", "We couldn't get your location within the time limit. Defaulting to Global Discovery.");
                      }
                    }
                  } else {
                    Platform.OS === 'web' ? alert("Permission Denied: We need location access to find recipes near you.") : Alert.alert("Permission Denied", "We need location access to find recipes near you.");
                  }
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  padding: 20,
                  borderRadius: 20,
                  marginBottom: 30,
                  borderWidth: 1,
                  borderColor: THEME.colors.secondary
                }}
              >
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(242, 185, 13, 0.1)', alignItems: 'center', justifyContent: 'center', marginRight: 15 }}>
                  <Ionicons name="location" size={24} color={THEME.colors.secondary} />
                </View>
                <View>
                  <Text style={{ color: 'white', fontWeight: '800', fontSize: 16 }}>Use Current Location</Text>
                  <Text style={{ color: THEME.colors.textDim, fontSize: 12 }}>Auto-detect country and state</Text>
                </View>
              </TouchableOpacity>

              <Text style={{ color: THEME.colors.secondary, fontWeight: '800', fontSize: 12, letterSpacing: 1.5, marginBottom: 15 }}>BROWSE BY COUNTRY</Text>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                {Object.keys(CUISINE_MAPPING).slice(0, 12).map((country) => (
                  <TouchableOpacity
                    key={country}
                    onPress={() => handleSelectLocation({ type: 'country', name: country })}
                    style={{
                      width: '48%',
                      backgroundColor: (locationConfig.type === 'country' && locationConfig.name === country) ? THEME.colors.secondary : 'rgba(255,255,255,0.05)',
                      padding: 15,
                      borderRadius: 15,
                      marginBottom: 10,
                      alignItems: 'center'
                    }}
                  >
                    <Text style={{
                      color: (locationConfig.type === 'country' && locationConfig.name === country) ? THEME.colors.background : 'white',
                      fontWeight: '700',
                      fontSize: 14
                    }}>{country}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={{ color: THEME.colors.secondary, fontWeight: '800', fontSize: 12, letterSpacing: 1.5, marginTop: 20, marginBottom: 15 }}>BROWSE BY STATE (INDIA)</Text>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingBottom: 40 }}>
                {INDIAN_STATES.map((state) => (
                  <TouchableOpacity
                    key={state}
                    onPress={() => handleSelectLocation({ type: 'state', name: state, country: 'India' })}
                    style={{
                      width: '48%',
                      backgroundColor: (locationConfig.type === 'state' && locationConfig.name === state) ? THEME.colors.secondary : 'rgba(255,255,255,0.05)',
                      padding: 12,
                      borderRadius: 12,
                      marginBottom: 8,
                      alignItems: 'center'
                    }}
                  >
                    <Text style={{
                      color: (locationConfig.type === 'state' && locationConfig.name === state) ? THEME.colors.background : 'white',
                      fontWeight: '600',
                      fontSize: 12
                    }} numberOfLines={1}>{state}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>

      {/* KIDS AGE SELECTOR MODAL */}
      <Modal
        visible={showKidsModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowKidsModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Animated.View
            entering={FadeInDown}
            style={{
              backgroundColor: THEME.colors.surface,
              borderRadius: 30,
              padding: 30,
              width: '100%',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.1)'
            }}
          >
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(242, 185, 13, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 }}>
              <Ionicons name="happy-outline" size={40} color={THEME.colors.secondary} />
            </View>
            <Text style={{ color: 'white', fontSize: 24, fontWeight: '800', marginBottom: 10, textAlign: 'center' }}>Who is cooking?</Text>
            <Text style={{ color: THEME.colors.textDim, fontSize: 14, textAlign: 'center', marginBottom: 30 }}>
              Select the age group to find the perfect recipes and difficulty levels.
            </Text>

            <TouchableOpacity
              onPress={() => handleKidsAgeSelect('below12')}
              style={{
                width: '100%',
                backgroundColor: 'rgba(242, 185, 13, 0.15)',
                padding: 20,
                borderRadius: 20,
                marginBottom: 15,
                borderWidth: 1,
                borderColor: THEME.colors.secondary,
                flexDirection: 'row',
                alignItems: 'center'
              }}
            >
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: THEME.colors.secondary, justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
                <Ionicons name="color-palette-outline" size={24} color={THEME.colors.background} />
              </View>
              <View>
                <Text style={{ color: 'white', fontWeight: '800', fontSize: 18 }}>Below 12 Years</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>Fun, easy, and kid-friendly meals</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleKidsAgeSelect('above14')}
              style={{
                width: '100%',
                backgroundColor: 'rgba(255,255,255,0.05)',
                padding: 20,
                borderRadius: 20,
                marginBottom: 20,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.1)',
                flexDirection: 'row',
                alignItems: 'center'
              }}
            >
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 15 }}>
                <Ionicons name="restaurant-outline" size={24} color="white" />
              </View>
              <View>
                <Text style={{ color: 'white', fontWeight: '800', fontSize: 18 }}>Above 14 Years</Text>
                <Text style={{ color: THEME.colors.textDim, fontSize: 12 }}>Explore all recipes and techniques</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowKidsModal(false)} style={{ padding: 10 }}>
              <Text style={{ color: THEME.colors.textDim, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>

    </View>
  );
};

export default HomeScreen;
