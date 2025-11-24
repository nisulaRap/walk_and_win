import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import MapScreen from '../../components/MapScreen';
import LoginScreen from '../../components/LoginScreen';
import RegisterScreen from '../../components/RegisterScreen';
import ProfileScreen from '../../components/ProfileScreen';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function HomeScreen() {
  const { user, loading } = useAuth();
  const [currentScreen, setCurrentScreen] = useState('map');
  const params = useLocalSearchParams();
  const [focusLocation, setFocusLocation] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (params.fromOnboarding) {
      setCurrentScreen('map');
    }
    
    if (params.focusLocation) {
      try {
        const locationData = JSON.parse(params.focusLocation);
        setFocusLocation(locationData);
      } catch (error) {
        console.error('Error parsing focus location:', error);
      }
    }
  }, [params.focusLocation, params.fromOnboarding]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!user) {
    if (currentScreen === 'login') {
      return (
        <LoginScreen 
          onShowRegister={() => setCurrentScreen('register')} 
          onShowMap={() => setCurrentScreen('map')} 
        />
      );
    }
    if (currentScreen === 'register') {
      return (
        <RegisterScreen 
          onShowLogin={() => setCurrentScreen('login')} 
          onShowMap={() => setCurrentScreen('map')} 
        />
      );
    }
  }

  if (user && currentScreen === 'profile') {
    return <ProfileScreen onShowMap={() => setCurrentScreen('map')} />;
  }

  return (
    <View style={styles.container}>
      <MapScreen 
        onShowLogin={() => setCurrentScreen('login')}
        onShowProfile={() => setCurrentScreen('profile')}
        focusLocation={focusLocation}
        onLocationFocused={() => setFocusLocation(null)} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
});