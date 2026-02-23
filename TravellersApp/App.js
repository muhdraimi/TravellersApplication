import React, { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer, useFocusEffect } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import ConverterScreen from "./Pages/converter";
import WalletScreen from "./Pages/wallet";
import CalendarScreen from "./Pages/calendar";
import Countdown from "./Pages/countdown";
import ChecklistScreen from "./Pages/checklist";

const Stack = createStackNavigator();

function HomeScreen({ navigation }) {
  const [plans, setPlans] = useState({});
  const [walletBalance, setWalletBalance] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          
          const storedPlans = await AsyncStorage.getItem("@trip_plans");
          if (storedPlans) setPlans(JSON.parse(storedPlans));
          else setPlans({});

         
          const storedWallet = await AsyncStorage.getItem("@wallet_categories");
          if (storedWallet) {
            const categories = JSON.parse(storedWallet);
            const total = Object.values(categories).reduce(
              (sum, cat) => sum + cat.balance,
              0
            );
            setWalletBalance(total);
          } else {
            setWalletBalance(0);
          }
        } catch (err) {
          console.error("Failed to load data:", err);
        }
      };
      loadData();
    }, [])
  );


  return (
    <View style={styles.container}>
      
      <View style={styles.countdownWrapper}>
        <Countdown plans={plans} />
      </View>

      
      <View style={styles.walletWrapper}>
        <Text style={styles.walletText}>💰 Wallet Balance 💰</Text>
        <Text style={styles.walletAmount}>${walletBalance.toFixed(2)}</Text>
      </View>

      
      <View style={styles.grid}>
        <TouchableOpacity
          style={styles.gridButton}
          onPress={() => navigation.navigate("Converter")}
        >
          <Text style={styles.buttonText}>Check Conversion Rate</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.gridButton}
          onPress={() => navigation.navigate("Calendar")}
        >
          <Text style={styles.buttonText}>View My Calendar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.gridButton}
          onPress={() => navigation.navigate("Checklist")}
        >
          <Text style={styles.buttonText}>View My Checklist</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.gridButton}
          onPress={() => navigation.navigate("Wallet")}
        >
          <Text style={styles.buttonText}> View My Wallet</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: "Main Menu" }}
        />
        <Stack.Screen
          name="Converter"
          component={ConverterScreen}
          options={{ title: "Currency Converter" }}
        />
       <Stack.Screen
          name="Checklist"
          component={ChecklistScreen}
          options={{ title: "Packing Checklist" }}
        />
        <Stack.Screen
          name="Calendar"
          component={CalendarScreen}
          options={{ title: "Calendar" }}
        />
        <Stack.Screen
          name="Wallet"
          component={WalletScreen}
          options={{ title: "My Wallet" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: "#EAF6F6",
    paddingTop: 40,
  },
  countdownWrapper: {
    width: "90%",
    padding: 20,
    backgroundColor: "#000000",
    borderRadius: 20,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  walletWrapper: {
    width: "90%",
    padding: 15,
    backgroundColor: "#05668D",
    borderRadius: 15,
    marginBottom: 30,
    alignItems: "center",
    elevation: 4,
  },
  walletText: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
    alignItems: "center",
  },
  walletAmount: {
    marginTop: 10,
    paddingBottom: 10,
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
    alignItems: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 20,
  },
  gridButton: {
    backgroundColor: "#02C39A",
    width: 140,
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    margin: 10,
    elevation: 4,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});
