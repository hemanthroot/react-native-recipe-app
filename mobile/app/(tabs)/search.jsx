import { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, Image, StatusBar, Platform } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MealAPI } from "../../services/mealAPI";
import { useDebounce } from "../../hooks/useDebounce";
import { Ionicons } from "@expo/vector-icons";
import RecipeCard from "../../components/RecipeCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import { premiumStyles, THEME } from "../../constants/PremiumStyles";

const SearchScreen = () => {
  const router = useRouter();
  const { filter } = useLocalSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const performSearch = async (query) => {
    try {
      setLoading(true);
      const results = await MealAPI.hybridSearch(query);
      setRecipes(results);
    } catch (error) {
      console.error("Error performing hybrid search:", error);
      setRecipes([]);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    if (filter === 'community' && !searchQuery) {
      const loadAllCommunity = async () => {
        setLoading(true);
        try {
          const results = await MealAPI.searchCommunityRecipes("");
          setRecipes(results);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
          setInitialLoading(false);
        }
      };
      loadAllCommunity();
    } else {
      performSearch(debouncedSearchQuery);
    }
  }, [debouncedSearchQuery, filter]);

  if (initialLoading) return <LoadingSpinner message="Opening the master discovery..." />;

  return (
    <View style={premiumStyles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER & SEARCH BAR */}
      <View style={{
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: THEME.colors.background,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(242, 185, 13, 0.1)'
      }}>
        <TouchableOpacity
          onPress={() => router.push('/')}
          style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}
          activeOpacity={0.7}
        >
          <Image
            source={require("../../assets/images/logo.png")}
            style={{ width: 36, height: 36, marginRight: 10 }}
            resizeMode="contain"
          />
          <Text style={[premiumStyles.title, { fontSize: 24, marginBottom: 0 }]}>CulinaShare</Text>
        </TouchableOpacity>

        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: THEME.colors.surface,
          borderRadius: 16,
          paddingHorizontal: 15,
          borderWidth: 1,
          borderColor: THEME.colors.border,
          height: 54
        }}>
          <Ionicons name="search" size={20} color={THEME.colors.secondary} />
          <TextInput
            style={{
              flex: 1,
              color: 'white',
              marginLeft: 10,
              fontSize: 16,
              fontWeight: '500'
            }}
            placeholder="Search recipes, ingredients..."
            placeholderTextColor={THEME.colors.textDim}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color={THEME.colors.textDim} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 20,
          marginBottom: 15
        }}>
          <Text style={{
            color: THEME.colors.text,
            fontSize: 18,
            fontWeight: '700',
            fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif'
          }}>
            {searchQuery ? `Results for "${searchQuery}"` : "Cinematic Suggestions"}
          </Text>
          <Text style={{ color: THEME.colors.secondary, fontSize: 12, fontWeight: '700' }}>{recipes.length} FOUND</Text>
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <LoadingSpinner message="Searching master database..." size="small" />
          </View>
        ) : (
          <FlatList
            data={recipes}
            renderItem={({ item }) => <RecipeCard recipe={item} />}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 20 }}
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={<NoResultsFound />}
          />
        )}
      </View>
    </View>
  );
};

function NoResultsFound() {
  return (
    <View style={{ alignItems: 'center', marginTop: 80 }}>
      <Ionicons name="search-outline" size={64} color={THEME.colors.textDim} />
      <Text style={{ color: 'white', fontSize: 18, fontWeight: '700', marginTop: 15 }}>No results in the archive</Text>
      <Text style={{ color: THEME.colors.textDim, fontSize: 14, marginTop: 10, textAlign: 'center' }}>
        Try refining your quest with broader ingredients or terms.
      </Text>
    </View>
  );
}

export default SearchScreen;
