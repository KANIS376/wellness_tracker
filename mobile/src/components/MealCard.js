// src/components/MealCard.js
// Displays a single meal entry in the meal history list.
// Shows: meal image (if any), description, macros, AI insight, admin status.

import React from 'react'
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native'

export default function MealCard({ meal }) {
  // Format the date nicely
  const date = new Date(meal.created_at)
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  // Status badge styling
  const statusColors = {
    pending:  { bg: '#fff3e0', text: '#e67e22' },
    reviewed: { bg: '#e6f4eb', text: '#27ae60' },
    flagged:  { bg: '#fde8e6', text: '#c0392b' },
  }
  const statusStyle = statusColors[meal.status] || statusColors.pending

  return (
    <View style={styles.card}>
      {/* Header row: date + status badge */}
      <View style={styles.header}>
        <Text style={styles.dateText}>{dateStr} · {timeStr}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>
            {meal.status}
          </Text>
        </View>
      </View>

      {/* Meal image */}
      {meal.image_url ? (
        <Image source={{ uri: meal.image_url }} style={styles.image} />
      ) : null}

      {/* Meal description */}
      <Text style={styles.description}>{meal.description}</Text>

      {/* AI Analysis section — only shown if analysis exists */}
      {meal.calories ? (
        <View style={styles.analysisBox}>
          <Text style={styles.analysisTitle}>🤖 AI Analysis</Text>

          {/* Calories highlight */}
          <View style={styles.calorieRow}>
            <Text style={styles.calorieLabel}>Estimated Calories</Text>
            <Text style={styles.calorieValue}>{meal.calories} kcal</Text>
          </View>

          {/* Macros chips */}
          <View style={styles.macroRow}>
            <View style={styles.macroChip}>
              <Text style={styles.macroChipLabel}>Protein</Text>
              <Text style={styles.macroChipValue}>{meal.protein_g}g</Text>
            </View>
            <View style={styles.macroChip}>
              <Text style={styles.macroChipLabel}>Carbs</Text>
              <Text style={styles.macroChipValue}>{meal.carbs_g}g</Text>
            </View>
            <View style={styles.macroChip}>
              <Text style={styles.macroChipLabel}>Fat</Text>
              <Text style={styles.macroChipValue}>{meal.fat_g}g</Text>
            </View>
          </View>

          {/* Health insight */}
          {meal.health_insight ? (
            <Text style={styles.insightText}>💡 {meal.health_insight}</Text>
          ) : null}
        </View>
      ) : null}

      {/* Admin comment — shown if admin added a note */}
      {meal.admin_comment ? (
        <View style={styles.commentBox}>
          <Text style={styles.commentLabel}>💬 Admin Note</Text>
          <Text style={styles.commentText}>{meal.admin_comment}</Text>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e0d0c0',
    // Shadow on iOS
    shadowColor: '#415B06',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    // Shadow on Android
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 12,
    color: '#7a8c60',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#F0E6DA',
  },
  description: {
    fontSize: 15,
    color: '#1a2200',
    fontWeight: '500',
    marginBottom: 12,
    lineHeight: 22,
  },
  analysisBox: {
    backgroundColor: '#F0E6DA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  analysisTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#415B06',
    marginBottom: 10,
  },
  calorieRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  calorieLabel: {
    fontSize: 13,
    color: '#415B06',
    fontWeight: '600',
  },
  calorieValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#415B06',
  },
  macroRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  macroChip: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0d0c0',
  },
  macroChipLabel: {
    fontSize: 10,
    color: '#7a8c60',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  macroChipValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#415B06',
    marginTop: 2,
  },
  insightText: {
    fontSize: 12,
    color: '#7a8c60',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  commentBox: {
    backgroundColor: '#f5f0ea',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#415B06',
  },
  commentLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#415B06',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  commentText: {
    fontSize: 13,
    color: '#1a2200',
    lineHeight: 18,
  },
})
