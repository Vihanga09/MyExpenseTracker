// src/screens/AddExpenseScreen.js
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export default function AddExpenseScreen({ route, navigation }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const { budget, expenses } = route.params;

  const addExpense = async () => {
    if (title.trim() === '' || amount.trim() === '') {
      alert('Please fill in all fields!');
      return;
    }

    const currentTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
    const newAmount = parseFloat(amount);

    // Smart Advance Check: Alert if budget limit is about to exceed
    if (currentTotal + newAmount > budget) {
      alert('⚠️ Alert: Adding this item will exceed your monthly budget limit!');
    }

    try {
      await addDoc(collection(db, "expenses"), {
        title: title,
        amount: newAmount,
        createdAt: new Date()
      });
      setTitle('');
      setAmount('');
      alert('Expense added successfully! 🎉');
      navigation.navigate('Dashboard'); // Auto redirect to dashboard
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <View style={styles.screenContainer}>
      <View style={styles.innerFormCard}>
        <Text style={styles.formTitle}>Log a New Expense</Text>
        <TextInput
          style={styles.globalInput}
          placeholder="Expense Description (e.g., Book)"
          value={title}
          onChangeText={(text) => setTitle(text)}
        />
        <TextInput
          style={styles.globalInput}
          placeholder="Amount (Rs.)"
          keyboardType="numeric"
          value={amount}
          onChangeText={(text) => setAmount(text)}
        />
        <TouchableOpacity style={styles.primaryButton} onPress={addExpense}>
          <Text style={styles.primaryButtonText}>Save to Firebase</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: '#f9fafb', padding: 20, justifyContent: 'center', alignItems: 'center' },
  innerFormCard: { width: '100%', backgroundColor: '#fff', padding: 20, borderRadius: 20, elevation: 4 },
  formTitle: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 15 },
  globalInput: { backgroundColor: '#f5f5f7', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 15, fontSize: 16 },
  primaryButton: { backgroundColor: '#8b5cf6', padding: 16, borderRadius: 12, alignItems: 'center', width: '100%' },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' }
});