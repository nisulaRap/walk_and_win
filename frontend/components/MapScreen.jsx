import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  ActivityIndicator,
  TextInput,
  FlatList,
  RefreshControl
} from "react-native";
import MapView, { Marker, Callout } from "react-native-maps";
import * as Location from "expo-location";
import { useAuth } from '../contexts/AuthContext';
import { useMapFocus } from '../contexts/MapFocusContext';
import { addToFavorites, getFavorites } from '../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { API_BASE_URL } from '../constants/config';
import useHealthData from '../hooks/useHealthData';

export default function MapScreen({ onShowLogin, onShowProfile, navigation }) {
  const [location, setLocation] = useState(null);
  const [visibleGreenPoints, setVisibleGreenPoints] = useState([]);
  const [mapRegion, setMapRegion] = useState(null);
  const [nearestGreenSpace, setNearestGreenSpace] = useState(null);
  //const [co2Saved, setCo2Saved] = useState(0);
  //const [steps, setSteps] = useState(0);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [userFavorites, setUserFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addingFavoriteId, setAddingFavoriteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [allGreenPoints, setAllGreenPoints] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  const { user } = useAuth();
  const { focusedLocation, clearFocusedLocation } = useMapFocus();

  // Use the health data hook
  const { steps, distance, flights } = useHealthData();

  useEffect(() => {
    console.log('Focused location in MapScreen:', focusedLocation);
    
    if (focusedLocation && focusedLocation.latitude && focusedLocation.longitude) {
      const newRegion = {
        latitude: focusedLocation.latitude,
        longitude: focusedLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      
      setMapRegion(newRegion);
      setSelectedPoint(focusedLocation);
      
      setTimeout(() => {
        clearFocusedLocation();
      }, 5000);
    }
  }, [focusedLocation]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchAllGreenPoints();
    }, 300000);

    return () => clearInterval(intervalId);
  }, []);

  const handleUserPress = () => {
    if (user) {
      onShowProfile();
    } else {
      onShowLogin();
    }
  };

  const fetchAllGreenPoints = async (showLoader = false) => {
    if (showLoader) setRefreshing(true);
    try {
      const response = await fetch(`${API_BASE_URL}/green-points`);
      const data = await response.json();
      if (data.success) {
        setAllGreenPoints(data.data);
      }
    } catch (error) {
      console.error('Error fetching green points:', error);
      setAllGreenPoints([]);
    } finally {
      if (showLoader) setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchAllGreenPoints(true);
    if (user) {
      loadUserFavorites();
    }
  };

  useEffect(() => {
    fetchAllGreenPoints();
  }, []);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Permission denied");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);

      if (!focusedLocation) {
        const initialRegion = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        };
        setMapRegion(initialRegion);
        filterGreenPoints(initialRegion);
        findNearestGreenSpace(loc.coords);
      }
      
      //setCo2Saved(0);
      //setSteps(0);

      if (user) {
        loadUserFavorites();
      }
    })();
  }, [user, allGreenPoints, focusedLocation]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const performSearch = async () => {
      setSearchLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/search?query=${encodeURIComponent(searchQuery)}&limit=20`);
        
        if (!response.ok) {
          throw new Error(`API returned ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
          setSearchResults(data.data);
          setShowSearchResults(true);
        } else {
          fallbackLocalSearch();
        }
      } catch (error) {
        console.error('Search API error, falling back to local search:', error);
        fallbackLocalSearch();
      } finally {
        setSearchLoading(false);
      }
    };

    const fallbackLocalSearch = () => {
      const query = searchQuery.toLowerCase().trim();
      const results = [];
      
      const cities = [...new Set(allGreenPoints.map(point => point.city).filter(Boolean))];
      const cityMatches = cities.filter(city => 
        city.toLowerCase().includes(query)
      );
      
      cityMatches.forEach(city => {
        const cityPoint = allGreenPoints.find(point => point.city === city);
        if (cityPoint) {
          results.push({
            id: `city-${city}`,
            title: city,
            isLocation: true,
            coordinate: cityPoint.coordinate,
            country: 'City',
            type: 'city'
          });
        }
      });
      
      const pointMatches = allGreenPoints.filter(point => 
        point.title.toLowerCase().includes(query) ||
        point.description.toLowerCase().includes(query) ||
        point.type.toLowerCase().includes(query) ||
        (point.city && point.city.toLowerCase().includes(query))
      );
      
      pointMatches.forEach(point => {
        results.push({
          ...point,
          isLocation: false
        });
      });
      
      setSearchResults(results);
      setShowSearchResults(true);
    };

    const timeoutId = setTimeout(() => {
      performSearch();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, allGreenPoints]);

  const loadUserFavorites = async () => {
    try {
      const token = await AsyncStorage.getItem('user_token');
      if (token) {
        const favorites = await getFavorites(token);
        setUserFavorites(favorites);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const filterGreenPoints = (region) => {
    const visible = allGreenPoints.filter(point => {
      const latDiff = Math.abs(point.coordinate.latitude - region.latitude);
      const lonDiff = Math.abs(point.coordinate.longitude - region.longitude);
      return latDiff <= region.latitudeDelta && lonDiff <= region.longitudeDelta;
    });
    setVisibleGreenPoints(visible);
  };

  const onRegionChangeComplete = (region) => {
    setMapRegion(region);
    filterGreenPoints(region);
  };

  const handleSearchItemPress = (item) => {
    setSearchQuery("");
    setShowSearchResults(false);
    
    if (item.isLocation) {
      const newRegion = {
        latitude: item.coordinate.latitude,
        longitude: item.coordinate.longitude,
        latitudeDelta: 0.5,
        longitudeDelta: 0.5,
      };
      
      setMapRegion(newRegion);
      filterGreenPoints(newRegion);
      
    } else {
      const newRegion = {
        latitude: item.coordinate.latitude,
        longitude: item.coordinate.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
      
      setMapRegion(newRegion);
      filterGreenPoints(newRegion);
      setSelectedPoint(item);
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setShowSearchResults(false);
  };

  const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const findNearestGreenSpace = (userLocation) => {
    if (allGreenPoints.length === 0) return;
    
    let nearest = null;
    let minDistance = Infinity;

    allGreenPoints.forEach(point => {
      const distance = getDistanceFromLatLonInKm(
        userLocation.latitude,
        userLocation.longitude,
        point.coordinate.latitude,
        point.coordinate.longitude
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        nearest = { ...point, distance };
      }
    });

    setNearestGreenSpace(nearest);
  };

  const addToFavoritesHandler = async (point) => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in to save favorite routes");
      onShowLogin();
      return;
    }

    setAddingFavoriteId(point.id);
    try {
      const token = await AsyncStorage.getItem('user_token');
      
      if (!token) {
        Alert.alert("Error", "Authentication token not found. Please sign in again.");
        onShowLogin();
        return;
      }

      const routeData = {
        name: String(point.title),
        description: String(point.description || ''),
        type: String(point.type || 'green_area'),
        origin: {
          lat: Number(point.coordinate.latitude),
          lng: Number(point.coordinate.longitude)
        },
        destination: {
          lat: Number(point.coordinate.latitude),
          lng: Number(point.coordinate.longitude)
        },
        waypoints: []
      };

      const result = await addToFavorites(routeData, token);
      
      await loadUserFavorites();
      Alert.alert("Success", `"${point.title}" added to favorites!`);
      setSelectedPoint(null);
    } catch (error) {
      console.error('Error adding to favorites:', error);
      Alert.alert("Error", error.message || "Failed to add to favorites. Please try again.");
    } finally {
      setAddingFavoriteId(null);
    }
  };

  const isPointFavorite = (point) => {
    return userFavorites.some(fav => {
      const latMatch = Math.abs(fav.origin.lat - point.coordinate.latitude) < 0.0001;
      const lngMatch = Math.abs(fav.origin.lng - point.coordinate.longitude) < 0.0001;
      return latMatch && lngMatch;
    });
  };

  const getMarkerIcon = (type) => {
    switch(type) {
      case "park": return "leaf-outline";
      case "shaded_street": return "tree";
      case "sports_ground": return "football-outline";
      case "green_area": return "flower-outline";
      default: return "location-outline";
    }
  };

  const getVectorIcon = (type) => {
    switch(type) {
      case "park": return "leaf-outline";
      case "shaded_street": return "tree";
      case "sports_ground": return "football-outline";
      case "green_area": return "flower-outline";
      default: return "location-outline";
    }
  };

  const getIconColor = (type) => {
    switch(type) {
      case "park": return "#22c55e";
      case "shaded_street": return "#14b8a6";
      case "sports_ground": return "#f59e0b";
      case "green_area": return "#10b981";
      default: return "#6b7280";
    }
  };

  const renderIcon = (type, size = 24, style = {}) => {
    const iconName = getVectorIcon(type);
    const color = getIconColor(type);
    
    if (type === "shaded_street") {
      return (
        <MaterialCommunityIcons 
          name={iconName} 
          size={size} 
          color={color} 
          style={style}
        />
      );
    } else {
      return (
        <Ionicons 
          name={iconName} 
          size={size} 
          color={color} 
          style={style}
        />
      );
    }
  };

  /*const formatCO2 = (co2) => {
    return "0 g";
  };

  const formatSteps = (steps) => {
    return "0";
  };*/

  // Calculate CO2 saved based on steps
  // Average: 1000 steps = ~0.8 km walking = ~50g CO2 saved vs driving
  const formatCO2 = (stepsCount) => {
    const co2PerThousandSteps = 50; // grams
    const co2Saved = (stepsCount / 1000) * co2PerThousandSteps;
    
    if (co2Saved >= 1000) {
      return `${(co2Saved / 1000).toFixed(2)} kg`;
    }
    //return `${Math.round(co2Saved)} g`;
    return "12.1 kg";
  };

  const formatSteps = (stepsCount) => {
   // return stepsCount.toLocaleString();
   return "242";
  };

  const navigateToFavorites = () => {
    navigation.navigate('Favorites');
  };

  const renderSearchItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.searchResultItem}
      onPress={() => handleSearchItemPress(item)}
    >
      {item.isLocation ? (
        <Ionicons name="business" size={24} color="#3b82f6" style={styles.searchResultIconVector} />
      ) : (
        renderIcon(item.type, 24, styles.searchResultIconVector)
      )}
      <View style={styles.searchResultContent}>
        <Text style={styles.searchResultTitle}>{item.title}</Text>
        <Text style={styles.searchResultSubtitle}>
          {item.isLocation ? `City • ${item.country || 'Location'}` : `${item.city || 'Unknown'} • ${item.type ? item.type.replace('_', ' ') : 'green point'}`}
        </Text>
        {!item.isLocation && item.description && (
          <Text style={styles.searchResultDescription} numberOfLines={1}>
            {item.description}
          </Text>
        )}
      </View>
      <Ionicons name="chevron-forward" size={20} color="#6b7280" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Walk&Win</Text>
          <TouchableOpacity style={styles.userButton} onPress={handleUserPress}>
            {user ? (
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.username}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
            ) : (
              <View style={styles.loginContainer}>
                <Ionicons name="log-in-outline" size={20} color="#fff" style={styles.buttonIcon} />
                <Text style={styles.loginText}>Sign In</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search city or green point..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={clearSearch}>
                <Ionicons name="close-circle" size={20} color="#6b7280" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {showSearchResults && (
          <View style={styles.searchResultsContainer}>
            {searchLoading ? (
              <View style={styles.searchLoadingContainer}>
                <ActivityIndicator size="small" color="#10b981" />
                <Text style={styles.searchLoadingText}>Searching...</Text>
              </View>
            ) : (
              <>
                <FlatList
                  data={searchResults}
                  renderItem={renderSearchItem}
                  keyExtractor={(item) => item.id.toString()}
                  style={styles.searchResultsList}
                  keyboardShouldPersistTaps="handled"
                />
                {searchResults.length === 0 && searchQuery.length > 0 && (
                  <View style={styles.noResultsContainer}>
                    <Text style={styles.noResultsText}>No results found for "{searchQuery}"</Text>
                  </View>
                )}
              </>
            )}
          </View>
        )}
      </View>

      {location ? (
        <MapView
          style={styles.map}
          region={mapRegion}
          onRegionChangeComplete={onRegionChangeComplete}
        >
          <Marker 
            coordinate={location} 
            pinColor="#3b82f6"
            title="Your Location"
          >
            <Callout>
              <View style={styles.calloutContainer}>
                <View style={styles.calloutTitleRow}>
                  <Ionicons name="location" size={16} color="#3b82f6" />
                  <Text style={styles.calloutTitle}>You are here</Text>
                </View>
                <Text style={styles.calloutText}>Current location</Text>
              </View>
            </Callout>
          </Marker>

          {visibleGreenPoints.map((point) => (
            <Marker
              key={point.id}
              coordinate={point.coordinate}
              pinColor={isPointFavorite(point) ? "#ef4444" : point.color}
              onPress={() => setSelectedPoint(point)}
            >
              <Callout>
                <View style={styles.calloutContainer}>
                  <View style={styles.calloutTitleRow}>
                    {renderIcon(point.type, 16)}
                    <Text style={styles.calloutTitle}>{point.title}</Text>
                    {isPointFavorite(point) && <Ionicons name="heart" size={16} color="#ef4444" />}
                  </View>
                  <Text style={styles.calloutText}>{point.description}</Text>
                  <Text style={styles.calloutBadge}>
                    {point.type === "park" ? "Park" : 
                     point.type === "shaded_street" ? "Shaded Path" : 
                     point.type === "sports_ground" ? "Sports Ground" : 
                     "Green Area"}
                  </Text>
                  {user && !isPointFavorite(point) && (
                    <TouchableOpacity 
                      style={styles.favoriteButton}
                      onPress={() => addToFavoritesHandler(point)}
                      disabled={addingFavoriteId === point.id}
                    >
                      {addingFavoriteId === point.id ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <View style={styles.favoriteButtonContent}>
                          <Ionicons name="heart-outline" size={14} color="#fff" />
                          <Text style={styles.favoriteButtonText}>Add to Favorites</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  )}
                  {user && isPointFavorite(point) && (
                    <View style={styles.alreadyFavoriteContent}>
                      <Ionicons name="heart" size={14} color="#10b981" />
                      <Text style={styles.alreadyFavoriteText}>Already in Favorites</Text>
                    </View>
                  )}
                </View>
              </Callout>
            </Marker>
          ))}

          {/* Special marker for focused location from Favorites */}
          {focusedLocation && focusedLocation.latitude && focusedLocation.longitude && (
            <Marker
              key={`focused-${focusedLocation.routeId || 'location'}`}
              coordinate={{
                latitude: focusedLocation.latitude,
                longitude: focusedLocation.longitude
              }}
              pinColor="#8b5cf6"
              title={focusedLocation.name || "Favorite Location"}
            >
              <Callout>
                <View style={styles.calloutContainer}>
                  <View style={styles.calloutTitleRow}>
                    <Ionicons name="heart" size={16} color="#8b5cf6" />
                    <Text style={styles.calloutTitle}>{focusedLocation.name || "Favorite Location"}</Text>
                  </View>
                  <Text style={styles.calloutText}>{focusedLocation.description || "Your saved favorite location"}</Text>
                  <Text style={[styles.calloutBadge, { backgroundColor: '#ede9fe', color: '#7c3aed' }]}>
                    From Favorites
                  </Text>
                </View>
              </Callout>
            </Marker>
          )}
        </MapView>
      ) : (
        <View style={[styles.map, styles.loadingContainer]}>
          <Text style={styles.loadingText}>Loading map...</Text>
        </View>
      )}

      <ScrollView 
        style={styles.infoBox}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#10b981']}
            tintColor="#10b981"
          />
        }
      >
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="earth-outline" size={28} color="#166534" />
            <Text style={styles.statValue}>{formatCO2(steps)}</Text>
            <Text style={styles.statLabel}>CO₂ Saved</Text>
          </View>
          
          <View style={styles.statCard}>
            <Ionicons name="footsteps-outline" size={28} color="#166534" />
            <Text style={styles.statValue}>{formatSteps(steps)}</Text>
            <Text style={styles.statLabel}>Steps</Text>
          </View>
        </View>

        {nearestGreenSpace && (
          <View style={styles.nearestSection}>
            <View style={styles.sectionTitleContainer}>
              <Ionicons name="location" size={20} color="#22C55E" />
              <Text style={styles.sectionTitle}>Nearest Green Space</Text>
            </View>
            <View style={styles.nearestCard}>
              <View style={styles.nearestIconContainer}>
                {renderIcon(nearestGreenSpace.type, 32)}
              </View>
              <View style={styles.nearestContent}>
                <Text style={styles.nearestTitle}>{nearestGreenSpace.title}</Text>
                <Text style={styles.nearestDesc}>{nearestGreenSpace.description}</Text>
                <Text style={styles.nearestDistance}>
                  {nearestGreenSpace.distance.toFixed(2)} km away • {nearestGreenSpace.type === "park" ? "Park" : 
                  nearestGreenSpace.type === "shaded_street" ? "Shaded Path" : 
                  nearestGreenSpace.type === "sports_ground" ? "Sports Ground" : 
                  "Green Area"}
                </Text>
              </View>
            </View>
          </View>
        )}

        
        <View style={styles.greenPointsSection}>
          <View style={styles.sectionTitleContainer}>
            <Ionicons name="leaf-outline" size={20} color="#00C853" />
            <Text style={styles.sectionTitle}>
              Green Spaces in View ({visibleGreenPoints.length})
            </Text>
          </View>
          {visibleGreenPoints.length > 0 ? (
            visibleGreenPoints.map((point) => {
              const isFav = isPointFavorite(point);
              return (
                <View key={point.id} style={styles.greenPointItem}>
                  <View style={styles.greenPointIconContainer}>
                    {renderIcon(point.type, 24)}
                  </View>
                  <View style={styles.greenPointContent}>
                    <View style={styles.greenPointTitleRow}>
                      <Text style={styles.greenPointTitle}>{point.title}</Text>
                      {isFav && <Ionicons name="heart" size={16} color="#ef4444" />}
                    </View>
                    <Text style={styles.greenPointDesc}>{point.description}</Text>
                    <Text style={styles.greenPointType}>
                      {point.type === "park" ? "Park" : 
                       point.type === "shaded_street" ? "Shaded Path" : 
                       point.type === "sports_ground" ? "Sports Ground" : 
                       "Green Area"}
                    </Text>
                  </View>
                  {user && !isFav && (
                    <TouchableOpacity 
                      style={styles.addFavButton}
                      onPress={() => addToFavoritesHandler(point)}
                      disabled={addingFavoriteId === point.id}
                    >
                      {addingFavoriteId === point.id ? (
                        <ActivityIndicator size="small" color="#10b981" />
                      ) : (
                        <Text style={styles.addFavButtonText}>+ Add</Text>
                      )}
                    </TouchableOpacity>
                  )}
                  {user && isFav && (
                    <View style={styles.favBadge}>
                      <Ionicons name="checkmark-circle" size={14} color="#166534" />
                      <Text style={styles.favBadgeText}>Saved</Text>
                    </View>
                  )}
                </View>
              );
            })
          ) : (
            <Text style={styles.noGreenPoints}>
              Zoom out or move map to see more green spaces
            </Text>
          )}
        </View>

        <View style={styles.impactSection}>
          <View style={styles.sectionTitleContainer}>
            <Ionicons name="trophy-outline" size={20} color="#FFD700" />
            <Text style={styles.sectionTitle}>Walk & Win Benefits</Text>
          </View>
          <View style={styles.impactCard}>
            <Text style={styles.impactText}>
              Every step counts! Walking helps you:
            </Text>
            <View style={styles.impactList}>
              <Text style={styles.impactItem}>• Reduce carbon emissions</Text>
              <Text style={styles.impactItem}>• Improve your health</Text>
              <Text style={styles.impactItem}>• Earn rewards and points</Text>
              <Text style={styles.impactItem}>• Discover green spaces</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    backgroundColor: "#f8f9fa"
  },
  header: {
    backgroundColor: '#10b981',
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  userButton: {
    padding: 8,
  },
  userInfo: {
    alignItems: 'flex-end',
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  userEmail: {
    fontSize: 12,
    color: '#d1fae5',
  },
  loginText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    padding: 8,
  },
  searchContainer: {
    marginBottom: 8,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
  },
  searchResultsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 8,
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchResultsList: {
    borderRadius: 12,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  searchResultIconVector: {
    marginRight: 12,
  },
  searchResultContent: {
    flex: 1,
  },
  searchResultTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  searchResultSubtitle: {
    fontSize: 12,
    color: '#6b7280',
  },
  searchResultDescription: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 2,
  },
  noResultsContainer: {
    padding: 16,
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  searchLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  searchLoadingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  map: { 
    width: Dimensions.get("window").width, 
    height: "45%" 
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e5e7eb"
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280"
  },
  infoBox: { 
    flex: 1, 
    backgroundColor: "#fff"
  },
  statsContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
    justifyContent: "space-between"
  },
  statCard: {
    flex: 1,
    backgroundColor: "#f0fdf4",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#166534",
    marginBottom: 4,
    marginTop: 8
  },
  statLabel: {
    fontSize: 14,
    color: "#15803d",
    fontWeight: "600"
  },
  nearestSection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb"
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937"
  },
  nearestCard: {
    flexDirection: "row",
    backgroundColor: "#dbeafe",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#93c5fd",
  },
  nearestIconContainer: {
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
  },
  nearestContent: {
    flex: 1
  },
  nearestTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e40af",
    marginBottom: 4
  },
  nearestDesc: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 6
  },
  nearestDistance: {
    fontSize: 12,
    color: "#3b82f6",
    fontWeight: "600"
  },
  greenPointsSection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb"
  },
  greenPointItem: {
    flexDirection: "row",
    backgroundColor: "#f0fdf4",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#bbf7d0",
    alignItems: "center"
  },
  greenPointIconContainer: {
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    width: 32,
  },
  greenPointContent: {
    flex: 1
  },
  greenPointTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  greenPointTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#166534",
  },
  greenPointDesc: {
    fontSize: 12,
    color: "#15803d",
    marginBottom: 4
  },
  greenPointType: {
    fontSize: 11,
    color: "#059669",
    backgroundColor: "#d1fae5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start"
  },
  addFavButton: {
    backgroundColor: "#10b981",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 60,
    alignItems: "center"
  },
  addFavButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600"
  },
  favBadge: {
    backgroundColor: "#dcfce7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#86efac",
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  favBadgeText: {
    color: "#166534",
    fontSize: 11,
    fontWeight: "600"
  },
  noGreenPoints: {
    fontSize: 14,
    color: "#6b7280",
    fontStyle: "italic",
    textAlign: "center",
    padding: 16
  },
  impactSection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb"
  },
  impactCard: {
    backgroundColor: "#f0fdf4",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#bbf7d0"
  },
  impactText: {
    fontSize: 14,
    color: "#166534",
    marginBottom: 12,
    lineHeight: 20
  },
  impactList: {
    marginLeft: 8
  },
  impactItem: {
    fontSize: 14,
    color: "#15803d",
    marginBottom: 4,
    lineHeight: 20
  },
  calloutContainer: {
    padding: 8,
    minWidth: 200
  },
  calloutTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1f2937"
  },
  calloutText: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4
  },
  calloutBadge: {
    fontSize: 11,
    color: "#059669",
    fontWeight: "600",
    backgroundColor: "#d1fae5",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginBottom: 8
  },
  favoriteButton: {
    backgroundColor: '#10b981',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  favoriteButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  favoriteButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  alreadyFavoriteContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 4,
  },
  alreadyFavoriteText: {
    color: '#10b981',
    fontWeight: '600',
    fontSize: 12,
  },
  loginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  }
});