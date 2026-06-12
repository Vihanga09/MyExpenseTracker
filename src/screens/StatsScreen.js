import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator } from 'react-native';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useTheme } from '../context/ThemeContext';

export default function StatsScreen() {
  const { theme } = useTheme();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "expenses"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const expensesArray = [];
      querySnapshot.forEach((doc) => {
        expensesArray.push({ ...doc.data(), id: doc.id });
      });
      setExpenses(expensesArray);
      setLoading(false);
    }, (err) => {
      console.log('Firestore error:', err);
      setError(err.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const totalExpense = expenses
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);
  
  const totalIncome = expenses
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0);
  
  const expenseItems = expenses.filter(item => item.type === 'expense');
  const incomeItems = expenses.filter(item => item.type === 'income');
  
  const averageExpense = expenseItems.length > 0 ? (totalExpense / expenseItems.length).toFixed(2) : 0;
  const maxExpense = expenseItems.length > 0 ? Math.max(...expenseItems.map(item => item.amount)) : 0;
  const minExpense = expenseItems.length > 0 ? Math.min(...expenseItems.map(item => item.amount)) : 0;
  
  const averageIncome = incomeItems.length > 0 ? (totalIncome / incomeItems.length).toFixed(2) : 0;
  const maxIncome = incomeItems.length > 0 ? Math.max(...incomeItems.map(item => item.amount)) : 0;
  const minIncome = incomeItems.length > 0 ? Math.min(...incomeItems.map(item => item.amount)) : 0;
  
  const netBalance = totalIncome - totalExpense;

  return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.mainTitle, { color: theme.colors.text }]}>Statistics 📊</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#8b5cf6" />
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ color: theme.colors.danger, fontSize: 16, textAlign: 'center' }}>Failed to load stats</Text>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 13, marginTop: 8, textAlign: 'center' }}>{error}</Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          {/* Net Balance */}
          <View style={[styles.statCard, { backgroundColor: netBalance >= 0 ? '#3b82f6' : '#f97316' }]}>
            <Text style={styles.statLabel}>Net Balance</Text>
            <Text style={styles.statValue}>Rs. {netBalance.toFixed(2)}</Text>
          </View>

          {/* EXPENSE SECTION */}
          <Text style={styles.sectionTitle}>💸 Expenses</Text>
          
          <View style={[styles.statCard, { backgroundColor: '#ef4444' }]}>
            <Text style={styles.statLabel}>Total Expense</Text>
            <Text style={styles.statValue}>Rs. {totalExpense.toFixed(2)}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#f87171' }]}>
            <Text style={styles.statLabel}>Average Expense</Text>
            <Text style={styles.statValue}>Rs. {averageExpense}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#fca5a5' }]}>
            <Text style={styles.statLabel}>Highest Expense</Text>
            <Text style={styles.statValue}>Rs. {maxExpense.toFixed(2)}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#fecaca' }]}>
            <Text style={styles.statLabel}>Lowest Expense</Text>
            <Text style={styles.statValue}>Rs. {minExpense.toFixed(2)}</Text>
          </View>

          {/* INCOME SECTION */}
          <Text style={styles.sectionTitle}>💰 Income</Text>
          
          <View style={[styles.statCard, { backgroundColor: '#10b981' }]}>
            <Text style={styles.statLabel}>Total Income</Text>
            <Text style={styles.statValue}>Rs. {totalIncome.toFixed(2)}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#34d399' }]}>
            <Text style={styles.statLabel}>Average Income</Text>
            <Text style={styles.statValue}>Rs. {averageIncome}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#6ee7b7' }]}>
            <Text style={styles.statLabel}>Highest Income</Text>
            <Text style={styles.statValue}>Rs. {maxIncome.toFixed(2)}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#a7f3d0' }]}>
            <Text style={styles.statLabel}>Lowest Income</Text>
            <Text style={styles.statValue}>Rs. {minIncome.toFixed(2)}</Text>
          </View>

          {/* SUMMARY SECTION */}
          <Text style={styles.sectionTitle}>📈 Summary</Text>
          
          <View style={[styles.statCard, { backgroundColor: '#8b5cf6' }]}>
            <Text style={styles.statLabel}>Total Transactions</Text>
            <Text style={styles.statValue}>{expenses.length}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#a78bfa' }]}>
            <Text style={styles.statLabel}>Expense Transactions</Text>
            <Text style={styles.statValue}>{expenseItems.length}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#c4b5fd' }]}>
            <Text style={styles.statLabel}>Income Transactions</Text>
            <Text style={styles.statValue}>{incomeItems.length}</Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    paddingTop: 30,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 15,
    letterSpacing: -0.5,
  },
  scrollContainer: {
    width: '100%',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 20,
    marginBottom: 12,
    alignSelf: 'flex-start',
    paddingLeft: 4,
  },
  statCard: {
    backgroundColor: '#6366f1',
    width: '100%',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  statValue: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 8,
  },
});
