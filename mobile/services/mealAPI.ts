import { supabase } from "../lib/supabase";

const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

export const NUTRITION_MAPPING: Record<string, string[]> = {
    'Breakfast': ['Breakfast', 'Egg', 'Pancakes'],
    'Lunch': ['Chicken', 'Beef', 'Salad', 'Pasta'],
    'Dinner': ['Salmon', 'Steak', 'Rice', 'Stew'],
    'Snacks': ['Sides', 'Starter', 'Appetizer'],
    'Desserts': ['Dessert', 'Cake', 'Chocolate'],
    'Nutrition': ['Salad', 'Vegetarian', 'Vegan', 'Chicken Breast', 'Protein', 'Leafy', 'Diet'],
    'Kids': ['Pancake', 'Macaroni', 'Cheese', 'Nugget', 'Pizza', 'Burger', 'Fries', 'Muffin', 'Cookie', 'Fruit', 'Smoothie', 'Oatmeal']
};

export interface Meal {
    id: string;
    title: string;
    description: string;
    image: string;
    cookTime: string;
    servings: number;
    category: string;
    area?: string;
    ingredients: string[];
    instructions: string[];
    isCommunity?: boolean;
    videoUrl?: string;
    originalData?: any;
}

export const MealAPI = {
    // search meal by name
    searchMealsByName: async (query: string): Promise<any[]> => {
        try {
            const response = await fetch(`${BASE_URL}/search.php?s=${encodeURIComponent(query)}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error("Error searching meals by name:", error);
            return [];
        }
    },

    // search community recipes from Supabase
    searchCommunityRecipes: async (query: string): Promise<Meal[]> => {
        try {
            const { data, error } = await supabase
                .from('recipes')
                .select('*')
                .ilike('title', `%${query}%`);

            if (error) throw error;
            return (data || []).map(recipe => MealAPI.transformCommunityRecipe(recipe));
        } catch (error) {
            console.error("Error searching community recipes:", error);
            return [];
        }
    },

    // Hybrid Search: Combines API results (name, ingredient, category) and Community results
    hybridSearch: async (query: string): Promise<Meal[]> => {
        if (!query || query.trim() === '') return [];

        // 1. Search Community Supabase DB by title
        const communityResultsPromise = MealAPI.searchCommunityRecipes(query);

        // 2. Search TheMealDB (Name)
        const nameResultsPromise = MealAPI.searchMealsByName(query);

        // 3. Search TheMealDB (Ingredient)
        const ingredientResultsPromise = MealAPI.filterByIngredient(query);

        // 4. Search TheMealDB (Category - mapping included)
        const categoryResultsPromise = MealAPI.filterByCategory(query);

        // 5. Search TheMealDB (Area)
        const areaResultsPromise = MealAPI.filterByArea(query);

        const [communityResults, nameResults, ingredientResults, categoryResults, areaResults] = await Promise.all([
            communityResultsPromise,
            nameResultsPromise,
            ingredientResultsPromise,
            categoryResultsPromise,
            areaResultsPromise
        ]);

        // Combine all TheMealDB results and remove duplicates by ID
        const allApiMeals = [...nameResults, ...ingredientResults, ...categoryResults, ...areaResults];
        const uniqueApiMealsMap = new Map();

        allApiMeals.forEach(meal => {
            if (meal && meal.idMeal && !uniqueApiMealsMap.has(meal.idMeal)) {
                uniqueApiMealsMap.set(meal.idMeal, meal);
            }
        });

        // Transform unique TheMealDB results
        const transformedApi = Array.from(uniqueApiMealsMap.values())
            .map(meal => MealAPI.transformMealData(meal))
            .filter(meal => meal !== null) as Meal[];

        // Mix results, prioritizing exact community matches
        return [...communityResults, ...transformedApi].slice(0, 30);
    },

    // lookup full meal details by id
    getMealById: async (id: string): Promise<any | null> => {
        // Check if it's a UUID (Community Recipe)
        if (id.length > 15) {
            try {
                const { data, error } = await supabase
                    .from('recipes')
                    .select('*')
                    .eq('id', id)
                    .single();
                if (error) throw error;
                return data;
            } catch (error) {
                console.error("Error getting community meal by id:", error);
                return null;
            }
        }

        // Otherwise use TheMealDB
        try {
            const response = await fetch(`${BASE_URL}/lookup.php?i=${id}`);
            const data = await response.json();
            return data.meals ? data.meals[0] : null;
        } catch (error) {
            console.error("Error getting meal by id:", error);
            return null;
        }
    },

    // lookup a single random meal
    getRandomMeal: async (): Promise<any | null> => {
        try {
            const response = await fetch(`${BASE_URL}/random.php`);
            const data = await response.json();
            return data.meals ? data.meals[0] : null;
        } catch (error) {
            console.error("Error getting random meal:", error);
            return null;
        }
    },

    // get multiple random meals
    getRandomMeals: async (count = 6): Promise<any[]> => {
        try {
            const promises = Array(count)
                .fill(null)
                .map(() => MealAPI.getRandomMeal());
            const meals = await Promise.all(promises);
            return meals.filter((meal) => meal !== null);
        } catch (error) {
            console.error("Error getting random meals:", error);
            return [];
        }
    },

    // list all meal categories
    getCategories: async (): Promise<any[]> => {
        try {
            const response = await fetch(`${BASE_URL}/categories.php`);
            const data = await response.json();
            return data.categories || [];
        } catch (error) {
            console.error("Error getting categories:", error);
            return [];
        }
    },

    // filter by main ingredient
    filterByIngredient: async (ingredient: string): Promise<any[]> => {
        try {
            const response = await fetch(`${BASE_URL}/filter.php?i=${encodeURIComponent(ingredient)}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error("Error filtering by ingredient:", error);
            return [];
        }
    },

    // filter by category (Enhanced for Nutrition)
    filterByCategory: async (category: string): Promise<any[]> => {
        try {
            // Check if it's a nutrition category that needs mapping
            if (NUTRITION_MAPPING[category]) {
                const keywords = NUTRITION_MAPPING[category];
                const results = await Promise.all(
                    keywords.map(kw => MealAPI.searchMealsByName(kw))
                );
                // Flatten and remove duplicates by idMeal
                const flatResults = results.flat();
                const uniqueResults = Array.from(new Map(flatResults.map(item => [item.idMeal, item])).values());
                return uniqueResults;
            }

            const response = await fetch(`${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error("Error filtering by category:", error);
            return [];
        }
    },

    // filter by area
    filterByArea: async (area: string): Promise<any[]> => {
        try {
            const response = await fetch(`${BASE_URL}/filter.php?a=${encodeURIComponent(area)}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error("Error filtering by area:", error);
            return [];
        }
    },

    // transform TheMealDB meal data to our app format
    transformMealData: (meal: any): Meal | null => {
        if (!meal) return null;
        if (meal.id) return MealAPI.transformCommunityRecipe(meal); // Already transformed or from Supabase

        // extract ingredients from the meal object
        const ingredients: string[] = [];
        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            if (ingredient && ingredient.trim()) {
                const measureText = measure && measure.trim() ? `${measure.trim()} ` : "";
                ingredients.push(`${measureText}${ingredient.trim()}`);
            }
        }

        // extract instructions
        const instructions = meal.strInstructions
            ? meal.strInstructions.split(/\r?\n/).filter((step: string) => step.trim())
            : [];

        return {
            id: meal.idMeal,
            title: meal.strMeal,
            description: meal.strInstructions
                ? meal.strInstructions.substring(0, 120) + "..."
                : "Delicious meal from CulinaShare",
            image: meal.strMealThumb,
            cookTime: "30 minutes",
            servings: 4,
            category: meal.strCategory || "Main Course",
            area: meal.strArea,
            ingredients,
            instructions,
            isCommunity: false,
            originalData: meal,
        };
    },

    // transform Supabase recipe data to our app format
    transformCommunityRecipe: (recipe: any): Meal => {
        return {
            id: recipe.id,
            title: recipe.title,
            description: recipe.description || "Community-shared recipe on CulinaShare",
            image: recipe.image || "https://images.unsplash.com/photo-1495193444523-14a1f9e573f3?q=80&w=800&auto=format&fit=crop",
            cookTime: recipe.cook_time || "45 minutes",
            servings: recipe.servings || 4,
            category: recipe.category || "Community",
            area: recipe.area || "Global",
            ingredients: recipe.ingredients || [],
            instructions: recipe.instructions || [],
            isCommunity: true,
            videoUrl: recipe.video_url || undefined,
            originalData: recipe
        };
    }
};
