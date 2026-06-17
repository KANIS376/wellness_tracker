// src/screens/MealHistoryScreen.js
// Shows the user's full meal history — all past entries with AI analysis.
// Pulls only this user's meals from Supabase using Row Level Security.

import React, { useState, useEffect, useCallback } from 'react'
import {
  View, Text, FlatList, StyleSheet,
  ActivityIndicator, RefreshControl,
  TouchableOpacity,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '../lib/supabase'
import MealCard from '../components/MealCard'

export default function MealHistoryScreen({ navigation }) {
  const [meals, setMeals]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Fetch meals when the screen first mounts
  useEffect(() => {
    fetchMeals()
  }, [])

  // Also re-fetch when the screen comes back into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchMeals()
    })
    return unsubscribe
  }, [navigation])

  // Fetch all meals for the currently logged-in user
  // Supabase RLS automatically filters to only show this user's data
  async function fetchMeals() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      console.warn('No authenticated user for meal history')
      setMeals([])
      setLoading(false)
      setRefreshing(false)
      return
    }

    const { data, error } = await supabase.rpc('get_my_meals')
    if (error) {
      console.warn('Failed to load meal history:', error)
      setMeals([])
    } else if (data) {
      setMeals(data)
    }

    setLoading(false)
    setRefreshing(false)
  }

  // Pull-to-refresh handler
  function handleRefresh() {
    setRefreshing(true)
    fetchMeals()
  }

  // Empty state component — shown when user has no meals yet
  function EmptyState() {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyEmoji}>🍽️</Text>
        <Text style={styles.emptyTitle}>No meals logged yet</Text>
        <Text style={styles.emptyDesc}>
          Start by tapping "Log a Meal" on the home screen to add your first entry.
        </Text>
        <TouchableOpacity
          style={styles.emptyBtn}
          onPress={() => navigation.navigate('AddMeal')}
        >
          <Text style={styles.emptyBtnText}>Log Your First Meal</Text>
        </TouchableOpacity>
      </View>
    )
  }

  // Show a loading spinner while data is being fetched
  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#415B06" />
          <Text style={styles.loadingText}>Loading your meals...</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Page header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>Meal History</Text>
        <Text style={styles.subtitle}>{meals.length} {meals.length === 1 ? 'entry' : 'entries'} total</Text>
      </View>

      {/* Meal list or empty state */}
      <FlatList
        data={meals}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MealCard meal={item} />}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<EmptyState />}
        showsVerticalScrollIndicator={false}
        refreshControl={
          // Pull-to-refresh support
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#415B06"
            colors={['#415B06']}
          />
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F0E6DA',
  },
  header: {
    padding: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0d0c0',
    backgroundColor: '#F0E6DA',
  },
  backBtn: {
    marginBottom: 4,
  },
  backText: {
    color: '#415B06',
    fontSize: 14,
    fontWeight: '600',
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#415B06',
  },
  subtitle: {
    fontSize: 13,
    color: '#7a8c60',
    marginTop: 2,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#7a8c60',
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#415B06',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 14,
    color: '#7a8c60',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyBtn: {
    backgroundColor: '#415B06',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  emptyBtnText: {
    color: '#F0E6DA',
    fontSize: 15,
    fontWeight: '700',
  },
})
