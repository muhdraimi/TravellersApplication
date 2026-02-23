import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { Calendar } from "react-native-calendars";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function TripPlannerScreen() {
  const [selectedDate, setSelectedDate] = useState(null);
  const [plans, setPlans] = useState({});
  const [note, setNote] = useState("");

  
  useEffect(() => {
    const loadPlans = async () => {
      try {
        const storedPlans = await AsyncStorage.getItem("@trip_plans");
        if (storedPlans) setPlans(JSON.parse(storedPlans));
      } catch (err) {
        console.error("Failed to load plans:", err);
      }
    };
    loadPlans();
  }, []);

  
  const savePlans = async (newPlans) => {
    try {
      await AsyncStorage.setItem("@trip_plans", JSON.stringify(newPlans));
    } catch (err) {
      console.error("Failed to save plans:", err);
    }
  };

  const handleSave = () => {
    if (!selectedDate) {
      Alert.alert("Select a date first!");
      return;
    }

    const newPlans = {
      ...plans,
      [selectedDate]: note,
    };

    setPlans(newPlans);
    savePlans(newPlans); 
    setNote("");
    Alert.alert("Saved!", `Plan for ${selectedDate} saved.`);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Plan Your Trip!</Text>

      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={{
          ...Object.keys(plans).reduce((acc, date) => {
            acc[date] = { marked: true, dotColor: "#02C39A" };
            return acc;
          }, {}),
          ...(selectedDate
            ? { [selectedDate]: { selected: true, selectedColor: "#028090" } }
            : {}),
        }}
      />

      <Text style={styles.selected}>Selected Date: {selectedDate || "None"}</Text>

      <TextInput
        style={styles.input}
        placeholder="Add your plan for this day"
        value={note}
        onChangeText={setNote}
      />

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>💾 Save Plan</Text>
      </TouchableOpacity>

      <Text style={styles.subHeader}>Trips:</Text>
      {Object.keys(plans).length === 0 ? (
        <Text style={styles.noPlans}>No plans yet</Text>
      ) : (
        Object.keys(plans).map((date) => (
          <View key={date} style={styles.planItem}>
            <Text style={styles.planText}>{plans[date]}</Text>
            <Text style={styles.planDate}>{date}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#EAF6F6", flexGrow: 1 },
  header: { fontSize: 24, fontWeight: "bold", color: "#05668D", textAlign: "center", marginBottom: 20 },
  selected: { marginTop: 10, fontSize: 16, color: "#028090", textAlign: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 10, padding: 12, marginTop: 10, marginBottom: 10, backgroundColor: "#FAFAFA", fontSize: 16 },
  button: { backgroundColor: "#02C39A", padding: 14, borderRadius: 10, alignItems: "center", marginBottom: 20 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  subHeader: { fontSize: 20, fontWeight: "bold", marginBottom: 10, color: "#05668D" },
  noPlans: { color: "#888", fontSize: 16, textAlign: "center" },
  planItem: { backgroundColor: "#fff", padding: 12, marginBottom: 10, borderRadius: 8, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  planDate: { fontWeight: "bold", fontSize: 16, marginBottom: 4, color: "#028090" },
  planText: { fontSize: 16 },
});
