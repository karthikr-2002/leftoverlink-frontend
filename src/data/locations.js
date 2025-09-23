// Predefined locations near Chalakudi and Angamaly
// Restaurant location: 10.231380, 76.408872 (Hostel Canteen)

export const predefinedLocations = [
  {
    id: 1,
    name: "Chalakudi Railway Station",
    area: "Chalakudi",
    latitude: 10.3067,
    longitude: 76.3375,
    distance: "~8 km from restaurant (₹40 delivery)"
  },
  {
    id: 2,
    name: "Chalakudi Bus Stand",
    area: "Chalakudi",
    latitude: 10.3083,
    longitude: 76.3389,
    distance: "~8 km from restaurant (₹40 delivery)"
  },
  {
    id: 3,
    name: "Chalakudi Market",
    area: "Chalakudi",
    latitude: 10.3100,
    longitude: 76.3400,
    distance: "~8 km from restaurant (₹40 delivery)"
  },
  {
    id: 4,
    name: "Chalakudi Medical College",
    area: "Chalakudi",
    latitude: 10.3150,
    longitude: 76.3450,
    distance: "~8 km from restaurant (₹40 delivery)"
  },
  {
    id: 5,
    name: "Angamaly Railway Station",
    area: "Angamaly",
    latitude: 10.1967,
    longitude: 76.4056,
    distance: "~4 km from restaurant (₹20 delivery)"
  },
  {
    id: 6,
    name: "Angamaly Bus Stand",
    area: "Angamaly",
    latitude: 10.2000,
    longitude: 76.4100,
    distance: "~4 km from restaurant (₹20 delivery)"
  },
  {
    id: 7,
    name: "Angamaly Market",
    area: "Angamaly",
    latitude: 10.2050,
    longitude: 76.4150,
    distance: "~4 km from restaurant (₹20 delivery)"
  },
  {
    id: 8,
    name: "Angamaly Medical College",
    area: "Angamaly",
    latitude: 10.2100,
    longitude: 76.4200,
    distance: "~4 km from restaurant (₹20 delivery)"
  },
  {
    id: 9,
    name: "Cochin International Airport",
    area: "Nedumbassery",
    latitude: 10.1520,
    longitude: 76.4019,
    distance: "~9 km from restaurant (₹45 delivery)"
  },
  {
    id: 10,
    name: "Aluva Railway Station",
    area: "Aluva",
    latitude: 10.1089,
    longitude: 76.3517,
    distance: "~15 km from restaurant (₹75 delivery)"
  },
  {
    id: 11,
    name: "Aluva Bus Stand",
    area: "Aluva",
    latitude: 10.1100,
    longitude: 76.3550,
    distance: "~15 km from restaurant (₹75 delivery)"
  },
  {
    id: 12,
    name: "Perumbavoor Bus Stand",
    area: "Perumbavoor",
    latitude: 10.1167,
    longitude: 76.4667,
    distance: "~12 km from restaurant (₹60 delivery)"
  },
  {
    id: 13,
    name: "Kothamangalam Bus Stand",
    area: "Kothamangalam",
    latitude: 10.0667,
    longitude: 76.6333,
    distance: "~25 km from restaurant (₹125 delivery)"
  },
  {
    id: 14,
    name: "Muvattupuzha Bus Stand",
    area: "Muvattupuzha",
    latitude: 10.1000,
    longitude: 76.5833,
    distance: "~20 km from restaurant (₹100 delivery)"
  },
  {
    id: 15,
    name: "Kochi Metro - Aluva Station",
    area: "Aluva",
    latitude: 10.1089,
    longitude: 76.3517,
    distance: "~15 km from restaurant (₹75 delivery)"
  }
];

// Function to calculate approximate distance (for display purposes)
export const calculateApproximateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
};

// Restaurant coordinates
export const RESTAURANT_COORDINATES = {
  latitude: 10.231380,
  longitude: 76.408872
};
