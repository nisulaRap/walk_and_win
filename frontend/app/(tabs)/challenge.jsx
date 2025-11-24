import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView, RefreshControl } from "react-native";
import * as Progress from "react-native-progress";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Animatable from "react-native-animatable";
import { LinearGradient } from "expo-linear-gradient";
import { API_BASE_URL } from "../../constants/config";
import { useAuth } from '../../contexts/AuthContext';
import { getToken } from "../../services/storage";

export default function ChallengeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const challengeName = params.challengeName || "Forest Trail";

  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userProgress, setUserProgress] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch challenge from backend
  useEffect(() => {
    fetchChallenge();
  }, [challengeName]);

  const fetchChallenge = async () => {
    try {
      setLoading(true);
      
      // Fetch challenge by title
      const response = await fetch(`${API_BASE_URL}/challenges/title/${encodeURIComponent(challengeName)}`);
      
      if (!response.ok) {
        throw new Error('Challenge not found');
      }
      
      const challengeData = await response.json();
      setChallenge(challengeData);
      
      // If user is logged in, get their progress
      if (user) {
        await fetchUserProgress(challengeData._id);
        
        // Join challenge if not already joined
        const isParticipant = challengeData.participants.some(
          p => p.userId._id === user._id
        );
        
        if (!isParticipant) {
          await joinChallenge(challengeData._id);
        }
      }
      
    } catch (error) {
      console.error("❌ Error fetching challenge:", error);
      Alert.alert("Error", "Failed to load challenge");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProgress = async (challengeId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/challenges/${challengeId}/progress/${user._id}`);
      
      if (response.ok) {
        const progressData = await response.json();
        setUserProgress(progressData);
      }
    } catch (error) {
      console.error("❌ Error fetching user progress:", error);
    }
  };

  const joinChallenge = async (challengeId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/challenges/${challengeId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id })
      });
      
      if (!response.ok) {
        throw new Error('Failed to join challenge');
      }
      
      const updatedChallenge = await response.json();
      setChallenge(updatedChallenge);
      console.log("✅ Joined challenge successfully");
    } catch (error) {
      console.error("❌ Error joining challenge:", error);
    }
  };

  const handleUpdateProgress = async (miniChallengeId, increment = 1) => {
    if (!user || !challenge) return;

    try {
      // Find current progress
      const currentProgress = userProgress?.miniChallenges?.find(mc => mc.id === miniChallengeId)?.progress || 0;
      const miniChallengeTemplate = challenge.miniChallenges.find(mc => mc._id === miniChallengeId);
      
      if (!miniChallengeTemplate) return;

      const newProgress = Math.min(currentProgress + increment, miniChallengeTemplate.max);
      
      // Update backend
      const response = await fetch(`${API_BASE_URL}/challenges/${challenge._id}/progress/${user._id}/${miniChallengeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress: newProgress })
      });

      if (!response.ok) {
        throw new Error('Failed to update progress');
      }

      const updatedChallenge = await response.json();
      setChallenge(updatedChallenge);
      
      // Update local progress immediately
      await fetchUserProgress(challenge._id);

      // Check if challenge was completed and award points
      if (newProgress === miniChallengeTemplate.max && currentProgress < miniChallengeTemplate.max) {
        await awardPoints(miniChallengeTemplate.points);
        Alert.alert("🎉 Challenge Complete!", `You earned ${miniChallengeTemplate.points} points!`);
      }

    } catch (error) {
      console.error("❌ Error updating progress:", error);
      Alert.alert("Error", "Failed to update progress");
    }
  };

  const awardPoints = async (points) => {
    if (!user) return;

    try {
      const token = await getToken();
      const response = await fetch(`${API_BASE_URL}/auth/${user._id}/points`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ points })
      });

      if (!response.ok) {
        throw new Error('Failed to update points');
      }

      const data = await response.json();
      console.log("✅ Points awarded:", data);
    } catch (error) {
      console.error("❌ Error awarding points:", error);
    }
  };

  const getMiniChallengeProgress = (miniChallengeId) => {
    if (!userProgress || !userProgress.miniChallenges) return { progress: 0, completed: false };
    
    const progress = userProgress.miniChallenges.find(mc => mc.id === miniChallengeId);
    return progress || { progress: 0, completed: false };
  };

  // Pull-to-refresh function
  const onRefresh = async () => {
    if (!challenge || !user) return;
    
    setRefreshing(true);
    try {
      await fetchUserProgress(challenge._id);
      console.log("🔄 Pull-to-refresh completed");
    } catch (error) {
      console.error("❌ Error during refresh:", error);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={styles.loadingText}>Loading challenge...</Text>
      </View>
    );
  }

  if (!challenge) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Challenge not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButtonLarge}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderItem = ({ item }) => {
    const { progress, completed } = getMiniChallengeProgress(item._id);
    
    return (
      <Animatable.View animation="bounceIn" style={styles.card}>
        <Text style={styles.title}>{item.title}</Text>
        <Progress.Bar
          progress={progress / item.max}
          width={250}
          height={12}
          borderRadius={6}
          color="#66bb6a"
          unfilledColor="#d0f0c0"
          borderWidth={0}
        />
        <Text style={styles.progressText}>
          {progress}/{item.max} {item.unit} {completed ? "✅" : ""}
        </Text>
        <Text style={styles.pointsText}>💎 {item.points} points</Text>

        {!completed && (
          <TouchableOpacity onPress={() => handleUpdateProgress(item._id)} activeOpacity={0.8}>
            <LinearGradient colors={["#2e7d32", "#66bb6a"]} style={styles.progressButton}>
              <Text style={styles.buttonText}>Add Progress</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </Animatable.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Fixed Back Button Position */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>⬅ Back</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#2e7d32"]}
            tintColor="#2e7d32"
          />
        }
      >
        <Animatable.Text animation="fadeInDown" style={styles.heading}>
          🌟 {challenge.title} Challenge
        </Animatable.Text>

        <Text style={styles.description}>{challenge.description}</Text>

        {userProgress && (
          <View style={styles.overallProgress}>
            <Text style={styles.overallProgressText}>
              Overall Progress: {Math.round(userProgress.overallProgress)}%
            </Text>
            <Progress.Bar
              progress={userProgress.overallProgress / 100}
              width={300}
              height={15}
              borderRadius={8}
              color="#2e7d32"
              unfilledColor="#e0e0e0"
            />
          </View>
        )}

        <FlatList
          data={challenge.miniChallenges}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          scrollEnabled={false}
          contentContainerStyle={styles.challengesList}
        />

        <TouchableOpacity
          style={styles.leaderboardButton}
          onPress={() => router.push({ pathname: "/explore", params: { challengeName } })}
        >
          <Text style={styles.leaderboardText}>🏆 View Leaderboard</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#e8f5e9" 
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 10,
    backgroundColor: "#e8f5e9",
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  centered: { 
    justifyContent: "center", 
    alignItems: "center",
    flex: 1 
  },
  loadingText: { 
    marginTop: 10, 
    fontSize: 16, 
    color: "#2e7d32" 
  },
  errorText: { 
    fontSize: 18, 
    color: "#d32f2f", 
    marginBottom: 20 
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#2e7d32",  
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  backButtonLarge: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: "#2e7d32",
    borderRadius: 8,
  },
  backText: { 
    fontSize: 16, 
    color: "#ffffff", 
    fontWeight: "bold" 
  },
  heading: { 
    fontSize: 26, 
    fontWeight: "bold", 
    color: "#2e7d32", 
    textAlign: "center",
    marginBottom: 10,
    marginTop: 10,
  },
  description: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
    marginBottom: 20,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  overallProgress: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: "#2e7d32",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  overallProgressText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2e7d32",
    marginBottom: 10
  },
  challengesList: {
    paddingVertical: 10,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 16,
    marginVertical: 8,
    borderRadius: 16,
    shadowColor: "#2e7d32",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    alignItems: "center",
  },
  title: { 
    fontSize: 18, 
    fontWeight: "bold", 
    marginBottom: 10, 
    color: "#2e7d32",
    textAlign: 'center' 
  },
  progressText: { 
    fontSize: 14, 
    marginTop: 10, 
    color: "#555" 
  },
  pointsText: { 
    fontSize: 14, 
    marginTop: 5, 
    color: "#2e7d32", 
    fontWeight: "bold" 
  },
  progressButton: {
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { 
    color: "#fff", 
    fontWeight: "bold", 
    fontSize: 16 
  },
  leaderboardButton: {
    marginTop: 20,
    padding: 14,
    backgroundColor: "#2e7d32",
    borderRadius: 14,
    alignItems: "center",
  },
  leaderboardText: { 
    color: "#fff", 
    fontWeight: "bold", 
    fontSize: 18 
  },
});