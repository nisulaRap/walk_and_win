import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ImageBackground, Dimensions, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as Animatable from "react-native-animatable";
import { API_BASE_URL } from "../constants/config";

const screenWidth = Dimensions.get("window").width;

export default function ChallengeDetailsScreen() {
  const { id, title, description } = useLocalSearchParams();
  const router = useRouter();
  const [challengeData, setChallengeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchChallengeDetails();
    } else {
      setLoading(false);
    }
  }, [id]);

  const fetchChallengeDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/challenges`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch challenge details");
      }
      
      const challenges = await response.json();
      const challenge = challenges.find(c => c._id === id || c.title === title);
      
      if (challenge) {
        setChallengeData(challenge);
        console.log("✅ Challenge details:", challenge);
      }
    } catch (error) {
      console.error("❌ Error fetching challenge details:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={styles.loadingText}>Loading challenge details...</Text>
      </View>
    );
  }

  const challengeTitle = challengeData?.title || title || "Green City Strides";
  const challengeDescription = challengeData?.description || description || "Walk daily to reduce your carbon footprint 🌱";
  const participantsCount = challengeData?.participants?.length || 0;

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      
      {/* Banner */}
      <Animatable.View animation="fadeInDown" duration={800} delay={100}>
        <ImageBackground
          source={require("../assets/images/banner.jpg")}
          style={styles.banner}
          imageStyle={{ borderRadius: 18 }}
          resizeMode="cover"
        >
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', 'transparent']}
            style={styles.overlay}
          >
            <Text style={styles.bannerTitle}>{challengeTitle}</Text>
          </LinearGradient>
        </ImageBackground>
      </Animatable.View>

      {/* Description */}
      <Animatable.Text animation="fadeIn" delay={500} style={styles.description}>
        {challengeDescription}
      </Animatable.Text>

      {/* Participants Count */}
      {participantsCount > 0 && (
        <Animatable.View animation="fadeIn" delay={600} style={styles.statsCard}>
          <Text style={styles.statsIcon}>👥</Text>
          <Text style={styles.statsText}>
            {participantsCount} participant{participantsCount !== 1 ? 's' : ''} joined
          </Text>
        </Animatable.View>
      )}

      {/* How It Works */}
      <Animatable.View animation="fadeInUp" delay={700} style={styles.card}>
        <Text style={styles.section}>🚶‍♂️ How It Works</Text>
        <Text style={styles.text}>
          Complete daily walking goals in your neighborhood. Track your steps and earn
          points that boost your leaderboard position. Every kilometer helps make your
          city cleaner and greener!
        </Text>
      </Animatable.View>

      {/* Objective */}
      <Animatable.View animation="fadeInUp" delay={900} style={styles.card}>
        <Text style={styles.section}>🎯 Objective</Text>
        <Text style={styles.text}>
          Promote walkability and reduce urban emissions by encouraging active transport.
          Together, we can make our cities more breathable and sustainable.
        </Text>
      </Animatable.View>

      {/* Rewards */}
      <Animatable.View animation="fadeInUp" delay={1000} style={styles.card}>
        <Text style={styles.section}>🏆 Rewards</Text>
        <Text style={styles.text}>
          • Earn points for each completed challenge{'\n'}
          • Climb the leaderboard rankings{'\n'}
          • Track your environmental impact{'\n'}
          • Unlock achievements and badges
        </Text>
      </Animatable.View>

      {/* Back Button */}
      <Animatable.View animation="zoomIn" delay={1100}>
        <TouchableOpacity onPress={() => router.back()}>
          <LinearGradient
            colors={['#2e7d32', '#66bb6a']}
            style={styles.joinButton}
          >
            <Text style={styles.joinText}>← Back to Dashboard</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animatable.View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5fff7",
  },
  contentContainer: {
    paddingBottom: 30,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#2e7d32",
  },
  banner: {
    height: 230,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 18,
    overflow: "hidden",
    justifyContent: "flex-end",
    width: "auto"
  },
  overlay: {
    paddingVertical: 20,
    alignItems: "center",
    borderRadius: 18,
  },
  bannerTitle: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.4)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  description: {
    fontSize: 16,
    color: "#444",
    textAlign: "center",
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
    lineHeight: 24,
  },
  statsCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e8f5e9",
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 10,
  },
  statsIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  statsText: {
    fontSize: 16,
    color: "#2e7d32",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 18,
    marginHorizontal: 20,
    marginVertical: 12,
    shadowColor: "#2e7d32",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    alignItems: "flex-start",
  },
  section: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2e7d32",
    marginBottom: 8,
  },
  text: {
    fontSize: 15,
    color: "#555",
    lineHeight: 22,
  },
  joinButton: {
    marginTop: 24,
    marginHorizontal: 20,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: "#2e7d32",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
    marginBottom: 30,
  },
  joinText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    letterSpacing: 0.5,
  },
});