import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { Card, Title, Paragraph, Button, Searchbar, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { foodAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const FoodListScreen = ({ navigation }) => {
  const [foods, setFoods] = useState([]);
  const [filteredFoods, setFilteredFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadFoods();
  }, []);

  useEffect(() => {
    filterFoods();
  }, [searchQuery, foods]);

  // Reload foods when screen comes into focus to update quantities
  useFocusEffect(
    React.useCallback(() => {
      loadFoods();
    }, [])
  );

  const loadFoods = async () => {
    try {
      setLoading(true);
      console.log('Loading foods from API...');
      const response = await foodAPI.getFoods();
      console.log('Foods loaded successfully:', response);
      
      // Add placeholder images to foods that don't have images
      const foodsWithImages = response.foods.map(food => ({
        ...food,
        image: food.image || `https://via.placeholder.com/300x200?text=${encodeURIComponent(food.name)}`
      }));
      
      setFoods(foodsWithImages);
    } catch (error) {
      console.error('Error loading foods:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load food items',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFoods();
    setRefreshing(false);
  };

  const filterFoods = () => {
    if (!searchQuery.trim()) {
      setFilteredFoods(foods);
    } else {
      const filtered = foods.filter(food =>
        food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        food.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredFoods(filtered);
    }
  };

  const renderFoodItem = ({ item }) => (
    <Card style={styles.foodCard} elevation={3}>
      <TouchableOpacity
        onPress={() => navigation.navigate('FoodDetail', { food: item })}
        activeOpacity={0.7}
      >
        <View style={styles.cardContent}>
          <Image source={{ uri: item.image }} style={styles.foodImage} />
          <View style={styles.foodInfo}>
            <Title style={styles.foodName}>{item.name}</Title>
            <Paragraph style={styles.foodDescription} numberOfLines={2}>
              {item.description}
            </Paragraph>
            <View style={styles.foodFooter}>
              <Text style={styles.foodPrice}>₹{parseFloat(item.price).toFixed(2)}</Text>
              <View style={styles.quantityContainer}>
                <Ionicons name="restaurant-outline" size={16} color="#666" />
                <Text style={styles.quantityText}>{item.quantity} left</Text>
              </View>
            </View>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('FoodDetail', { food: item })}
              style={styles.viewButton}
              contentStyle={styles.buttonContent}
            >
              View Details
            </Button>
          </View>
        </View>
      </TouchableOpacity>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading delicious food...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search food items..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
      />
      
      <FlatList
        data={filteredFoods}
        renderItem={renderFoodItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No food items found</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Check back later for new items'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchBar: {
    margin: 16,
    elevation: 2,
  },
  listContainer: {
    padding: 16,
    paddingTop: 0,
  },
  foodCard: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
  },
  foodImage: {
    width: 120,
    height: 120,
    resizeMode: 'cover',
  },
  foodInfo: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  foodName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  foodDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  foodFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  foodPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  viewButton: {
    borderRadius: 8,
  },
  buttonContent: {
    paddingVertical: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default FoodListScreen;
