import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Platform, Alert, ActivityIndicator, Image } from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { premiumStyles, THEME } from "../../constants/PremiumStyles";
import SafeScreen from "../../components/SafeScreen";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";
import { CUISINE_MAPPING } from "../../utils/locationMapping";

export default function UploadRecipeScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [ingredients, setIngredients] = useState("");
    const [instructions, setInstructions] = useState("");
    const [category, setCategory] = useState("");
    const [area, setArea] = useState("");
    const [cookTime, setCookTime] = useState("");
    const [servings, setServings] = useState("4");
    const [videoUri, setVideoUri] = useState(null);

    const pickVideo = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['video'],
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            setVideoUri(result.assets[0].uri);
        }
    };

    const uploadVideo = async (uri) => {
        try {
            const ext = uri.substring(uri.lastIndexOf(".") + 1) || "mp4";
            const fileName = `${user.id}_${Date.now()}.${ext}`;
            const filePath = `videos/${fileName}`;

            let formData;
            if (Platform.OS === 'web') {
                // For web, use fetch to get Blob
                const response = await fetch(uri);
                formData = await response.blob();
            } else {
                // For mobile, formData is passed
                formData = new FormData();
                formData.append('file', {
                    uri,
                    name: fileName,
                    type: `video/${ext}`
                });
            }

            const { data, error } = await supabase.storage
                .from('recipe_media')
                .upload(filePath, formData, {
                    cacheControl: '3600',
                    upsert: false,
                    contentType: `video/${ext}`
                });

            if (error) throw error;

            const { data: publicUrlData } = supabase.storage
                .from('recipe_media')
                .getPublicUrl(filePath);

            return publicUrlData.publicUrl;
        } catch (error) {
            console.error("Upload video error:", error);
            throw error;
        }
    };

    const handleSubmit = async () => {
        if (!title || !ingredients || !instructions || !videoUri) {
            Platform.OS === 'web'
                ? alert("Please fill in the title, ingredients, instructions, and select a video.")
                : Alert.alert("Required Fields", "Please fill in the title, ingredients, instructions, and select a video.");
            return;
        }

        try {
            setLoading(true);

            // 1. Upload the video first
            const publicVideoUrl = await uploadVideo(videoUri);

            // 2. Format ingredients and instructions into arrays
            const ingredientsArray = ingredients.split(',').map(i => i.trim()).filter(i => i);
            const instructionsArray = instructions.split('\n').map(i => i.trim()).filter(i => i);

            // 3. Save the recipe data in the database
            const newRecipe = {
                user_id: user.id,
                title,
                description,
                ingredients: ingredientsArray,
                instructions: instructionsArray,
                category: category || 'Community',
                area: area || 'Global',
                cook_time: cookTime || '30 mins',
                servings: parseInt(servings) || 4,
                video_url: publicVideoUrl,
                image: "https://images.unsplash.com/photo-1495193444523-14a1f9e573f3?q=80&w=800&auto=format&fit=crop" // Default placeholder image
            };

            const { error } = await supabase
                .from('recipes')
                .insert([newRecipe]);

            if (error) throw error;

            if (Platform.OS === 'web') {
                alert("Recipe uploaded successfully!");
            } else {
                Alert.alert("Success", "Your recipe has been uploaded successfully!");
            }

            // Navigate back to Library/Favorites or Home
            router.push('/favorites');

            // Reset Form
            setTitle("");
            setDescription("");
            setIngredients("");
            setInstructions("");
            setCategory("");
            setArea("");
            setCookTime("");
            setServings("4");
            setVideoUri(null);

        } catch (error) {
            console.error(error);
            const msg = error.message || "Something went wrong while uploading your recipe.";
            Platform.OS === 'web' ? alert(msg) : Alert.alert("Upload Failed", msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={premiumStyles.container}>
            <SafeScreen>
                <View style={{
                    paddingTop: Platform.OS === 'ios' ? 20 : 10,
                    paddingHorizontal: 20,
                    paddingBottom: 15,
                    borderBottomWidth: 1,
                    borderBottomColor: 'rgba(255,255,255,0.05)'
                }}>
                    <Text style={[premiumStyles.title, { fontSize: 28, marginBottom: 5 }]}>Share a Recipe</Text>
                    <Text style={{ color: THEME.colors.textDim, fontSize: 14 }}>Upload a video and share your culinary masterpiece.</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
                    <Animated.View entering={FadeInDown.duration(800)}>

                        {/* Video Picker */}
                        <Text style={{ color: 'white', fontWeight: '700', marginBottom: 10 }}>Recipe Video *</Text>
                        <TouchableOpacity
                            onPress={pickVideo}
                            style={{
                                width: '100%',
                                height: 200,
                                backgroundColor: THEME.colors.surface,
                                borderRadius: 16,
                                borderWidth: 1,
                                borderColor: videoUri ? THEME.colors.secondary : THEME.colors.border,
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                                marginBottom: 25,
                                borderStyle: videoUri ? 'solid' : 'dashed'
                            }}
                        >
                            {videoUri ? (
                                <View style={{ alignItems: 'center' }}>
                                    <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', marginBottom: 10 }}>
                                        <Ionicons name="play-circle" size={40} color={THEME.colors.secondary} />
                                    </View>
                                    <Text style={{ color: THEME.colors.secondary, fontWeight: '600' }}>Video Selected</Text>
                                    <Text style={{ color: THEME.colors.textDim, fontSize: 12, marginTop: 5 }}>Tap to change</Text>
                                </View>
                            ) : (
                                <View style={{ alignItems: 'center' }}>
                                    <Ionicons name="videocam-outline" size={48} color={THEME.colors.textDim} />
                                    <Text style={{ color: THEME.colors.textDim, marginTop: 10 }}>Tap to upload a video</Text>
                                </View>
                            )}
                        </TouchableOpacity>

                        {/* Title */}
                        <Text style={{ color: 'white', fontWeight: '700', marginBottom: 5 }}>Recipe Title *</Text>
                        <TextInput
                            style={premiumStyles.input}
                            placeholder="e.g. Authentic Margherita Pizza"
                            placeholderTextColor={THEME.colors.textDim}
                            value={title}
                            onChangeText={setTitle}
                        />

                        {/* Description */}
                        <Text style={{ color: 'white', fontWeight: '700', marginTop: 15, marginBottom: 5 }}>Description</Text>
                        <TextInput
                            style={[premiumStyles.input, { height: 80, textAlignVertical: 'top' }]}
                            placeholder="Tell us about this recipe..."
                            placeholderTextColor={THEME.colors.textDim}
                            value={description}
                            onChangeText={setDescription}
                            multiline
                        />

                        {/* Row 1: Category & Area */}
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 }}>
                            <View style={{ flex: 1, marginRight: 10 }}>
                                <Text style={{ color: 'white', fontWeight: '700', marginBottom: 5 }}>Category</Text>
                                <TextInput
                                    style={premiumStyles.input}
                                    placeholder="e.g. Dinner"
                                    placeholderTextColor={THEME.colors.textDim}
                                    value={category}
                                    onChangeText={setCategory}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: 10 }}>
                                <Text style={{ color: 'white', fontWeight: '700', marginBottom: 5 }}>Location/Cuisine</Text>
                                <TextInput
                                    style={premiumStyles.input}
                                    placeholder="e.g. Italian"
                                    placeholderTextColor={THEME.colors.textDim}
                                    value={area}
                                    onChangeText={setArea}
                                />
                            </View>
                        </View>

                        {/* Row 2: Cook Time & Servings */}
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 }}>
                            <View style={{ flex: 1, marginRight: 10 }}>
                                <Text style={{ color: 'white', fontWeight: '700', marginBottom: 5 }}>Cook Time</Text>
                                <TextInput
                                    style={premiumStyles.input}
                                    placeholder="e.g. 45 mins"
                                    placeholderTextColor={THEME.colors.textDim}
                                    value={cookTime}
                                    onChangeText={setCookTime}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: 10 }}>
                                <Text style={{ color: 'white', fontWeight: '700', marginBottom: 5 }}>Servings</Text>
                                <TextInput
                                    style={premiumStyles.input}
                                    placeholder="e.g. 4"
                                    keyboardType="numeric"
                                    placeholderTextColor={THEME.colors.textDim}
                                    value={servings}
                                    onChangeText={setServings}
                                />
                            </View>
                        </View>

                        {/* Ingredients */}
                        <Text style={{ color: 'white', fontWeight: '700', marginTop: 15, marginBottom: 5 }}>Ingredients *</Text>
                        <TextInput
                            style={[premiumStyles.input, { height: 100, textAlignVertical: 'top' }]}
                            placeholder="Comma separated (e.g. 2 cups flour, 1 tsp salt, 2 eggs)"
                            placeholderTextColor={THEME.colors.textDim}
                            value={ingredients}
                            onChangeText={setIngredients}
                            multiline
                        />

                        {/* Instructions */}
                        <Text style={{ color: 'white', fontWeight: '700', marginTop: 15, marginBottom: 5 }}>Step-by-Step Instructions *</Text>
                        <TextInput
                            style={[premiumStyles.input, { height: 120, textAlignVertical: 'top' }]}
                            placeholder="Type each step on a new line"
                            placeholderTextColor={THEME.colors.textDim}
                            value={instructions}
                            onChangeText={setInstructions}
                            multiline
                        />

                        {/* Submit Button */}
                        <TouchableOpacity
                            onPress={handleSubmit}
                            disabled={loading}
                            activeOpacity={0.8}
                            style={{
                                marginTop: 30,
                                borderRadius: 16,
                                overflow: 'hidden'
                            }}
                        >
                            <LinearGradient
                                colors={loading ? ['#555', '#444'] : [THEME.colors.secondary, '#d4a007']}
                                style={{
                                    paddingVertical: 18,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexDirection: 'row'
                                }}
                            >
                                {loading ? (
                                    <ActivityIndicator size="small" color="#fff" style={{ marginRight: 10 }} />
                                ) : (
                                    <Ionicons name="cloud-upload" size={24} color={THEME.colors.background} style={{ marginRight: 10 }} />
                                )}
                                <Text style={{ color: THEME.colors.background, fontWeight: '800', fontSize: 18 }}>
                                    {loading ? 'Uploading Recipe...' : 'Publish Recipe'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>

                    </Animated.View>
                </ScrollView>
            </SafeScreen>
        </View>
    );
}
