import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import * as Animatable from "react-native-animatable";
import { LinearGradient } from "expo-linear-gradient";
import { API_BASE_URL } from "../../constants/config";
import { useAuth } from '../../contexts/AuthContext';
import io from "socket.io-client";

export default function LeaderboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch leaderboard from backend
  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Real-time Socket.io updates
  useEffect(() => {
    const socket = io(API_BASE_URL.replace('/api', ''));
    
    socket.on("leaderboardUpdated", (data) => {
      console.log("📊 Leaderboard updated:", data);
      setLeaderboardData(data);
    });

    socket.on("leaderboardUpdate", (data) => {
      console.log("📊 User score updated:", data);
      setLeaderboardData((prev) =>
        prev
          .map((user) =>
            user._id === data.userId ? { ...user, score: data.newScore } : user
          )
          .sort((a, b) => b.score - a.score)
      );
    });

    return () => socket.disconnect();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all users sorted by score
      const response = await fetch(`${API_BASE_URL}/auth/users`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch leaderboard");
      }
      
      const data = await response.json();
      console.log("✅ Leaderboard data:", data);
      setLeaderboardData(data);
    } catch (err) {
      console.error("❌ Error fetching leaderboard:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Get avatar URL - prioritize custom image, fallback to generated avatar
  const getAvatarUrl = (userData) => {
    // If user has a custom profile image, use it
    if (userData.image && userData.image.trim() !== '') {
      console.log(`Avatar for ${userData.username}:`, userData.image);
      return userData.image;
    }
    
    // Otherwise, generate a default avatar
    const colors = ['2e7d32', '1b5e20', '388e3c', '43a047', '66bb6a'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const name = userData.username ? userData.username.replace(/\s+/g, '+') : 'User';
    return `https://ui-avatars.com/api/?name=${name}&background=${randomColor}&color=fff&size=128&bold=true`;
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={styles.loadingText}>Loading leaderboard...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>❌ {error}</Text>
        <TouchableOpacity onPress={fetchLeaderboard} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.backText}>⬅ Back</Text>
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Leaderboard</Text>
        <Text style={styles.subtitle}>Weekly Rankings</Text>
      </View>

      {/* Weekly Tab (Static) */}
      <View style={styles.tabContainer}>
        <View style={styles.activeTab}>
          <Text style={styles.activeTabText}>Weekly</Text>
        </View>
        <TouchableOpacity style={styles.inactiveTab}>
          <Text style={styles.inactiveTabText}>All Time</Text>
        </TouchableOpacity>
      </View>

      {/* Top 3 Users */}
      <View style={styles.topContainer}>
        {leaderboardData.slice(0, 3).map((userData, index) => (
          <Animatable.View
            key={userData._id}
            animation="bounceIn"
            delay={index * 200}
            style={[
              styles.topCard,
              index === 0 && styles.goldCard,
              index === 1 && styles.silverCard,
              index === 2 && styles.bronzeCard,
            ]}
          >
            {/* Rank Badge */}
            <View style={[
              styles.rankBadge,
              index === 0 && styles.goldBadge,
              index === 1 && styles.silverBadge,
              index === 2 && styles.bronzeBadge,
            ]}>
              <Text style={styles.rankBadgeText}>{index + 1}</Text>
            </View>
            
            {/* User Avatar */}
            <Image 
              source={{ uri: getAvatarUrl(userData) }} 
              style={styles.topAvatar}
              defaultSource={require('../../assets/images/default-avatar.png')}
              onError={(e) => {
                console.log('Error loading top 3 image for', userData.username);
              }}
            />
            <Text style={styles.topName} numberOfLines={1}>{userData.username}</Text>
            <Text style={styles.topPoints}>{userData.score.toLocaleString()} pts</Text>
          </Animatable.View>
        ))}
      </View>

      {/* Remaining Leaderboard */}
      <FlatList
        data={leaderboardData.slice(3)}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => {
          const isCurrentUser = user && item._id === user._id;
          return (
            <Animatable.View
              animation="fadeInUp"
              duration={600}
              delay={index * 100}
              style={[styles.row, isCurrentUser && styles.currentUserRow]}
            >
              <Text style={styles.rank}>{index + 4}</Text>
              <Image 
                source={{ uri: getAvatarUrl(item) }} 
                style={styles.avatar}
                defaultSource={require('../../assets/images/default-avatar.png')}
                onError={(e) => {
                  console.log('Error loading image for', item.username);
                }}
              />
              <View style={styles.userInfo}>
                <Text style={[styles.name, isCurrentUser && styles.currentUserName]}>
                  {item.username} {isCurrentUser ? "(You)" : ""}
                </Text>
                <Text style={styles.userEmail}>{item.email}</Text>
              </View>
              <LinearGradient 
                colors={["#a5d6a7", "#66bb6a"]} 
                style={styles.pointsContainer}
              >
                <Text style={styles.points}>{item.score.toLocaleString()}</Text>
                <Text style={styles.pointsLabel}>pts</Text>
              </LinearGradient>
            </Animatable.View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#e8f5e9",
    paddingTop: 50,
  },
  centered: { 
    justifyContent: "center", 
    alignItems: "center" 
  },
  loadingText: { 
    marginTop: 10, 
    fontSize: 16, 
    color: "#2e7d32" 
  },
  errorText: { 
    fontSize: 16, 
    color: "#d32f2f", 
    textAlign: "center", 
    marginBottom: 20 
  },
  retryButton: { 
    padding: 12, 
    backgroundColor: "#2e7d32", 
    borderRadius: 10 
  },
  retryText: { 
    color: "#fff", 
    fontWeight: "bold" 
  },
  backButton: {
    padding: 10,
    backgroundColor: "#2e7d32",
    borderRadius: 10,
    alignSelf: "flex-start",
    marginBottom: 16,
    marginLeft: 16,
    marginTop: 10,
  },
  backText: { 
    color: "#fff", 
    fontWeight: "bold" 
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1b5e20",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#4caf50",
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    paddingHorizontal: 16,
  },
  activeTab: { 
    paddingVertical: 12, 
    paddingHorizontal: 30,
    borderBottomWidth: 3, 
    borderColor: "#2e7d32" 
  },
  activeTabText: { 
    fontSize: 16, 
    color: "#2e7d32", 
    fontWeight: "bold" 
  },
  inactiveTab: {
    paddingVertical: 12,
    paddingHorizontal: 30,
  },
  inactiveTabText: {
    fontSize: 16,
    color: "#888",
  },
  topContainer: { 
    flexDirection: "row", 
    justifyContent: "space-around", 
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  topCard: {
    alignItems: "center",
    padding: 16,
    borderRadius: 20,
    width: 110,
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    position: "relative",
  },
  goldCard: { 
    borderColor: "#FFD700", 
    borderWidth: 3,
    transform: [{ scale: 1.05 }]
  },
  silverCard: { 
    borderColor: "#C0C0C0", 
    borderWidth: 3 
  },
  bronzeCard: { 
    borderColor: "#CD7F32", 
    borderWidth: 3 
  },
  rankBadge: {
    position: "absolute",
    top: -10,
    right: -10,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  goldBadge: {
    backgroundColor: "#FFD700",
  },
  silverBadge: {
    backgroundColor: "#C0C0C0",
  },
  bronzeBadge: {
    backgroundColor: "#CD7F32",
  },
  rankBadgeText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  topAvatar: { 
    width: 70, 
    height: 70, 
    borderRadius: 35, 
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "#e8f5e9"
  },
  topName: { 
    fontWeight: "bold", 
    color: "#2e7d32", 
    textAlign: "center",
    fontSize: 14,
    width: '100%'
  },
  topPoints: { 
    fontSize: 12, 
    color: "#666", 
    marginTop: 4,
    fontWeight: '600'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: "#ffffff",
    borderRadius: 15,
    marginVertical: 6,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentUserRow: {
    backgroundColor: "#c8e6c9",
    borderColor: "#2e7d32",
    borderWidth: 2,
    transform: [{ scale: 1.02 }]
  },
  rank: { 
    width: 30, 
    fontSize: 16, 
    fontWeight: "bold", 
    textAlign: "center", 
    color: "#333" 
  },
  avatar: { 
    width: 50, 
    height: 50, 
    borderRadius: 25, 
    marginHorizontal: 12,
    borderWidth: 2,
    borderColor: "#e8f5e9"
  },
  userInfo: {
    flex: 1,
  },
  name: { 
    fontSize: 16, 
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  currentUserName: { 
    fontWeight: "bold", 
    color: "#1b5e20" 
  },
  userEmail: {
    fontSize: 12,
    color: "#666",
  },
  pointsContainer: { 
    paddingVertical: 8, 
    paddingHorizontal: 16, 
    borderRadius: 20,
    alignItems: "center",
    minWidth: 70,
  },
  points: { 
    color: "#fff", 
    fontWeight: "bold",
    fontSize: 16,
  },
  pointsLabel: {
    color: "#fff",
    fontSize: 10,
    opacity: 0.9,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
});