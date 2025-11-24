import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Image,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileScreen({ onShowMap }) {
  const { user, signOut, updateProfile, updateProfileImage } = useAuth();
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Optimize and compress image
  const optimizeImage = async (uri) => {
    try {
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        uri,
        [
          { resize: { width: 800, height: 800 } },
        ],
        {
          compress: 0.7, 
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );
      console.log('Image optimized:', manipulatedImage);
      return manipulatedImage;
    } catch (error) {
      console.error('Error optimizing image:', error);
      return { uri };
    }
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Sorry, we need camera roll permissions to make this work!');
        return;
      }

      console.log('Launching image library...');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      console.log('Image picker result:', result);

      if (!result.canceled && result.assets && result.assets[0]) {
        await handleImageUpload(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const takePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Sorry, we need camera permissions to make this work!');
        return;
      }

      console.log('Launching camera...');
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      console.log('Camera result:', result);

      if (!result.canceled && result.assets && result.assets[0]) {
        await handleImageUpload(result.assets[0]);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handleImageUpload = async (imageAsset) => {
    try {
      setUploading(true);

      // Optimize the image first
      const optimizedImage = await optimizeImage(imageAsset.uri);

      // Prepare image file for upload
      const imageFile = {
        uri: optimizedImage.uri,
        type: 'image/jpeg',
        fileName: `profile-${Date.now()}.jpg`
      };

      console.log('Uploading image file:', imageFile);
      
      // Upload the image file
      await updateProfileImage(imageFile);
      
      console.log('Image upload successful!');
      Alert.alert('Success', 'Profile image updated successfully!');
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Upload Error', error.message || 'Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleImageAction = () => {
    if (uploading) {
      Alert.alert('Upload in Progress', 'Please wait for the current upload to complete.');
      return;
    }

    const options = [
      { text: 'Take Photo', onPress: takePhoto },
      { text: 'Choose from Library', onPress: pickImage },
    ];

    // Only show remove option if user has an image
    if (user?.image) {
      options.push({ 
        text: 'Remove Current Photo', 
        onPress: removeProfileImage, 
        style: 'destructive' 
      });
    }

    options.push({ text: 'Cancel', style: 'cancel' });

    Alert.alert('Update Profile Image', 'Choose an option', options);
  };

  const removeProfileImage = async () => {
    try {
      setUploading(true);
      // Send remove type to delete profile image
      await updateProfileImage({ uri: '', type: 'remove' });
      Alert.alert('Success', 'Profile image removed successfully!');
    } catch (error) {
      console.error('Error removing profile image:', error);
      Alert.alert('Error', 'Failed to remove profile image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!username || !email) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await updateProfile({ username, email });
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: signOut },
      ]
    );
  };

  // Get avatar display
  const getAvatarDisplay = () => {
    if (user?.image) {
      console.log('User image URL:', user.image);
      return { type: 'image', source: { uri: user.image } };
    } else {
      return { 
        type: 'text', 
        text: user?.username?.charAt(0).toUpperCase() || 'U' 
      };
    }
  };

  const avatarDisplay = getAvatarDisplay();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onShowMap} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
          <Text style={styles.backButtonText}>Back to Map</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.userHeader}>
          <TouchableOpacity 
            onPress={handleImageAction} 
            disabled={uploading}
            style={styles.avatarContainer}
          >
            {avatarDisplay.type === 'image' ? (
              <Image 
                source={avatarDisplay.source} 
                style={styles.avatarImage}
                onError={(e) => {
                  console.error('Error loading image:', e.nativeEvent.error);
                }}
              />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {avatarDisplay.text}
                </Text>
              </View>
            )}
            
            {/* Uploading Overlay */}
            {uploading && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.uploadingText}>Uploading...</Text>
              </View>
            )}
            
            {/* Edit Icon */}
            {!uploading && (
              <View style={styles.editIcon}>
                <Ionicons name="camera" size={20} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
          
          <Text style={styles.userName}>{user?.username}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          
          <TouchableOpacity 
            onPress={handleImageAction} 
            disabled={uploading}
            style={styles.changePhotoButton}
          >
            <Text style={styles.changePhotoText}>
              {uploading ? 'Uploading...' : 'Change Photo'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          
          <View style={styles.field}>
            <Text style={styles.label}>Username</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                placeholder="Username"
              />
            ) : (
              <Text style={styles.value}>{user?.username}</Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            ) : (
              <Text style={styles.value}>{user?.email}</Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Role</Text>
            <Text style={styles.value}>{user?.role}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          {editing ? (
            <View style={styles.editActions}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setEditing(false);
                  setUsername(user.username);
                  setEmail(user.email);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.saveButton, loading && styles.buttonDisabled]}
                onPress={handleSave}
                disabled={loading}
              >
                <Text style={styles.saveButtonText}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.button}
              onPress={() => setEditing(true)}
            >
              <Text style={styles.buttonText}>Edit Profile</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.button, styles.signOutButton]}
            onPress={handleSignOut}
          >
            <Text style={styles.signOutButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  header: { 
    backgroundColor: '#10b981', 
    padding: 16, 
    paddingTop: 50 
  },
  backButton: { 
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 8
  },
  backButtonText: { 
    fontSize: 16, 
    color: '#fff', 
    fontWeight: '600' 
  },
  content: { 
    flex: 1 
  },
  userHeader: { 
    backgroundColor: '#10b981', 
    padding: 24, 
    alignItems: 'center' 
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: { 
    width: 100, 
    height: 100, 
    borderRadius: 50, 
    backgroundColor: '#059669', 
    justifyContent: 'center', 
    alignItems: 'center',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#fff'
  },
  avatarText: { 
    fontSize: 36, 
    fontWeight: 'bold', 
    color: '#fff' 
  },
  userName: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#fff', 
    marginBottom: 4 
  },
  userEmail: { 
    fontSize: 16, 
    color: '#d1fae5',
    marginBottom: 8 
  },
  changePhotoButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
  },
  changePhotoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadingText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 8,
  },
  editIcon: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: '#10b981',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  section: { 
    backgroundColor: '#fff', 
    margin: 16, 
    padding: 16, 
    borderRadius: 12 
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#1f2937', 
    marginBottom: 16 
  },
  field: { 
    marginBottom: 16 
  },
  label: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#6b7280', 
    marginBottom: 4 
  },
  value: { 
    fontSize: 16, 
    color: '#1f2937' 
  },
  input: { 
    borderWidth: 1, 
    borderColor: '#e5e7eb', 
    borderRadius: 8, 
    padding: 12, 
    fontSize: 16, 
    color: '#1f2937', 
    backgroundColor: '#f9fafb' 
  },
  actions: { 
    padding: 16 
  },
  editActions: { 
    flexDirection: 'row', 
    gap: 12 
  },
  button: { 
    backgroundColor: '#10b981', 
    borderRadius: 12, 
    padding: 16, 
    alignItems: 'center', 
    marginBottom: 12 
  },
  buttonDisabled: { 
    backgroundColor: '#9ca3af' 
  },
  buttonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '600' 
  },
  cancelButton: { 
    flex: 1, 
    backgroundColor: '#6b7280' 
  },
  cancelButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '600' 
  },
  saveButton: { 
    flex: 1 
  },
  saveButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '600' 
  },
  signOutButton: { 
    backgroundColor: '#ef4444' 
  },
  signOutButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '600' 
  },
});