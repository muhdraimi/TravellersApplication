import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function WalletScreen() {
  const defaultCategories = ["Food", "Transport", "Entertainment", "Others"];
  
  const [categories, setCategories] = useState({});
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [amount, setAmount] = useState("");
  const [newCategory, setNewCategory] = useState("");

  // Load wallet from storage
  useEffect(() => {
    const loadWallet = async () => {
      const stored = await AsyncStorage.getItem("@wallet_categories");
      let loadedCategories;
      if (stored) {
        loadedCategories = JSON.parse(stored);
      } else {
        loadedCategories = {};
        defaultCategories.forEach(cat => {
          loadedCategories[cat] = { balance: 0, history: [] };
        });
      }
      setCategories(loadedCategories);
      setSelectedCategory(Object.keys(loadedCategories)[0]);
    };
    loadWallet();
  }, []);

  // Save wallet
  const saveWallet = async (newCategories) => {
    await AsyncStorage.setItem("@wallet_categories", JSON.stringify(newCategories));
  };

  // Handle deposit or withdraw
  const handleTransaction = (type) => {
    if (!selectedCategory || !categories[selectedCategory]) {
      return alert("Please select a valid category");
    }

    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      return alert("Enter a valid amount");
    }

    const categoryData = categories[selectedCategory];
    if (type === "Withdraw" && num > categoryData.balance) {
      return alert("Insufficient balance in this category");
    }

    const newBalance = type === "Deposit" ? categoryData.balance + num : categoryData.balance - num;

    const newEntry = {
      id: Date.now().toString(),
      type,
      amount: num,
      date: new Date().toLocaleString(),
    };

    const newCategories = {
      ...categories,
      [selectedCategory]: {
        balance: newBalance,
        history: [newEntry, ...categoryData.history],
      },
    };

    setCategories(newCategories);
    saveWallet(newCategories);
    setAmount("");
  };

  // Add a new category
  const addCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return alert("Enter a category name");
    if (categories[trimmed]) return alert("Category already exists");

    const newCategories = {
      ...categories,
      [trimmed]: { balance: 0, history: [] },
    };

    setCategories(newCategories);
    saveWallet(newCategories);
    setNewCategory("");
    setSelectedCategory(trimmed);
  };

  const categoryList = Object.keys(categories);

  const totalBalance = Object.values(categories).reduce(
    (sum, cat) => sum + cat.balance, 
    0
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Funds Allocation</Text>

      {/* ✅ Show total balance */}
      <Text style={styles.totalBalance}>Total Balance: ${totalBalance.toFixed(2)}</Text>

      <Text style={styles.subHeader}>Select Category:</Text>
      <View style={styles.categoryRow}>
        {categoryList.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.categoryButton,
              selectedCategory === cat && styles.categoryActive
            ]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={styles.categoryText}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Add new category"
        value={newCategory}
        onChangeText={setNewCategory}
      />
      <Button title="➕ Add Category" onPress={addCategory} />

      {selectedCategory && categories[selectedCategory] && (
        <>
          <Text style={styles.balance}>
            Balance ({selectedCategory}): ${categories[selectedCategory].balance.toFixed(2)}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter amount"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />

          <View style={styles.buttonRow}>
            <Button title="Deposit" onPress={() => handleTransaction("Deposit")} />
            <Button title="Withdraw" onPress={() => handleTransaction("Withdraw")} />
          </View>

          <Text style={styles.subHeader}>Transaction History</Text>
          <FlatList
            data={categories[selectedCategory].history}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.transaction}>
                <Text style={{ fontWeight: "bold" }}>
                  {item.type}: ${item.amount.toFixed(2)}
                </Text>
                <Text style={styles.date}>{item.date}</Text>
              </View>
            )}
            ListEmptyComponent={<Text style={styles.empty}>No transactions yet</Text>}
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#f5f5f5" },
  header: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 10 },
  totalBalance: { fontSize: 22, fontWeight: "700", textAlign: "center", marginBottom: 20, color: "#0077b6" },
  subHeader: { fontSize: 18, fontWeight: "bold", marginVertical: 10 },
  balance: { fontSize: 20, fontWeight: "600", marginVertical: 10, textAlign: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, marginBottom: 10, backgroundColor: "#fff" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  transaction: { backgroundColor: "#fff", padding: 12, marginBottom: 10, borderRadius: 8, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  date: { fontSize: 12, color: "#666" },
  empty: { textAlign: "center", marginTop: 20, color: "#888" },
  categoryRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: 10 },
  categoryButton: { padding: 8, borderRadius: 8, backgroundColor: "#ddd", margin: 5 },
  categoryActive: { backgroundColor: "#02C39A" },
  categoryText: { color: "#fff", fontWeight: "600" },
});
