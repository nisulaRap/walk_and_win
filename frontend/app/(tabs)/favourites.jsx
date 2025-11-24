import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useMapFocus } from '../../contexts/MapFocusContext';
import { getFavorites, removeFavorite } from '../../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function FavouritesScreen({ navigation }) {
  const { user } = useAuth();
  const { focusOnLocation } = useMapFocus();
  const [favouriteRoutes, setFavouriteRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [dateFilter, setDateFilter] = useState('all'); 
  const [sortOrder, setSortOrder] = useState('newest'); 

  useEffect(() => {
    if (user) {
      loadFavourites();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadFavourites = async () => {
    try {
      const token = await AsyncStorage.getItem('user_token');
      if (token) {
        const routes = await getFavorites(token);
        setFavouriteRoutes(routes);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
      Alert.alert('Error', 'Failed to load favorite routes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadFavourites();
  };

  const deleteFavourite = async (routeId) => {
    setDeletingId(routeId);
    try {
      const token = await AsyncStorage.getItem('user_token');
      await removeFavorite(routeId, token);
      setFavouriteRoutes(prev => prev.filter(route => route._id !== routeId));
      Alert.alert('Success', 'Route removed from favorites');
    } catch (error) {
      console.error('Error deleting favorite:', error);
      Alert.alert('Error', 'Failed to remove favorite route');
    } finally {
      setDeletingId(null);
    }
  };

  const confirmDelete = (route) => {
    Alert.alert(
      'Remove Favorite',
      `Are you sure you want to remove "${route.name}" from favorites?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => deleteFavourite(route._id) }
      ]
    );
  };

  const showOnMap = (route) => {
    const locationData = {
      latitude: route.origin.lat,
      longitude: route.origin.lng,
      name: route.name,
      description: route.description,
      routeId: route._id
    };

    console.log('Focusing on location:', locationData);

    focusOnLocation(locationData);

    if (navigation) {
      navigation.navigate('index');
    } else {
      Alert.alert(
        'Success', 
        'Location focused! Switch to Map tab to view it.',
        [{ text: 'OK' }]
      );
    }
  };

  const formatCoordinates = (coord) => {
    if (!coord || typeof coord.lat !== 'number' || typeof coord.lng !== 'number') {
      return 'Location not available';
    }
    return `Lat: ${coord.lat.toFixed(4)}, Lng: ${coord.lng.toFixed(4)}`;
  };

  const getFilteredAndSortedRoutes = () => {
    let filteredRoutes = [...favouriteRoutes];

    if (dateFilter !== 'all') {
      const now = new Date();
      filteredRoutes = filteredRoutes.filter(route => {
        const routeDate = new Date(route.createdAt);
        
        switch (dateFilter) {
          case 'today':
            return routeDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return routeDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return routeDate >= monthAgo;
          case 'year':
            const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
            return routeDate >= yearAgo;
          default:
            return true;
        }
      });
    }

    filteredRoutes.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return filteredRoutes;
  };

  const getDateFilterText = () => {
    switch (dateFilter) {
      case 'today': return 'Today';
      case 'week': return 'This Week';
      case 'month': return 'This Month';
      case 'year': return 'This Year';
      default: return 'All Time';
    }
  };

  const getSortOrderText = () => {
    return sortOrder === 'newest' ? 'Newest First' : 'Oldest First';
  };

  const filteredRoutes = getFilteredAndSortedRoutes();

  const handleSignIn = () => {
    if (navigation) {
      navigation.navigate('Login');
    } else {
      Alert.alert('Info', 'Please navigate to the Login screen to sign in.');
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Favourite Routes</Text>
        </View>
        <View style={styles.authContainer}>
          <Ionicons name="heart-circle-outline" size={80} color="#10b981" style={styles.authIcon} />
          <Text style={styles.authTitle}>Sign In Required</Text>
          <Text style={styles.authMessage}>
            Please sign in to view and manage your favorite walking routes
          </Text>
          <TouchableOpacity 
            style={styles.signInButton}
            onPress={handleSignIn}
          >
            <Ionicons name="log-in-outline" size={20} color="#fff" style={styles.buttonIcon} />
            <Text style={styles.signInButtonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Favourite Routes</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={styles.loadingText}>Loading your favorite routes...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favourite Routes</Text>
        <Text style={styles.headerSubtitle}>
          {filteredRoutes.length} saved location{filteredRoutes.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#10b981']}
          />
        }
      >
        <View style={styles.filterSection}>
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setFilterModalVisible(true)}
          >
            <Ionicons name="filter" size={18} color="#10b981" />
            <Text style={styles.filterButtonText}>Filter & Sort</Text>
          </TouchableOpacity>
          
          {(dateFilter !== 'all' || sortOrder !== 'newest') && (
            <View style={styles.activeFilters}>
              <Text style={styles.activeFilterText}>
                {getDateFilterText()} • {getSortOrderText()}
              </Text>
              <TouchableOpacity 
                onPress={() => {
                  setDateFilter('all');
                  setSortOrder('newest');
                }}
              >
                <Text style={styles.clearFilterText}>Clear</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Favorites</Text>
            <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
              <Ionicons name="refresh" size={20} color="#10b981" />
            </TouchableOpacity>
          </View>
          
          {filteredRoutes.length > 0 ? (
            filteredRoutes.map((route) => (
              <View key={route._id} style={styles.routeCard}>
                <View style={styles.routeHeader}>
                  <View style={styles.routeIconContainer}>
                    <Ionicons name="location" size={32} color="#ef4444" />
                  </View>
                  <View style={styles.routeInfo}>
                    <Text style={styles.routeName}>{route.name}</Text>
                    <Text style={styles.routeDescription}>
                      {route.description || 'A beautiful walking route'}
                    </Text>
                    <View style={styles.dateContainer}>
                      <Ionicons name="calendar-outline" size={12} color="#9ca3af" />
                      <Text style={styles.dateAdded}>
                        Added {new Date(route.createdAt).toLocaleDateString()} at{' '}
                        {new Date(route.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.locationsContainer}>
                  <Text style={styles.locationsTitle}>Location Details:</Text>
                  <View style={styles.locationItem}>
                    <Ionicons name="navigate-outline" size={14} color="#6b7280" />
                    <Text style={styles.locationText}>
                      Start: {formatCoordinates(route.origin)}
                    </Text>
                  </View>
                  <View style={styles.locationItem}>
                    <Ionicons name="flag-outline" size={14} color="#6b7280" />
                    <Text style={styles.locationText}>
                      End: {formatCoordinates(route.destination)}
                    </Text>
                  </View>
                  {route.waypoints && route.waypoints.length > 0 && (
                    <View style={styles.locationItem}>
                      <Ionicons name="ellipse-outline" size={14} color="#6b7280" />
                      <Text style={styles.locationText}>
                        {route.waypoints.length} waypoint{route.waypoints.length !== 1 ? 's' : ''} along the route
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.routeActions}>
                  <TouchableOpacity 
                    style={styles.mapButton}
                    onPress={() => showOnMap(route)}
                  >
                    <Ionicons name="map-outline" size={16} color="#fff" />
                    <Text style={styles.mapButtonText}>Show on Map</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.removeButton, deletingId === route._id && styles.disabledButton]}
                    onPress={() => confirmDelete(route)}
                    disabled={deletingId === route._id}
                  >
                    {deletingId === route._id ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="trash-outline" size={16} color="#fff" />
                        <Text style={styles.removeButtonText}>Remove</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="heart-dislike-outline" size={64} color="#9ca3af" />
              <Text style={styles.emptyTitle}>No Favorite Routes Found</Text>
              <Text style={styles.emptyMessage}>
                {dateFilter !== 'all' 
                  ? `No routes found for ${getDateFilterText().toLowerCase()}. Try changing your filters.`
                  : 'Explore the map and tap on green spaces to add them to your favorites.'
                }
              </Text>
              {dateFilter !== 'all' && (
                <TouchableOpacity 
                  style={styles.clearFilterButton}
                  onPress={() => {
                    setDateFilter('all');
                    setSortOrder('newest');
                  }}
                >
                  <Text style={styles.clearFilterButtonText}>Show All Routes</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {filteredRoutes.length > 0 && (
          <View style={styles.tipsSection}>
            <Text style={styles.tipsTitle}>Tips</Text>
            <View style={styles.tipsCard}>
              <View style={styles.tipItem}>
                <Ionicons name="map-outline" size={16} color="#166534" />
                <Text style={styles.tipText}>Tap "Show on Map" to view location details</Text>
              </View>
              <View style={styles.tipItem}>
                <Ionicons name="cloud-upload-outline" size={16} color="#166534" />
                <Text style={styles.tipText}>Favorite routes sync across all your devices</Text>
              </View>
              <View style={styles.tipItem}>
                <Ionicons name="infinite-outline" size={16} color="#166534" />
                <Text style={styles.tipText}>You can have unlimited favorite locations</Text>
              </View>
              <View style={styles.tipItem}>
                <Ionicons name="share-social-outline" size={16} color="#166534" />
                <Text style={styles.tipText}>Share your favorite spots with friends</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={filterModalVisible}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter & Sort</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Date Filter</Text>
              {['all', 'today', 'week', 'month', 'year'].map((filter) => (
                <TouchableOpacity
                  key={filter}
                  style={[
                    styles.filterOption,
                    dateFilter === filter && styles.filterOptionSelected
                  ]}
                  onPress={() => setDateFilter(filter)}
                >
                  <Ionicons 
                    name={dateFilter === filter ? "radio-button-on" : "radio-button-off"} 
                    size={20} 
                    color={dateFilter === filter ? "#10b981" : "#6b7280"} 
                  />
                  <Text style={[
                    styles.filterOptionText,
                    dateFilter === filter && styles.filterOptionTextSelected
                  ]}>
                    {filter === 'all' ? 'All Time' : 
                     filter === 'today' ? 'Today' :
                     filter === 'week' ? 'This Week' :
                     filter === 'month' ? 'This Month' : 'This Year'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Sort Order</Text>
              {['newest', 'oldest'].map((sort) => (
                <TouchableOpacity
                  key={sort}
                  style={[
                    styles.filterOption,
                    sortOrder === sort && styles.filterOptionSelected
                  ]}
                  onPress={() => setSortOrder(sort)}
                >
                  <Ionicons 
                    name={sortOrder === sort ? "radio-button-on" : "radio-button-off"} 
                    size={20} 
                    color={sortOrder === sort ? "#10b981" : "#6b7280"} 
                  />
                  <Text style={[
                    styles.filterOptionText,
                    sortOrder === sort && styles.filterOptionTextSelected
                  ]}>
                    {sort === 'newest' ? 'Newest First' : 'Oldest First'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={styles.applyButton}
              onPress={() => setFilterModalVisible(false)}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#10b981',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#d1fae5',
    textAlign: 'center',
    marginTop: 4,
  },
  content: {
    flex: 1,
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  authIcon: {
    marginBottom: 20,
  },
  authTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  authMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  signInButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonIcon: {
    marginRight: 8,
  },
  signInButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  filterSection: {
    padding: 16,
    paddingBottom: 0,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterButtonText: {
    marginLeft: 8,
    color: '#10b981',
    fontWeight: '600',
    fontSize: 14,
  },
  activeFilters: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    padding: 8,
    backgroundColor: '#f0fdf4',
    borderRadius: 6,
  },
  activeFilterText: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '500',
  },
  clearFilterText: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: '500',
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  refreshButton: {
    padding: 4,
  },
  routeCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  routeHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  routeIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#fef2f2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#fecaca',
  },
  routeInfo: {
    flex: 1,
  },
  routeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  routeDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
    lineHeight: 20,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateAdded: {
    fontSize: 12,
    color: '#9ca3af',
    marginLeft: 4,
  },
  locationsContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  locationsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 6,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#374151',
    marginLeft: 6,
    lineHeight: 16,
  },
  routeActions: {
    flexDirection: 'row',
    gap: 8,
  },
  mapButton: {
    flex: 2,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  mapButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 6,
  },
  removeButton: {
    flex: 1,
    backgroundColor: '#ef4444',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
  },
  removeButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 6,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
    marginTop: 16,
  },
  emptyMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  clearFilterButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  clearFilterButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  tipsSection: {
    padding: 16,
    paddingTop: 0,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  tipsCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#166534',
    marginLeft: 8,
    lineHeight: 20,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  filterGroup: {
    marginBottom: 24,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  filterOptionSelected: {
    backgroundColor: '#f0fdf4',
  },
  filterOptionText: {
    fontSize: 16,
    color: '#6b7280',
    marginLeft: 12,
  },
  filterOptionTextSelected: {
    color: '#166534',
    fontWeight: '500',
  },
  applyButton: {
    backgroundColor: '#10b981',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  applyButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});