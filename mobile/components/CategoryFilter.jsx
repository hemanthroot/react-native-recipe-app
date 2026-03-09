import { View, Text, TouchableOpacity, ScrollView, Image, Platform } from "react-native";
import { THEME } from "../constants/PremiumStyles";

export default function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <View style={{ marginTop: 10 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20 }}
      >
        {categories.map((category) => {
          const isSelected = selectedCategory === category.name;
          return (
            <TouchableOpacity
              key={category.id}
              style={{
                backgroundColor: isSelected ? THEME.colors.secondary : THEME.colors.surface,
                paddingHorizontal: 20,
                paddingVertical: 10,
                borderRadius: 25,
                marginRight: 10,
                borderWidth: 1,
                borderColor: isSelected ? THEME.colors.secondary : THEME.colors.border,
                flexDirection: 'row',
                alignItems: 'center'
              }}
              onPress={() => onSelectCategory(category.name)}
              activeOpacity={0.8}
            >
              <Image
                source={{ uri: category.image }}
                style={{ width: 24, height: 24, borderRadius: 12, marginRight: 8 }}
                resizeMode="cover"
              />
              <Text
                style={{
                  color: isSelected ? THEME.colors.background : THEME.colors.text,
                  fontWeight: '700',
                  fontSize: 14,
                  letterSpacing: 0.5
                }}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
