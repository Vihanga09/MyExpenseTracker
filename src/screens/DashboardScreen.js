// src/screens/DashboardScreen.js
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export default function DashboardScreen({ route }) {
  const { expenses, budget, setBudget } = route.params;
  const [budgetInput, setBudgetInput] = useState('');

  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const remainingBalance = budget - totalExpense;

  // Cloud Budget එක Update කරන ක්‍රමය
  const updateBudget = async () => {
    if (budgetInput.trim() === '' || isNaN(budgetInput)) {
      alert('Please enter a valid number for Budget!');
      return;
    }
    try {
      await setDoc(doc(db, "settings", "monthly_budget"), {
        limit: parseFloat(budgetInput)
      });
      setBudget(parseFloat(budgetInput));
      setBudgetInput('');
      alert('Budget updated successfully! 🎯');
    } catch (error) {
      alert(error.message);
    }
  };

  // 🔥 Fully Advance Feature: JSON Backup & Export System
  const exportBackupJSON = () => {
    if (expenses.length === 0) {
      alert("No data available to backup!");
      return;
    }
    const backupData = {
      monthlyBudget: budget,
      totalSpent: totalExpense,
      exportedAt: new Date().toISOString(),
      transactions: expenses
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(backupData, null, 2))}`;
    
    // Web Browser එකක් ඇතුළේ ෆයිල් එකක් ඔටෝ ඩවුන්ලෝඩ් කරවන ක්‍රමය
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `Expense_Backup_${new Date().toLocaleDateString()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <View style={styles.screenContainer}>
      <Text style={styles.welcomeText}>Welcome Back, Parinda 👋</Text>

      {/* Modern Budget Card - Over-budget නම් රතු පාට වෙනවා */}
      <View style={[styles.dashboardCard, remainingBalance < 0 ? styles.alertCard : styles.normalCard]}>
        <Text style={styles.cardLabel}>Remaining Balance</Text>
        <Text style={styles.cardMainValue}>Rs. {remainingBalance.toFixed(2)}</Text>
        
        <View style={styles.cardRow}>
          <Text style={styles.cardSubText}>Budget: Rs. {budget}</Text>
          <Text style={styles.cardSubText}>Spent: Rs. {totalExpense}</Text>
        </View>

        {remainingBalance < 0 && (
          <Text style={styles.warningText}>⚠️ Warning: Budget Exceeded!</Text>
        )}
      </View>

      {/* Set Budget Form */}
      <View style={styles.innerFormCard}>
        <Text style={styles.formTitle}>Set Monthly Budget Limit</Text>
        <TextInput
          style={styles.globalInput}
          placeholder="Enter Budget (e.g., 60000)"
          keyboardType="numeric"
          value={budgetInput}
          onChangeText={(text) => setBudgetInput(text)}
        />
        <TouchableOpacity style={styles.primaryButton} onPress={updateBudget}>
          <Text style={styles.primaryButtonText}>Update Budget</Text>
        </TouchableOpacity>
      </View>

      {/* Backup Section */}
      <TouchableOpacity style={[styles.primaryButton, styles.backupBtn]} onPress={exportBackupJSON}>
        <Text style={styles.primaryButtonText}>📥 Download JSON Backup</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: '#f9fafb', padding: 20, alignItems: 'center' },
  welcomeText: { fontSize: 20, fontWeight: '600', color: '#1f2937', alignSelf: 'flex-start', marginBottom: 20 },
  dashboardCard: { width: '100%', padding: 25, borderRadius: 24, marginBottom: 25, elevation: 6 },
  normalCard: { backgroundColor: '#6366f1' },
  alertCard: { backgroundColor: '#ef4444' },
  cardLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '500' },
  cardMainValue: { color: '#fff', fontSize: 34, fontWeight: 'bold', marginVertical: 8 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.4)', paddingTop: 12 },
  cardSubText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  warningText: { color: '#fff', fontWeight: 'bold', marginTop: 12, textAlign: 'center', backgroundColor: 'rgba(0,0,0,0.15)', padding: 8, borderRadius: 10 },
  innerFormCard: { width: '100%', backgroundColor: '#fff', padding: 20, borderRadius: 20, elevation: 4, marginBottom: 20 },
  formTitle: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 15 },
  globalInput: { backgroundColor: '#f5f5f7', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 15, fontSize: 16 },
  primaryButton: { backgroundColor: '#8b5cf6', padding: 16, borderRadius: 12, alignItems: 'center', width: '100%' },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  backupBtn: { backgroundColor: '#10b981', marginTop: 10 }
});