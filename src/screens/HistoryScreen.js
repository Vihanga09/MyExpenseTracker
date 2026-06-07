// src/screens/HistoryScreen.js
import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';

export default function HistoryScreen({ route }) {
  const { expenses } = route.params;

  return (
    <View style={styles.screenContainer}>
      <Text style={styles.formTitle}>Transaction Ledger</Text>
      <ScrollView style={{ width: '100%' }} showsVerticalScrollIndicator={false}>
        {expenses.length === 0 ? (
          <Text style={styles.noDataText}>No transactions recorded yet.</Text>
        ) : (
          expenses.map((item) => (
            <View key={item.id} style={styles.historyItemCard}>
              <View>
                <Text style={styles.historyTitle}>{item.title}</Text>
                <Text style={styles.historyDate}>Cloud Verified</Text>
              </View>
              <Text style={styles.historyAmount}>- Rs. {item.amount.toFixed(2)}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: '#f9fafb', padding: 20 },
  formTitle: { fontSize: 18, fontWeight: '600', color: '#1f2937', marginBottom: 15 },
  noDataText: { textAlign: 'center', marginTop: 30, color: '#9ca3af', fontSize: 15 },
  historyItemCard: { backgroundColor: '#fff', width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderRadius: 14, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: '#ef4444', elevation: 2 },
  historyTitle: { fontSize: 16, fontWeight: '500', color: '#1f2937' },
  historyDate: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
  historyAmount: { fontSize: 16, fontWeight: 'bold', color: '#b91c1c' },
});