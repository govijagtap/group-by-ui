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
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      const res = await axios.get(`${API_URL}/deals`);
      setDeals(res.data);
    } catch (err) {
      console.error("Fetch deals error:", err);
    }
  };

  const submitJoin = async () => {
    if (!name || !mobile) {
      alert("Enter all details");
      return;
    }

    try {
      await axios.post(`${API_URL}/deals/${selectedDeal}/join`, {
        name,
        mobile,
      });

      setShowForm(false);
      setName("");
      setMobile("");
      setSelectedDeal(null);

      fetchDeals();
    } catch (err) {
      console.error("Submit join error:", err);
    }
  };

  const renderItem = ({ item }) => {
    const progress = item.requiredUsers ? item.joinedUsers / item.requiredUsers : 0;
    const dealId = item.id ?? item._id;

    return (
      <View style={styles.card}>
        <Text style={styles.title}>{item.title}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.dealPrice}>₹{item.dealPrice}</Text>
          <Text style={styles.originalPrice}>₹{item.originalPrice}</Text>
        </View>

        {/* Progress Bar */}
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
            if (!dealId) return;
            setSelectedDeal(dealId);
            setShowForm(true);
          }}
        >
          <Text style={styles.joinText}>Join Now</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🔥 Trending Deals</Text>

      <FlatList
        data={deals}
        keyExtractor={(item, index) => ((item.id ?? item._id ?? index).toString())}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />

      {/* Bottom Sheet Form */}
      {showForm && (
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <Text style={styles.formTitle}>Join Deal</Text>

            <TextInput
              placeholder="Full Name"
              value={name}
              onChangeText={setName}
              style={styles.input}
            />

            <TextInput
              placeholder="Mobile Number"
              value={mobile}
              onChangeText={setMobile}
              keyboardType="numeric"
              style={styles.input}
            />

            <TouchableOpacity style={styles.submitBtn} onPress={submitJoin}>
              <Text style={styles.btnText}>Confirm Join</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                setShowForm(false);
                setSelectedDeal(null);
              }}
            >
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
    paddingTop: 50,
    paddingHorizontal: 15,
    backgroundColor: "#f5f7fb",
  },

  header: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#111",
  },

  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 18,
    marginBottom: 18,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    color: "#222",
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  dealPrice: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#27ae60",
    marginRight: 10,
  },

  originalPrice: {
    fontSize: 14,
    textDecorationLine: "line-through",
    color: "#aaa",
  },

  /* Progress Bar */
  progressBarBg: {
    height: 8,
    backgroundColor: "#eee",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 6,
  },

  progressBarFill: {
    height: 8,
    backgroundColor: "#3498db",
  },

  progressText: {
    fontSize: 13,
    color: "#666",
    marginBottom: 12,
  },

  joinBtn: {
    backgroundColor: "#111",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  joinText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },

  /* Bottom Sheet */
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  sheet: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  formTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },

  input: {
    borderWidth: 1,
    borderColor: "#eee",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: "#fafafa",
  },

  submitBtn: {
    backgroundColor: "#27ae60",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

  cancelBtn: {
    marginTop: 10,
    alignItems: "center",
  },

  cancelText: {
    color: "#999",
    fontSize: 14,
  },
});