// src/screens/AddMealScreen.js
// The main feature screen — users describe a meal, optionally add a photo,
// analyze it with AI, then save it to the database.

import React, { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Image, ActivityIndicator,
  Alert, KeyboardAvoidingView, Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as ImagePicker from 'expo-image-picker'
import { supabase } from '../lib/supabase'
import { analyzeMeal } from '../lib/openai'
import MacroBar from '../components/MacroBar'

export default function AddMealScreen({ navigation }) {
  // Form state
  const [description, setDescription] = useState('')
  const [imageUri, setImageUri]       = useState(null) // local file path for display

  // AI analysis results (null until the user taps Analyze)
  const [analysis, setAnalysis] = useState(null)

  // UI loading states for each button
  const [analyzing, setAnalyzing] = useState(false)
  const [saving, setSaving]       = useState(false)

  // -------------------------
  // IMAGE PICKER
  // -------------------------
  async function pickImage() {
    // Ask for permission to access photos
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photo library in Settings.')
      return
    }

    // Open the image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],    // crop to landscape rectangle
      quality: 0.7,       // compress a bit to save bandwidth
    })

    // If user didn't cancel, save the image URI
    if (!result.canceled) {
      setImageUri(result.assets[0].uri)
    }
  }

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow camera access in Settings.')
      return
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    })

    if (!result.canceled) {
      setImageUri(result.assets[0].uri)
    }
  }

  // -------------------------
  // AI ANALYSIS
  // -------------------------
  async function handleAnalyze() {
    if (!description.trim()) {
      Alert.alert('Description Required', 'Please describe your meal first.')
      return
    }

    setAnalyzing(true)
    setAnalysis(null)

    try {
      const result = await analyzeMeal(description)
      setAnalysis(result)
    } catch (error) {
      Alert.alert('Analysis Failed', error.message)
    }

    setAnalyzing(false)
  }

  // -------------------------
  // SAVE MEAL TO SUPABASE
  // -------------------------
  async function handleSave() {
    if (!description.trim()) {
      Alert.alert('Description Required', 'Please describe your meal first.')
      return
    }

    setSaving(true)

    try {
      // Get the current user's ID
      const { data: { user } } = await supabase.auth.getUser()

      // Upload image to Supabase Storage (if user selected one)
      let imageUrl = null
      if (imageUri) {
        imageUrl = await uploadImage(imageUri, user.id)
      }

      // Insert the meal entry into the database
      const { error } = await supabase.from('meals').insert({
        user_id:        user.id,
        description:    description.trim(),
        image_url:      imageUrl,
        // Only include AI analysis fields if the user ran the analysis
        calories:       analysis?.calories       || null,
        protein_g:      analysis?.protein_g      || null,
        carbs_g:        analysis?.carbs_g        || null,
        fat_g:          analysis?.fat_g          || null,
        health_insight: analysis?.health_insight || null,
        status:         'pending',
      })

      if (error) throw error

      // Success! Go back to the home screen
      Alert.alert('Saved! 🎉', 'Your meal has been logged successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (error) {
      Alert.alert('Save Failed', error.message)
    }

    setSaving(false)
  }

  // Upload image to Supabase Storage and return its public URL
  async function uploadImage(uri, userId) {
    // Convert the local URI to a binary blob
    const response  = await fetch(uri)
    const blob      = await response.blob()
    const arrayBuf  = await blob.arrayBuffer()

    // Create a unique filename using user ID + timestamp
    const filename  = `${userId}/${Date.now()}.jpg`

    const { error } = await supabase.storage
      .from('meal-images')      // bucket name (must exist in Supabase Storage)
      .upload(filename, arrayBuf, {
        contentType: 'image/jpeg',
        upsert: false,
      })

    if (error) {
      console.warn('Image upload failed:', error.message)
      return null
    }

    // Get the public URL of the uploaded image
    const { data } = supabase.storage.from('meal-images').getPublicUrl(filename)
    return data.publicUrl
  }

  // Calculate total macros for percentage bars
  const totalMacros = analysis
    ? (analysis.protein_g + analysis.carbs_g + analysis.fat_g)
    : 0

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Screen header */}
          <View style={styles.pageHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.pageTitle}>Log a Meal</Text>
          </View>

          {/* ---- STEP 1: Describe the meal ---- */}
          <View style={styles.section}>
            <Text style={styles.stepLabel}>Step 1 — Describe your meal</Text>
            <TextInput
              style={styles.textArea}
              placeholder="e.g. Grilled chicken breast with brown rice and steamed broccoli, side salad with olive oil dressing"
              placeholderTextColor="#b0a090"
              value={description}
              onChangeText={setDescription}
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* ---- STEP 2: Add a photo (optional) ---- */}
          <View style={styles.section}>
            <Text style={styles.stepLabel}>Step 2 — Add a photo (optional)</Text>

            {/* Show selected image or placeholder */}
            {imageUri ? (
              <View>
                <Image source={{ uri: imageUri }} style={styles.selectedImage} />
                <TouchableOpacity
                  style={styles.removeImageBtn}
                  onPress={() => setImageUri(null)}
                >
                  <Text style={styles.removeImageText}>✕ Remove photo</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.imageButtons}>
                <TouchableOpacity style={styles.imageBtn} onPress={pickImage} activeOpacity={0.8}>
                  <Text style={styles.imageBtnText}>📷  Choose Photo</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.imageBtn} onPress={takePhoto} activeOpacity={0.8}>
                  <Text style={styles.imageBtnText}>📸  Take Photo</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* ---- STEP 3: AI Analysis ---- */}
          <View style={styles.section}>
            <Text style={styles.stepLabel}>Step 3 — Analyze with AI</Text>

            <TouchableOpacity
              style={[styles.analyzeBtn, analyzing && styles.btnDisabled]}
              onPress={handleAnalyze}
              disabled={analyzing}
              activeOpacity={0.85}
            >
              {analyzing ? (
                <View style={styles.btnRow}>
                  <ActivityIndicator color="#F0E6DA" size="small" />
                  <Text style={[styles.analyzeBtnText, { marginLeft: 8 }]}>Analyzing...</Text>
                </View>
              ) : (
                <Text style={styles.analyzeBtnText}>🤖  Analyze Meal</Text>
              )}
            </TouchableOpacity>

            {/* Show analysis results */}
            {analysis && (
              <View style={styles.analysisCard}>
                <Text style={styles.analysisTitle}>✅ AI Analysis Complete</Text>

                {/* Calories highlight */}
                <View style={styles.calorieHighlight}>
                  <Text style={styles.calorieNum}>{analysis.calories}</Text>
                  <Text style={styles.calorieUnit}>kcal estimated</Text>
                </View>

                {/* Macronutrient bars */}
                <Text style={styles.macroTitle}>Macronutrient Breakdown</Text>
                <MacroBar
                  label="Protein"
                  value={analysis.protein_g}
                  total={totalMacros}
                  color="#415B06"
                />
                <MacroBar
                  label="Carbohydrates"
                  value={analysis.carbs_g}
                  total={totalMacros}
                  color="#5a7d08"
                />
                <MacroBar
                  label="Fat"
                  value={analysis.fat_g}
                  total={totalMacros}
                  color="#c8a95a"
                />

                {/* Health insight */}
                <View style={styles.insightBox}>
                  <Text style={styles.insightTitle}>💡 Health Insight</Text>
                  <Text style={styles.insightText}>{analysis.health_insight}</Text>
                </View>
              </View>
            )}
          </View>

          {/* ---- SAVE BUTTON ---- */}
          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.btnDisabled]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <View style={styles.btnRow}>
                <ActivityIndicator color="#F0E6DA" size="small" />
                <Text style={[styles.saveBtnText, { marginLeft: 8 }]}>Saving...</Text>
              </View>
            ) : (
              <Text style={styles.saveBtnText}>💾  Save Meal</Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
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
  pageHeader: {
    marginBottom: 24,
    marginTop: 8,
  },
  backBtn: {
    marginBottom: 8,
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
  section: {
    marginBottom: 24,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7a8c60',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  textArea: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#1a2200',
    borderWidth: 2,
    borderColor: '#e0d0c0',
    minHeight: 100,
    lineHeight: 22,
  },
  imageButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  imageBtn: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#415B06',
    borderStyle: 'dashed',
  },
  imageBtnText: {
    color: '#415B06',
    fontSize: 14,
    fontWeight: '600',
  },
  selectedImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 8,
  },
  removeImageBtn: {
    alignSelf: 'center',
  },
  removeImageText: {
    color: '#c0392b',
    fontSize: 13,
    fontWeight: '600',
  },
  analyzeBtn: {
    backgroundColor: '#415B06',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  analyzeBtnText: {
    color: '#F0E6DA',
    fontSize: 16,
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  analysisCard: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 20,
    marginTop: 16,
    borderWidth: 2,
    borderColor: '#415B06',
  },
  analysisTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#415B06',
    marginBottom: 16,
  },
  calorieHighlight: {
    alignItems: 'center',
    backgroundColor: '#F0E6DA',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
  },
  calorieNum: {
    fontSize: 48,
    fontWeight: '700',
    color: '#415B06',
  },
  calorieUnit: {
    fontSize: 13,
    color: '#7a8c60',
    marginTop: 2,
  },
  macroTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7a8c60',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 14,
  },
  insightBox: {
    backgroundColor: '#F0E6DA',
    borderRadius: 10,
    padding: 14,
    marginTop: 8,
  },
  insightTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#415B06',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  insightText: {
    fontSize: 14,
    color: '#415B06',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  saveBtn: {
    backgroundColor: '#2e4004',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: '#F0E6DA',
    fontSize: 17,
    fontWeight: '700',
  },
})
