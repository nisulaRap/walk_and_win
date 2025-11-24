import React, { createContext, useContext, useState } from "react";

const LeaderboardContext = createContext(undefined);

export const LeaderboardProvider = ({ children }) => {
  const [users, setUsers] = useState([
    { id: "1", name: "Aisha Khan", points: 15200, avatar: "https://randomuser.me/api/portraits/women/44.jpg" },
    { id: "2", name: "Ben Carter", points: 14850, avatar: "https://randomuser.me/api/portraits/men/32.jpg" },
    { id: "3", name: "Clara Diaz", points: 14100, avatar: "https://randomuser.me/api/portraits/women/68.jpg" },
  ]);

  const updatePoints = (userId, pointsToAdd) => {
    setUsers(prev =>
      prev
        .map(user =>
          user.id === userId ? { ...user, points: user.points + pointsToAdd } : user
        )
        .sort((a, b) => b.points - a.points)
    );
  };

  return (
    <LeaderboardContext.Provider value={{ users, updatePoints }}>
      {children}
    </LeaderboardContext.Provider>
  );
};

export const useLeaderboard = () => {
  const context = useContext(LeaderboardContext);
  if (!context) {
    throw new Error("useLeaderboard must be used within a LeaderboardProvider");
  }
  return context;
};