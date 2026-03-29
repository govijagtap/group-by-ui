import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

const API_URL = "http://192.168.1.4:8080/comrade";

export default function App() {
  const [deals, setDeals] = useState([]);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
    fetchDeals();
  }, []);

  const loadUser = async () => {
    const saved = await AsyncStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));
  };

  const fetchDeals = async () => {
    try {
      const res = await axios.get(`${API_URL}/deals`);
      setDeals(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const sendOtp = async () => {
    if (!mobile) return alert("Enter mobile number");
    try {
      await axios.post(`${API_URL}/auth/send-otp`, { mobile });
      setOtpSent(true);
    } catch {
      alert("Failed to send OTP");
    }
  };

  const verifyOtp = async () => {
    if (!otp || !name) return alert("Enter OTP & Name");

    try {
      const res = await axios.post(`${API_URL}/auth/verify-otp`, {
        mobile,
        otp,
        name,
      });

      const data = res.data;

      if (!data.success) return alert(data.message);

      const userData = {
        token: data.token,
        mobile,
        name,
      };

      setUser(userData);
      await AsyncStorage.setItem("user", JSON.stringify(userData));

      if (selectedDeal) {
        await joinDeal(selectedDeal, data.token);
      }

      resetForm();
    } catch {
      alert("Invalid OTP");
    }
  };

  const joinDeal = async (dealId, tokenParam) => {
    const token = tokenParam || user?.token;

    if (!token) return alert("Login first");

    try {
      const res = await axios.post(
        `${API_URL}/deals/${dealId}/join`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(res.data.message);

      if (res.data.success) fetchDeals();
    } catch {
      alert("Something went wrong");
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setName("");
    setMobile("");
    setOtp("");
    setOtpSent(false);
    setSelectedDeal(null);
  };

  const renderItem = ({ item }) => {
    const progress = item.requiredUsers
      ? item.joinedUsers / item.requiredUsers
      : 0;

    return (
      <View style={styles.card}>
        <Text style={styles.title}>{item.title}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.dealPrice}>₹{item.dealPrice}</Text>
          <Text style={styles.originalPrice}>₹{item.originalPrice}</Text>
        </View>

        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progress * 100}%` },
            ]}
          />
        </View>

        <Text style={styles.progressText}>
          {item.joinedUsers} joined • {item.requiredUsers} needed
        </Text>

        <TouchableOpacity
          style={styles.joinBtn}
          onPress={() => {
            if (!user) {
              setSelectedDeal(item.id);
              setShowForm(true);
            } else {
              joinDeal(item.id);
            }
          }}
        >
          <Text style={styles.joinText}>
            {user ? "Join Deal" : "Login to Join"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.headerBox}>
        <Text style={styles.header}>🔥 Group Deals</Text>
        {user && <Text style={styles.welcome}>Hi, {user.name}</Text>}
      </View>

      {!user && (
        <TouchableOpacity onPress={() => setShowForm(true)}>
          <Text style={styles.loginLink}>Login / Signup</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={deals}
        keyExtractor={(item, index) =>
          (item.id ?? index).toString()
        }
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />

      {/* LOGIN SHEET */}
      {showForm && (
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <Text style={styles.formTitle}>Welcome 👋</Text>

            {!otpSent ? (
              <>
                <TextInput
                  placeholder="Mobile Number"
                  value={mobile}
                  onChangeText={setMobile}
                  keyboardType="numeric"
                  style={styles.input}
                />

                <TouchableOpacity style={styles.submitBtn} onPress={sendOtp}>
                  <Text style={styles.btnText}>Send OTP</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TextInput
                  placeholder="OTP"
                  value={otp}
                  onChangeText={setOtp}
                  style={styles.input}
                />

                <TextInput
                  placeholder="Your Name"
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                />

                <TouchableOpacity style={styles.submitBtn} onPress={verifyOtp}>
                  <Text style={styles.btnText}>Continue</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity onPress={resetForm}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
    paddingTop: 50,
    paddingHorizontal: 15,
  },

  headerBox: {
    marginBottom: 15,
  },

  header: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#fff",
  },

  welcome: {
    color: "#94a3b8",
    marginTop: 5,
  },

  loginLink: {
    color: "#38bdf8",
    marginBottom: 10,
  },

  card: {
    backgroundColor: "#1e293b",
    padding: 18,
    borderRadius: 20,
    marginBottom: 18,
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
  },

  priceRow: {
    flexDirection: "row",
    marginVertical: 10,
  },

  dealPrice: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#22c55e",
    marginRight: 10,
  },

  originalPrice: {
    textDecorationLine: "line-through",
    color: "#94a3b8",
  },

  progressBarBg: {
    height: 6,
    backgroundColor: "#334155",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressBarFill: {
    height: 6,
    backgroundColor: "#38bdf8",
  },

  progressText: {
    fontSize: 12,
    color: "#94a3b8",
    marginVertical: 8,
  },

  joinBtn: {
    backgroundColor: "#22c55e",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  joinText: {
    color: "#fff",
    fontWeight: "bold",
  },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },

  sheet: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },

  submitBtn: {
    backgroundColor: "#111",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

  cancelText: {
    marginTop: 10,
    textAlign: "center",
    color: "#999",
  },
});