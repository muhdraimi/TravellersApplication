import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ChecklistScreen() {
  const [item, setItem] = useState("");
  const [checklist, setChecklist] = useState([]);

  useEffect(() => {
    const loadChecklist = async () => {
      try {
        const saved = await AsyncStorage.getItem("@checklist_items");
        if (saved) {
          setChecklist(JSON.parse(saved));
        }
      } catch (err) {
        console.error("Failed to load checklist:", err);
      }
    };
    loadChecklist();
  }, []);

  const saveChecklist = async (newList) => {
    try {
      await AsyncStorage.setItem("@checklist_items", JSON.stringify(newList));
    } catch (err) {
      console.error("Failed to save checklist:", err);
    }
  };

  // Add new item
  const addItem = () => {
    if (item.trim() === "") return;
    const newList = [...checklist, { id: Date.now().toString(), text: item, done: false }];
    setChecklist(newList);
    saveChecklist(newList);
    setItem("");
  };

  // Toggle check/uncheck
  const toggleItem = (id) => {
    const newList = checklist.map((c) =>
      c.id === id ? { ...c, done: !c.done } : c
    );
    setChecklist(newList);
    saveChecklist(newList);
  };

  // Delete item
  const deleteItem = (id) => {
    const newList = checklist.filter((c) => c.id !== id);
    setChecklist(newList);
    saveChecklist(newList);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🧳 Trip Checklist</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add an item..."
          value={item}
          onChangeText={setItem}
        />
        <TouchableOpacity style={styles.addButton} onPress={addItem}>
          <Text style={styles.addText}>＋</Text>
        </TouchableOpacity>
      </View>

      {/* Checklist */}
      <FlatList
        data={checklist}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <TouchableOpacity onPress={() => toggleItem(item.id)}>
              <Text style={[styles.itemText, item.done && styles.doneText]}>
                {item.done ? "✅ " : "⬜ "} {item.text}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteItem(item.id)}>
              <Text style={styles.deleteText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAF6F6",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  inputRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#fff",
  },
  addButton: {
    marginLeft: 10,
    backgroundColor: "#02C39A",
    borderRadius: 10,
    paddingHorizontal: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  addText: {
    fontSize: 24,
    color: "#fff",
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  itemText: {
    fontSize: 18,
  },
  doneText: {
    textDecorationLine: "line-through",
    color: "gray",
  },
  deleteText: {
    fontSize: 18,
    color: "red",
  },
});
