/**
 * Maps country codes or names to TheMealDB's supported culinary areas.
 */
export const CUISINE_MAPPING: Record<string, string> = {
    // North America
    'United States': 'American',
    'USA': 'American',
    'Canada': 'Canadian',
    'Mexico': 'Mexican',

    // Europe
    'United Kingdom': 'British',
    'UK': 'British',
    'Great Britain': 'British',
    'France': 'French',
    'Italy': 'Italian',
    'Greece': 'Greek',
    'Spain': 'Spanish',
    'Netherlands': 'Dutch',
    'Ireland': 'Irish',
    'Croatia': 'Croatian',
    'Poland': 'Polish',
    'Portugal': 'Portuguese',
    'Russia': 'Russian',
    'Turkey': 'Turkish',

    // Asia
    'China': 'Chinese',
    'India': 'Indian',
    'Japan': 'Japanese',
    'Thailand': 'Thai',
    'Vietnam': 'Vietnamese',
    'Malaysia': 'Malaysian',

    // Africa
    'Egypt': 'Egyptian',
    'Kenya': 'Kenyan',
    'Tunisia': 'Tunisian',
    'Morocco': 'Moroccan',

    // Others
    'Jamaica': 'Jamaican',
};

export const INDIAN_STATES = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

export const getCuisineByCountry = (country: string | null): string => {
    if (!country) return 'American'; // Default fallback
    return CUISINE_MAPPING[country] || 'American';
};
