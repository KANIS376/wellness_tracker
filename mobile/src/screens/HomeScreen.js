// src/screens/HomeScreen.js
// The home dashboard screen shown after login.
// Displays a welcome message and navigation buttons to core features.

import React, { useState, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '../lib/supabase'

export default function HomeScreen({ navigation }) {
  // User's name to show in the greeting
  const [userName, setUserName] = useState('')
  // Quick stats: how many meals logged today and total
  const [todayCount, setTodayCount] = useState(0)
  const [totalCount, setTotalCount] = useState(0)

  // Fetch profile and meal counts when the screen loads
  useEffect(() => {
    fetchUserData()
  }, [])

  // Also re-fetch when the screen comes back into focus (e.g. after adding a meal)
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchUserData()
    })
    return unsubscribe
  }, [navigation])

  async function fetchUserData() {
    // Get the current authenticated user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const displayName = user.user_metadata?.full_name || user.user_metadata?.name || 'Wellness User'
    setUserName(displayName)

    // Get total and today's meal stats through an RPC helper
    const { data: stats, error: statsError } = await supabase.rpc('get_my_meal_stats')
    if (statsError) {
      console.warn('Failed to load meal stats:', statsError)
    }

    const mealStats = Array.isArray(stats) ? stats[0] : stats
    setTotalCount(mealStats?.total_count ?? 0)
    setTodayCount(mealStats?.today_count ?? 0)
  }

  // Sign the user out
  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut()
        },
      },
    ])
  }

  // Get the right greeting based on time of day
  function getGreeting() {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.userName}>{userName || 'Wellness User'} 👋</Text>
          </View>
          <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        {/* Stats cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{todayCount}</Text>
            <Text style={styles.statLabel}>Today's Meals</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalCount}</Text>
            <Text style={styles.statLabel}>Total Logged</Text>
          </View>
        </View>

        {/* Feature cards */}
        <Text style={styles.sectionTitle}>What would you like to do?</Text>

        {/* Add Meal button */}
        <TouchableOpacity
          style={[styles.featureCard, styles.featureCardPrimary]}
          onPress={() => navigation.navigate('AddMeal')}
          activeOpacity={0.85}
        >
          <Text style={styles.featureEmoji}>🍽️</Text>
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Log a Meal</Text>
            <Text style={styles.featureDesc}>Describe your meal and get an AI nutritional analysis</Text>
          </View>
          <Text style={styles.featureArrow}>→</Text>
        </TouchableOpacity>

        {/* View History button */}
        <TouchableOpacity
          style={styles.featureCard}
          onPress={() => navigation.navigate('History')}
          activeOpacity={0.85}
        >
          <Text style={styles.featureEmoji}>📋</Text>
          <View style={styles.featureText}>
            <Text style={[styles.featureTitle, { color: '#415B06' }]}>Meal History</Text>
            <Text style={styles.featureDesc}>View all your past meal entries and AI insights</Text>
          </View>
          <Text style={[styles.featureArrow, { color: '#415B06' }]}>→</Text>
        </TouchableOpacity>

        {/* Info box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>💡 How it works</Text>
          <Text style={styles.infoText}>
            1. Describe what you ate{'\n'}
            2. Optionally add a photo{'\n'}
            3. Tap "Analyze Meal" for AI nutrition data{'\n'}
            4. Save to track your history
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F0E6DA',
  },
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    marginTop: 8,
  },
  greeting: {
    fontSize: 16,
    color: '#7a8c60',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#415B06',
  },
  signOutBtn: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#415B06',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 4,
  },
  signOutText: {
    color: '#415B06',
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0d0c0',
    shadowColor: '#415B06',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: '#415B06',
  },
  statLabel: {
    fontSize: 11,
    color: '#7a8c60',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#7a8c60',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 16,
  },
  featureCard: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e0d0c0',
    shadowColor: '#415B06',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  featureCardPrimary: {
    backgroundColor: '#415B06',
    borderColor: '#415B06',
  },
  featureEmoji: {
    fontSize: 28,
    marginRight: 14,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F0E6DA',
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12,
    color: '#b0c890',
    lineHeight: 16,
  },
  featureArrow: {
    fontSize: 20,
    color: '#F0E6DA',
    marginLeft: 8,
  },
  infoBox: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 20,
    marginTop: 4,
    marginBottom: 32,
    borderLeftWidth: 4,
    borderLeftColor: '#415B06',
    borderWidth: 2,
    borderColor: '#e0d0c0',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#415B06',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 13,
    color: '#7a8c60',
    lineHeight: 22,
  },
})
