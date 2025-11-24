import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContext';
import { MapFocusProvider } from '../contexts/MapFocusContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <MapFocusProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </MapFocusProvider>
    </AuthProvider>
  );
}