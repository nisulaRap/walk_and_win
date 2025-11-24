import React, { useState, useEffect } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as Animatable from "react-native-animatable";
import { API_BASE_URL } from "../../constants/config";

export default function DashboardScreen() {
  const router = useRouter();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeChallenge] = useState({
    id: "1",
    title: "Green City Strides",
    description: "Walk more daily to reduce your carbon footprint 🌱",
    image: require("../../assets/images/forest_s.jpg"),
  });

  const localChallenges = [
    {
      id: "2",
      title: "Forest Trail",
      description: "Discover hidden paths in your city 🌳",
      image: require("../../assets/images/forest.jpg"),
    },
    {
      id: "3",
      title: "Mountain",
      description: "Challenge yourself to climb stairs ⛰️",
      image: require("../../assets/images/climbing.jpg"),
    },
    {
      id: "4",
      title: "Historic District",
      description: "Explore your city's historic charm 🏛️",
      image: require("../../assets/images/city.jpg"),
    },
    {
      id: "5",
      title: "Riverside",
      description: "Pledge to walk by the riverside 🌊",
      image: require("../../assets/images/riverside.jpg"),
    },
  ];

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/challenges`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch challenges");
      }
      
      const backendChallenges = await response.json();
      console.log("✅ Fetched challenges:", backendChallenges);
      
      // Merge backend data with local images
      const mergedChallenges = localChallenges.map(localChallenge => {
        const backendChallenge = backendChallenges.find(
          bc => bc.title === localChallenge.title
        );
        
        return {
          ...localChallenge,
          backendId: backendChallenge?._id,
          participants: backendChallenge?.participants?.length || 0
        };
      });
      
      setChallenges(mergedChallenges);
    } catch (error) {
      console.error("❌ Error fetching challenges:", error);
      // Fallback to local data if backend fails
      setChallenges(localChallenges);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinChallenge = (item) => {
    router.push({
      pathname: "/(tabs)/challenge",
      params: { 
        challengeName: item.title,
        challengeId: item.backendId 
      },
    });
  };

  // Render active challenge header
  const renderHeader = () => (
    <>
      {/* Active Challenge */}
      <Animatable.View animation="fadeInDown" delay={100} style={styles.activeCard}>
        <Image source={activeChallenge.image} style={styles.activeImage} />
        <Text style={styles.activeTitle}>{activeChallenge.title}</Text>
        <Text style={styles.activeDesc}>{activeChallenge.description}</Text>

        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/challengeDetails",
              params: {
                id: activeChallenge.id,
                title: activeChallenge.title,
                description: activeChallenge.description,
              },
            })
          }
        >
          <LinearGradient colors={["#2e7d32", "#66bb6a"]} style={styles.detailsButton}>
            <Text style={styles.detailsText}>View Details</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animatable.View>

      {/* Section Heading */}
      <Text style={styles.sectionHeading}>Available Challenges</Text>
    </>
  );

  // Render each challenge item
  const renderChallengeItem = ({ item, index }) => (
    <Animatable.View animation="fadeInUp" delay={index * 100} style={styles.challengeCard}>
      <Image source={item.image} style={styles.challengeImage} />
      <Text style={styles.challengeTitle}>{item.title}</Text>
      <Text style={styles.challengeDesc}>{item.description}</Text>
      
      {item.participants > 0 && (
        <Text style={styles.participantsText}>
          👥 {item.participants} participant{item.participants !== 1 ? 's' : ''}
        </Text>
      )}

      <TouchableOpacity onPress={() => handleJoinChallenge(item)}>
        <LinearGradient colors={["#2e7d32", "#66bb6a"]} style={styles.joinButton}>
          <Text style={styles.joinText}>Join Challenge</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animatable.View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={styles.loadingText}>Loading challenges...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={challenges}
        keyExtractor={(item) => item.id}
        renderItem={renderChallengeItem}
        ListHeaderComponent={renderHeader}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f5fff7",
  },
  contentContainer: {
    padding: 12,
    paddingBottom: 30,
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
  activeCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
    shadowColor: "#2e7d32",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    alignItems: "center",
  },
  activeImage: { 
    width: "100%", 
    height: 150, 
    borderRadius: 12, 
    marginBottom: 8 
  },
  activeTitle: { 
    fontSize: 20, 
    fontWeight: "bold", 
    marginBottom: 4, 
    color: "#2e7d32" 
  },
  activeDesc: { 
    fontSize: 14, 
    color: "#555", 
    textAlign: "center", 
    marginBottom: 8 
  },
  detailsButton: { 
    paddingVertical: 10, 
    paddingHorizontal: 20, 
    borderRadius: 12, 
    alignItems: "center" 
  },
  detailsText: { 
    color: "#fff", 
    fontWeight: "bold", 
    fontSize: 14 
  },
  sectionHeading: { 
    fontSize: 18, 
    fontWeight: "bold", 
    marginBottom: 10, 
    marginLeft: 4, 
    color: "#1b5e20" 
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  challengeCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 10,
    marginBottom: 16,
    marginHorizontal: 4,
    shadowColor: "#2e7d32",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    alignItems: "center",
    maxWidth: "48%",
  },
  challengeImage: { 
    width: "100%", 
    height: 100, 
    borderRadius: 10, 
    marginBottom: 6 
  },
  challengeTitle: { 
    fontSize: 16, 
    fontWeight: "bold", 
    marginBottom: 2, 
    color: "#2e7d32",
    textAlign: "center",
  },
  challengeDesc: { 
    fontSize: 12, 
    color: "#555", 
    textAlign: "center", 
    marginBottom: 6 
  },
  participantsText: { 
    fontSize: 11, 
    color: "#2e7d32", 
    marginBottom: 6 
  },
  joinButton: { 
    paddingVertical: 8, 
    paddingHorizontal: 10, 
    borderRadius: 10, 
    alignItems: "center" 
  },
  joinText: { 
    color: "#fff", 
    fontSize: 14, 
    fontWeight: "bold" 
  },
});