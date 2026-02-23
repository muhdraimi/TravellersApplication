import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";

export default function Countdown({ plans }) {
  const [nextEventName, setNextEventName] = useState("No upcoming events");
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();

      const futureDates = Object.keys(plans)
        .map(dateStr => new Date(dateStr))
        .filter(d => d > now);

      if (futureDates.length === 0) {
        setNextEventName("No upcoming events");
        setTimeLeft("");
        return;
      }

      const nextEventDate = new Date(Math.min(...futureDates));
      const dateStr = nextEventDate.toISOString().split("T")[0];
      const eventName = plans[dateStr] || "Unnamed Event";
      setNextEventName(eventName);

      const diff = nextEventDate - now;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft(`in ${days} days ${hours} hours ${minutes} mins`);
    };

    updateCountdown(); // initial call
    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [plans]); // re-run if plans change

  return (
    <View style={styles.container}>
      <Text style={styles.header}>⏳ Upcoming Trip ⏳</Text>
      <Text style={styles.eventName}>{nextEventName}</Text>
      <Text style={styles.countdown}>{timeLeft}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  header: { fontSize: 22, fontWeight: "bold", color: "white", marginBottom: 4 },
  eventName: { fontSize: 30, fontWeight: "600", color: "white", marginBottom: 6 },
  countdown: { fontSize: 20, fontWeight: "600", color: "#02C39A" },
});
