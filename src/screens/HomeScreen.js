import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import AwesomeAlert from 'react-native-awesome-alerts';
import { useTheme } from '../context/ThemeContext';

function HomeScreen() {
  const { theme } = useTheme();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense'); // 'expense' or 'income'
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch real-time data from Cloud Firestore on component mount
  useEffect(() => {
    const q = query(collection(db, "expenses"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const expensesArray = [];
      querySnapshot.forEach((doc) => {
        expensesArray.push({ ...doc.data(), id: doc.id });
      });
      setExpenses(expensesArray);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Function to add or update an expense/income
  const saveTransaction = async () => {
    if (title.trim() === '' || amount.trim() === '') {
      alert('Please fill in both the description and the amount!');
      return;
    }

    try {
      if (editingId) {
        // Update existing transaction
        await updateDoc(doc(db, "expenses", editingId), {
          title: title,
          amount: parseFloat(amount),
          type: type,
          updatedAt: new Date()
        });
        setSuccessMessage(`${type === 'expense' ? 'Expense' : 'Income'} updated successfully!`);
        setShowSuccessAlert(true);
        setEditingId(null);
      } else {
        // Add new transaction
        await addDoc(collection(db, "expenses"), {
          title: title,
          amount: parseFloat(amount),
          type: type,
          createdAt: new Date()
        });
        setSuccessMessage(`${type === 'expense' ? 'Expense' : 'Income'} added successfully!`);
        setShowSuccessAlert(true);
      }
      
      // Clear the input fields after successful submission
      setTitle('');
      setAmount('');
      setType('expense');
    } catch (error) {
      alert("Error saving data to Cloud: " + error.message);
    }
  };

  // Function to delete a transaction
  const deleteTransaction = async (id) => {
    setDeleteId(id);
    setShowDeleteAlert(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (deleteId) {
      try {
        await deleteDoc(doc(db, "expenses", deleteId));
        setShowDeleteAlert(false);
        setDeleteId(null);
        setSuccessMessage('Transaction deleted successfully!');
        setShowSuccessAlert(true);
      } catch (error) {
        alert("Error deleting transaction: " + error.message);
        setShowDeleteAlert(false);
      }
    }
  };

  // Function to edit a transaction
  const editTransaction = (item) => {
    setTitle(item.title);
    setAmount(item.amount.toString());
    setType(item.type || 'expense');
    setEditingId(item.id);
  };

  // Calculate totals
  const totalExpense = expenses
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);
  
  const totalIncome = expenses
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0);

  const netAmount = totalIncome - totalExpense;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.mainTitle, { color: theme.colors.text }]}>My Expense Tracker</Text>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View style={[styles.summaryCard, { backgroundColor: '#10b981' }]}>
          <Text style={styles.summaryLabel}>Income</Text>
          <Text style={styles.summaryAmount}>Rs. {totalIncome.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#ef4444' }]}>
          <Text style={styles.summaryLabel}>Expense</Text>
          <Text style={styles.summaryAmount}>Rs. {totalExpense.toFixed(2)}</Text>
        </View>
      </View>

      {/* Net Amount Card */}
      <View style={[styles.totalCard, { backgroundColor: netAmount >= 0 ? '#3b82f6' : '#f97316' }]}>
        <Text style={styles.totalLabel}>Net Balance</Text>
        <Text style={styles.totalAmount}>Rs. {netAmount.toFixed(2)}</Text>
      </View>

      {/* User Input Form */}
      <View style={[styles.inputContainer, { backgroundColor: theme.colors.card }]}>
        <TextInput
          style={[styles.input, { 
            backgroundColor: theme.colors.inputBg,
            color: theme.colors.text,
            borderColor: theme.colors.inputBorder
          }]}
          placeholder="Description (e.g., Dinner)"
          placeholderTextColor={theme.colors.textTertiary}
          value={title}
          onChangeText={(text) => setTitle(text)}
        />
        <TextInput
          style={[styles.input, { 
            backgroundColor: theme.colors.inputBg,
            color: theme.colors.text,
            borderColor: theme.colors.inputBorder
          }]}
          placeholder="Amount (Rs.)"
          placeholderTextColor={theme.colors.textTertiary}
          keyboardType="numeric"
          value={amount}
          onChangeText={(text) => setAmount(text)}
        />

        {/* Type Toggle */}
        <View style={styles.typeToggle}>
          <TouchableOpacity
            style={[
              styles.typeButton, 
              type === 'expense' && { 
                borderColor: theme.colors.primary,
                backgroundColor: theme.mode === 'dark' ? '#2e1065' : '#ede9fe'
              },
              { borderColor: theme.colors.border }
            ]}
            onPress={() => setType('expense')}
          >
            <Text style={[
              styles.typeButtonText, 
              type === 'expense' && { color: theme.colors.primary }
            ]}>
              Expense
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.typeButton, 
              type === 'income' && { 
                borderColor: theme.colors.primary,
                backgroundColor: theme.mode === 'dark' ? '#2e1065' : '#ede9fe'
              },
              { borderColor: theme.colors.border }
            ]}
            onPress={() => setType('income')}
          >
            <Text style={[
              styles.typeButtonText, 
              type === 'income' && { color: theme.colors.primary }
            ]}>
              Income
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.button, { backgroundColor: theme.colors.primary }]} 
          onPress={saveTransaction}
        >
          <Text style={styles.buttonText}>
            {editingId ? 'Update' : 'Add'} {type === 'expense' ? 'Expense' : 'Income'}
          </Text>
        </TouchableOpacity>
        
        {editingId && (
          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.colors.textSecondary }]} 
            onPress={() => {
              setEditingId(null);
              setTitle('');
              setAmount('');
              setType('expense');
            }}
          >
            <Text style={styles.buttonText}>Cancel Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={[styles.subTitle, { color: theme.colors.text }]}>Recent Transactions:</Text>
      
      {/* Show loading spinner while fetching data, else render the list */}
      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} />
      ) : (
        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={true}>
          {expenses.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No transactions yet. Start by adding one!</Text>
          ) : (
            expenses.map((item) => (
              <View 
                key={item.id} 
                style={[
                  styles.itemCard, 
                  { 
                    backgroundColor: theme.colors.card,
                    borderLeftColor: item.type === 'expense' ? '#ef4444' : '#10b981'
                  }
                ]}
              >
                <View style={styles.itemContent}>
                  <Text style={[styles.itemTitle, { color: theme.colors.text }]}>{item.title}</Text>
                  <Text style={[
                    styles.itemType,
                    { color: item.type === 'expense' ? '#ef4444' : '#10b981' }
                  ]}>
                    {item.type === 'expense' ? 'Expense' : 'Income'}
                  </Text>
                </View>
                <View style={styles.itemActions}>
                  <Text style={[
                    styles.itemAmount,
                    { color: item.type === 'expense' ? '#ef4444' : '#10b981' }
                  ]}>
                    {item.type === 'expense' ? '-' : '+'} Rs. {item.amount.toFixed(2)}
                  </Text>
                  <TouchableOpacity 
                    style={styles.editBtn}
                    onPress={() => editTransaction(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.editBtnText}>✏️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.deleteBtn}
                    onPress={() => deleteTransaction(item.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.deleteBtnText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* SweetAlert Style Delete Confirmation */}
      <AwesomeAlert
        show={showDeleteAlert}
        showProgress={false}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? This action cannot be undone."
        closeOnTouchOutside={true}
        closeOnHardwareBackPress={false}
        showCancelButton={true}
        showConfirmButton={true}
        cancelText="Cancel"
        confirmText="Delete"
        confirmButtonColor="#ef4444"
        cancelButtonColor={theme.colors.textSecondary}
        onCancelPressed={() => {
          setShowDeleteAlert(false);
          setDeleteId(null);
        }}
        onConfirmPressed={confirmDelete}
        titleStyle={{ fontSize: 18, fontWeight: '700', color: theme.colors.text }}
        messageStyle={{ fontSize: 14, color: theme.colors.textSecondary }}
        contentContainerStyle={{ backgroundColor: theme.colors.card }}
        actionContainerStyle={{ gap: 10 }}
      />

      {/* SweetAlert Style Success Alert */}
      <AwesomeAlert
        show={showSuccessAlert}
        showProgress={false}
        title="Success"
        message={successMessage}
        closeOnTouchOutside={true}
        closeOnHardwareBackPress={false}
        showConfirmButton={true}
        confirmText="OK"
        confirmButtonColor="#10b981"
        onConfirmPressed={() => setShowSuccessAlert(false)}
        titleStyle={{ fontSize: 18, fontWeight: '700', color: theme.colors.text }}
        messageStyle={{ fontSize: 14, color: theme.colors.textSecondary }}
        contentContainerStyle={{ backgroundColor: theme.colors.card }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 30,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 15,
    letterSpacing: -0.5,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  summaryLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '500',
  },
  summaryAmount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  totalCard: {
    width: '100%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  totalLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  totalAmount: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  inputContainer: {
    width: '100%',
    padding: 16,
    borderRadius: 16,
    elevation: 3,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  input: {
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    fontSize: 13,
    borderWidth: 1,
  },
  typeToggle: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 8,
  },
  typeButton: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
  },
  typeButtonActive: {
    borderColor: '#8b5cf6',
    backgroundColor: '#ede9fe',
  },
  typeButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
  },
  typeButtonTextActive: {
    color: '#8b5cf6',
  },
  button: {
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
    elevation: 3,
    shadowColor: '#8b5cf6',
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  subTitle: {
    fontSize: 14,
    fontWeight: '600',
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  listContainer: {
    width: '100%',
    flex: 1,
    marginBottom: 20,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 14,
    marginTop: 20,
  },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    borderLeftWidth: 4,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  itemType: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 3,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    minWidth: 90,
    textAlign: 'right',
  },
  editBtn: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 40,
    minHeight: 40,
  },
  editBtnText: {
    fontSize: 14,
  },
  deleteBtn: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 40,
    minHeight: 40,
  },
  deleteBtnText: {
    fontSize: 14,
  },
});

export default HomeScreen;
