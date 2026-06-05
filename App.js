import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';

// Import the required Firebase modules
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy } from 'firebase/firestore';

// Your live Firebase configuration credentials
const firebaseConfig = {
  apiKey: "AIzaSyA-5_3oAZqIXDfQa_DgV3RlTYOn_9iQIGM",
  authDomain: "myexpensetrackerapp-b4c19.firebaseapp.com",
  projectId: "myexpensetrackerapp-b4c19",
  storageBucket: "myexpensetrackerapp-b4c19.firebasestorage.app",
  messagingSenderId: "815721703938",
  appId: "1:815721703938:web:6f967180cd4affe5acd51b"
};

// Initialize Firebase and Cloud Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function App() {
  // States for capturing user input and handling data loading
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch real-time data from Cloud Firestore on component mount
  useEffect(() => {
    // Query to fetch 'expenses' collection ordered by creation time (newest first)
    const q = query(collection(db, "expenses"), orderBy("createdAt", "desc"));
    
    // Listen for real-time updates in the collection
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const expensesArray = [];
      querySnapshot.forEach((doc) => {
        expensesArray.push({ ...doc.data(), id: doc.id });
      });
      setExpenses(expensesArray); // Update UI state with the fetched data
      setLoading(false); // Stop showing the loading animation
    });

    // Clean up the listener when the component unmounts
    return () => unsubscribe();
  }, []);

  // Function to send a new expense entry to Firebase
  const addExpense = async () => {
    if (title.trim() === '' || amount.trim() === '') {
      alert('Please fill in both the description and the amount!');
      return;
    }

    try {
      // Add a new document to the 'expenses' collection
      await addDoc(collection(db, "expenses"), {
        title: title,
        amount: parseFloat(amount), // Convert string input into a number
        createdAt: new Date() // Timestamp for sorting
      });
      
      // Clear the input fields after successful submission
      setTitle('');
      setAmount('');
    } catch (error) {
      alert("Error adding data to Cloud: " + error.message);
    }
  };

  // Calculate the total expense by summing up the amounts array
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <View style={styles.container}>
      <Text style={styles.mainTitle}>Cloud Expense Tracker ☁️</Text>

      {/* Total Expense Display Card */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Expense:</Text>
        <Text style={styles.totalAmount}>Rs. {totalExpense.toFixed(2)}</Text>
      </View>

      {/* User Input Form */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Expense Description (e.g., Dinner)"
          value={title}
          onChangeText={(text) => setTitle(text)}
        />
        <TextInput
          style={styles.input}
          placeholder="Amount (Rs.)"
          keyboardType="numeric"
          value={amount}
          onChangeText={(text) => setAmount(text)}
        />
        <TouchableOpacity style={styles.button} onPress={addExpense}>
          <Text style={styles.buttonText}>Add Expense</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subTitle}>Recent Expenses (Cloud Data):</Text>
      
      {/* Show loading spinner while fetching data, else render the list */}
      {loading ? (
        <ActivityIndicator size="large" color="#8b5cf6" />
      ) : (
        <ScrollView style={styles.listContainer}>
          {expenses.map((item) => (
            <View key={item.id} style={styles.itemCard}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemAmount}>Rs. {item.amount.toFixed(2)}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

// Global Stylesheet
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    paddingTop: 50,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 25,
    letterSpacing: -0.5,
  },
  totalCard: {
    backgroundColor: '#6366f1',
    width: '100%',
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 25,
    elevation: 8,
    shadowColor: '#6366f1',
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  totalLabel: {
    color: '#fff',
    fontSize: 16,
  },
  totalAmount: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 5,
  },
  inputContainer: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    elevation: 5,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  input: {
    backgroundColor: '#f5f5f7',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    color: '#1f2937',
  },
  button: {
    backgroundColor: '#8b5cf6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    elevation: 4,
    shadowColor: '#8b5cf6',
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  subTitle: {
    fontSize: 18,
    fontWeight: '600',
    alignSelf: 'flex-start',
    marginBottom: 15,
    color: '#374151',
    letterSpacing: -0.3,
  },
  listContainer: {
    width: '100%',
  },
  itemCard: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#8b5cf6',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  itemAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#c0392b',
  },
});