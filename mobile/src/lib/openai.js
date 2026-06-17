// src/lib/openai.js
// Calls the OpenAI API to analyze a meal description.
// Returns estimated calories, macronutrients, and a health insight.
//
// ⚠️  SECURITY NOTE:
// Storing the API key in the mobile app is acceptable for demos and hackathons,
// but in production you should move this call to a Supabase Edge Function so the
// key never leaves the client. See: https://supabase.com/docs/guides/functions

import OpenAI from 'openai'
import Constants from 'expo-constants'

const OPENAI_API_KEY =
  process.env.OPENAI_API_KEY ??
  process.env.EXPO_PUBLIC_OPENAI_API_KEY ??
  Constants.expoConfig?.extra?.OPENAI_API_KEY

if (!OPENAI_API_KEY) {
  console.warn('OpenAI API key is missing. Set OPENAI_API_KEY or EXPO_PUBLIC_OPENAI_API_KEY in mobile/.env or app.json extra.')
}

const openai = new OpenAI({ apiKey: OPENAI_API_KEY })

function parseJsonFromText(text) {
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) return null

  try {
    return JSON.parse(jsonMatch[0])
  } catch {
    return null
  }
}

export async function analyzeMeal(mealDescription) {
  const systemPrompt = `You are a certified nutritionist AI assistant. When given a meal description, respond ONLY with valid JSON and nothing else.`

  const response = await openai.responses.create({
    model: 'gpt-5.4-mini',
    input: `
      ${systemPrompt}\n
      Analyze this meal and return ONLY JSON with these keys: calories, protein_g, carbs_g, fat_g, health_insight.\n
      Meal: "${mealDescription}"
    `,
    temperature: 0.2,
    max_output_tokens: 300,
  })

  const rawText = response.output_text || response.output?.[0]?.content?.[0]?.text || ''
  const result = parseJsonFromText(rawText)

  if (!result && response.output_json) {
    return {
      calories:       Math.round(response.output_json.calories || 0),
      protein_g:      parseFloat((response.output_json.protein_g || 0).toFixed(1)),
      carbs_g:        parseFloat((response.output_json.carbs_g || 0).toFixed(1)),
      fat_g:          parseFloat((response.output_json.fat_g || 0).toFixed(1)),
      health_insight: response.output_json.health_insight || 'Stay hydrated and enjoy your meal!',
    }
  }

  if (!result) {
    throw new Error('AI returned an unexpected format. Please try again.')
  }

  return {
    calories:       Math.round(result.calories || 0),
    protein_g:      parseFloat((result.protein_g || 0).toFixed(1)),
    carbs_g:        parseFloat((result.carbs_g || 0).toFixed(1)),
    fat_g:          parseFloat((result.fat_g || 0).toFixed(1)),
    health_insight: result.health_insight || 'Stay hydrated and enjoy your meal!',
  }
}
