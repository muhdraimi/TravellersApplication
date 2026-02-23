import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import RNPickerSelect from "react-native-picker-select";

export default function ConverterScreen({ navigation }) {
  const [amount, setAmount] = useState("1");
  const [base, setBase] = useState("USD");
  const [target, setTarget] = useState("EUR");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  // Live rate state
  const [liveRate, setLiveRate] = useState(null);
  const [rateLoading, setRateLoading] = useState(true);
  const [rateError, setRateError] = useState("");

  // ✅ Conversion history
  const [history, setHistory] = useState([]);

  const currencyItems = [
    { label: "USD - US Dollar", value: "USD" },
    { label: "EUR - Euro", value: "EUR" },
    { label: "JPY - Japanese Yen", value: "JPY" },
    { label: "GBP - British Pound", value: "GBP" },
    { label: "SGD - Singapore Dollar", value: "SGD" },
  ];

  // Fetch live exchange rate
  const fetchLiveRate = async () => {
    setRateLoading(true);
    setRateError("");
    try {
      const res = await fetch(
        `https://api.frankfurter.app/latest?from=${base}&to=${target}`
      );
      const data = await res.json();
      if (data && data.rates && data.rates[target]) {
        setLiveRate(data.rates[target]);
      } else {
        setRateError("⚠️ Failed to fetch rate");
      }
    } catch (err) {
      console.error(err);
      setRateError("🚨 Network error");
    } finally {
      setRateLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveRate();
  }, [base, target]);

  // Convert currency with amount
  const convertCurrency = async () => {
    setResult("");
    setLoading(true);
    try {
      const res = await fetch(
        `https://api.frankfurter.app/latest?amount=${amount}&from=${base}&to=${target}`
      );
      const data = await res.json();
      if (data && data.rates && data.rates[target]) {
        const converted = data.rates[target].toFixed(2);
        const conversionText = `${amount} ${base} = ${converted} ${target}`;
        setResult(conversionText);

        // ✅ Add to history
        setHistory((prev) => [
          ...prev,
          {
            date: new Date().toISOString().split("T")[0], // yyyy-mm-dd
            base,
            target,
            amount,
            result: converted,
          },
        ]);
      } else {
        setResult("⚠️ Conversion failed");
      }
    } catch (err) {
      console.error(err);
      setResult("🚨 Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Currency Converter</Text>

      <View style={styles.card}>
        {/* Live exchange rate */}
        <Text style={styles.label}>💱 Live Rate</Text>
        {rateLoading ? (
          <Text style={styles.rateLoading}>⏳ Loading...</Text>
        ) : rateError ? (
          <Text style={styles.rateError}>{rateError}</Text>
        ) : (
          <Text style={styles.rate}>
            1 {base} = {liveRate.toFixed(4)} {target}
          </Text>
        )}

        <Text style={styles.label}>💵 Amount</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
          placeholder="Enter amount"
        />

        <Text style={styles.label}>From</Text>
        <RNPickerSelect
          onValueChange={(v) => setBase(v)}
          value={base}
          items={currencyItems}
          style={{ inputAndroid: styles.input, inputIOS: styles.input }}
          useNativeAndroidPickerStyle={false}
          placeholder={{}}
        />

        <Text style={styles.label}>To</Text>
        <RNPickerSelect
          onValueChange={(v) => setTarget(v)}
          value={target}
          items={currencyItems}
          style={{ inputAndroid: styles.input, inputIOS: styles.input }}
          useNativeAndroidPickerStyle={false}
          placeholder={{}}
        />

        <TouchableOpacity style={styles.button} onPress={convertCurrency}>
          <Text style={styles.buttonText}>Convert</Text>
        </TouchableOpacity>

        {loading && <Text style={styles.result}>⏳ Converting...</Text>}
        {result !== "" && <Text style={styles.result}>{result}</Text>}

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 50,
    backgroundColor: "#EAF6F6",
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#05668D",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 5,
  },
  label: { marginTop: 12, fontWeight: "600", fontSize: 16, color: "#028090" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginTop: 6,
    marginBottom: 12,
    backgroundColor: "#FAFAFA",
    fontSize: 16,
  },
  button: {
    marginTop: 15,
    backgroundColor: "#02C39A",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  result: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 25,
    textAlign: "center",
    color: "#05668D",
  },
  rate: { fontSize: 18, fontWeight: "bold", color: "#02C39A", marginBottom: 10 },
  rateLoading: { fontSize: 16, color: "#888", marginBottom: 10 },
  rateError: { fontSize: 16, color: "red", marginBottom: 10 },
});
