// App.js
import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { collection, onSnapshot, query, orderBy, doc, getDoc } from 'firebase/firestore';

// Import Screens (Added Onboarding Screen)
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import StatsScreen from './src/screens/StatsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Import Theme & Firebase Config
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { db } from './src/config/firebase';

// Navigators Instances
const RootStack = createNativeStackNavigator(); // Root Stack for Onboarding vs Main App flow
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Stack Navigators for Tabs (Keeping your existing architecture)
function HomeStackNavigator({ route }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="HomeTab"
        component={HomeScreen}
        initialParams={route.params} // Passing firebase data down to HomeScreen
      />
    </Stack.Navigator>
  );
}

function StatsStackNavigator({ route }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="StatsTab"
        component={StatsScreen}
        initialParams={route.params} // Passing firebase data down to StatsScreen
      />
    </Stack.Navigator>
  );
}

function SettingsStackNavigator({ route }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="SettingsTab"
        component={SettingsScreen}
        initialParams={route.params} // Passing budget/theme helpers if needed
      />
    </Stack.Navigator>
  );
}

// Main Tab Navigation Component
function TabNavigatorContent({ route }) {
  const { theme, isDarkMode } = useTheme();
  const { statePacket } = route.params; // Extracting the live data packet

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBarBg,
          borderTopColor: theme.colors.tabBarBorder,
          borderTopWidth: 1,
          paddingBottom: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 5,
          color: theme.colors.text,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        initialParams={statePacket} // Passing packet to stack
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text>,
        }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsStackNavigator}
        initialParams={statePacket}
        options={{
          tabBarLabel: 'Stats',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📊</Text>,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsStackNavigator}
        initialParams={statePacket}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>{isDarkMode ? '🌙' : '☀️'}</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

// Application Content Wrapper to utilize Context and Firebase Stream
function AppContent() {
  const { theme } = useTheme();
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Fetch live Budget Config from Firebase Cloud
    const fetchBudget = async () => {
      try {
        const docRef = doc(db, "settings", "monthly_budget");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setBudget(docSnap.data().limit);
        }
      } catch (error) {
        console.log("Error fetching budget:", error.message);
      }
    };
    fetchBudget();

    // 2. Stream Expenses Live Collection in Real-time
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

  // Show customized spinner matching your active theme color while cloud loading
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.tabBarBg }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 12, color: theme.colors.text, fontWeight: '500' }}>Synchronizing with Cloud...</Text>
      </View>
    );
  }

  // Unified state packet containing references to pass down dynamically
  const statePacket = { expenses, budget, setBudget };

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {/* 1️⃣ First Screen: User sees the animated onboarding presentation */}
        <RootStack.Screen name="Onboarding" component={OnboardingScreen} />

        {/* 2️⃣ Main App Access Layer: Contains the core bottom tab navigations */}
        <RootStack.Screen
          name="MainApp"
          component={TabNavigatorContent}
          initialParams={{ statePacket }}
        />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

// 🚀 Root Export Component
export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}