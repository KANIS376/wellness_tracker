// src/components/MacroBar.js
// A horizontal progress bar showing a macronutrient percentage.
// Used in the meal analysis display.

import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

// Props:
//   label    — e.g. "Protein"
//   value    — grams, e.g. 32
//   total    — sum of all macros in grams (used to calculate %)
//   color    — bar fill color

export default function MacroBar({ label, value, total, color }) {
  // Calculate what percentage of total macros this nutrient is
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0

  return (
    <View style={styles.container}>
      {/* Label row: name on left, grams on right */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}g ({percentage}%)</Text>
      </View>

      {/* Bar track */}
      <View style={styles.track}>
        {/* Filled portion — width is proportional to percentage */}
        <View style={[styles.fill, { width: `${percentage}%`, backgroundColor: color }]} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#415B06',
  },
  value: {
    fontSize: 13,
    color: '#7a8c60',
  },
  track: {
    height: 8,
    backgroundColor: '#e0d0c0',  // cream-dark
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
})
