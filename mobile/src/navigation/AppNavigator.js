// src/navigation/AppNavigator.js
// Controls what the user sees based on whether they are logged in or not.
// - Not logged in → shows SignInScreen
// - Logged in → shows the main app screens (Home, AddMeal, History)

import React, { useState, useEffect } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { ActivityIndicator, View } from 'react-native'
import { supabase } from '../lib/supabase'

// Import all screens
import SignInScreen       from '../screens/SignInScreen'
import HomeScreen         from '../screens/HomeScreen'
import AddMealScreen      from '../screens/AddMealScreen'
import MealHistoryScreen  from '../screens/MealHistoryScreen'

// Create the stack navigator
const Stack = createNativeStackNavigator()

export default function AppNavigator() {
  // session = current logged-in user, or null
  const [session, setSession]   = useState(null)
  // loading = true while we check for an existing session
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    // Check if the user is already logged in (session saved in AsyncStorage)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Listen for login/logout events
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    // Cleanup when component unmounts
    return () => subscription.unsubscribe()
  }, [])

  // Show a loading spinner while checking session
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F0E6DA' }}>
        <ActivityIndicator size="large" color="#415B06" />
      </View>
    )
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          // Apply our brand colors to the navigation header
          headerStyle: { backgroundColor: '#415B06' },
          headerTintColor: '#F0E6DA',
          headerTitleStyle: { fontWeight: '700' },
          // Remove the default header — our screens have custom headers
          headerShown: false,
          // Slide animation between screens
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: '#F0E6DA' },
        }}
      >
        {session ? (
          // ---- Authenticated screens ----
          <>
            <Stack.Screen name="Home"       component={HomeScreen}        />
            <Stack.Screen name="AddMeal"    component={AddMealScreen}     />
            <Stack.Screen name="History"    component={MealHistoryScreen} />
          </>
        ) : (
          // ---- Unauthenticated screens ----
          <>
            <Stack.Screen name="Login" component={SignInScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}
