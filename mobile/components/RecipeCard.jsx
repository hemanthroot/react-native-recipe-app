import { View, Text, TouchableOpacity, Image, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { THEME } from "../constants/PremiumStyles";

export default function RecipeCard({ recipe }) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={{
        width: '48%',
        backgroundColor: THEME.colors.surface,
        borderRadius: 20,
        marginBottom: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: THEME.colors.border,
      }}
      onPress={() => router.push(`/recipe/${recipe.id}`)}
      activeOpacity={0.9}
    >
      <View style={{ height: 150 }}>
        <Image
          source={{ uri: recipe.image }}
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
        />
        <View style={{
          position: 'absolute',
          top: 10,
          right: 10,
          backgroundColor: 'rgba(2, 44, 34, 0.8)',
          padding: 5,
          borderRadius: 8
        }}>
          <Ionicons name="heart-outline" size={16} color={THEME.colors.secondary} />
        </View>

        {recipe.isCommunity && (
          <View style={{
            position: 'absolute',
            bottom: 10,
            left: 10,
            backgroundColor: THEME.colors.secondary,
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 6
          }}>
            <Text style={{ color: THEME.colors.background, fontSize: 10, fontWeight: '800' }}>COMMUNITY</Text>
          </View>
        )}
      </View>

      <View style={{ padding: 12 }}>
        <Text style={{
          color: 'white',
          fontSize: 16,
          fontWeight: '700',
          fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif'
        }} numberOfLines={1}>
          {recipe.title}
        </Text>

        <View style={{ flexDirection: 'row', marginTop: 8, alignItems: 'center' }}>
          <Ionicons name="time-outline" size={14} color={THEME.colors.secondary} style={{ marginRight: 5 }} />
          <Text style={{ color: THEME.colors.textDim, fontSize: 12 }}>{recipe.cookTime}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
