// src/pages/AdminDashboard.jsx
// The main admin view — shows all meal entries with real-time updates.
// New meals submitted from the mobile app appear here automatically (Option 2 realtime).

import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import MealRow from '../components/MealRow'
import ReviewModal from '../components/ReviewModal'

export default function AdminDashboard({ session }) {
  // List of all meal entries (fetched from Supabase)
  const [meals, setMeals]               = useState([])
  // The meal currently being reviewed in the modal (null = modal closed)
  const [selectedMeal, setSelectedMeal] = useState(null)
  // Loading state while fetching initial data
  const [loading, setLoading]           = useState(true)
  // Admin's profile info (name)
  const [adminName, setAdminName]       = useState('')

  // Filter state — can filter by status
  const [filterStatus, setFilterStatus] = useState('all')

  // Fetch the admin's profile name on mount
  useEffect(() => {
    async function fetchProfile() {
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', session.user.id)
        .single()
      if (data) setAdminName(data.full_name)
    }
    fetchProfile()
  }, [session])

  // Fetch all meals when the component first loads
  useEffect(() => {
    fetchMeals()
    setupRealtimeSubscription()
  }, [])

  // Fetch all meals from the database, joining with profiles for user info
  async function fetchMeals() {
    setLoading(true)

    const { data, error } = await supabase
      .from('meals')
      .select(`
        *,
        profiles (
          full_name,
          role
        )
      `)
      .order('created_at', { ascending: false }) // newest first

    if (!error && data) {
      setMeals(data)
    }

    setLoading(false)
  }

  // Set up a real-time listener so new meal entries appear without page refresh
  // This is the "Option 2" realtime feature from the spec
  function setupRealtimeSubscription() {
    const channel = supabase
      .channel('meals-realtime')            // name the channel
      .on(
        'postgres_changes',
        {
          event: '*',                        // listen for INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'meals',
        },
        async (payload) => {
          // When any change happens, re-fetch the full list
          // (simple approach; in production you'd merge the single record)
          await fetchMeals()
        }
      )
      .subscribe()

    // Return the cleanup function
    return () => supabase.removeChannel(channel)
  }

  // Sign the admin out
  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  // Filter meals based on selected status
  const filteredMeals = filterStatus === 'all'
    ? meals
    : meals.filter((m) => m.status === filterStatus)

  // Compute stats for the summary cards
  const total    = meals.length
  const pending  = meals.filter((m) => m.status === 'pending').length
  const reviewed = meals.filter((m) => m.status === 'reviewed').length
  const flagged  = meals.filter((m) => m.status === 'flagged').length

  return (
    <div className="dashboard">
      {/* Top navigation bar */}
      <nav className="navbar">
        <div className="navbar-brand">
          🥗 Wellness Admin
        </div>
        <div className="navbar-actions">
          <span className="navbar-user">
            👑 {adminName || session.user.email}
          </span>
          <button id="signout-btn" className="navbar-signout" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </nav>

      {/* Page header */}
      <div className="dashboard-header">
        <h1>Meal Entries</h1>
        <p>Monitor and review all user-submitted meal data in real time</p>
      </div>

      <div className="dashboard-body">
        {/* Stats summary bar */}
        <div className="stats-bar">
          <div className="stat-card">
            <div className="stat-number">{total}</div>
            <div className="stat-label">Total Entries</div>
          </div>
          <div className="stat-card">
            <div className="stat-number" style={{ color: 'var(--warning)' }}>{pending}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-number" style={{ color: 'var(--success)' }}>{reviewed}</div>
            <div className="stat-label">Reviewed</div>
          </div>
          <div className="stat-card">
            <div className="stat-number" style={{ color: 'var(--danger)' }}>{flagged}</div>
            <div className="stat-label">Flagged</div>
          </div>
        </div>

        {/* Meals table */}
        <div className="table-container">
          <div className="table-header">
            <h2>📋 All Meal Submissions</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {/* Filter dropdown */}
              <select
                id="filter-status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: '6px 12px',
                  border: '2px solid var(--cream-dark)',
                  borderRadius: 6,
                  background: 'white',
                  fontSize: '0.85rem',
                  color: 'var(--text-dark)',
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                }}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="flagged">Flagged</option>
              </select>

              {/* Realtime indicator */}
              <span className="realtime-badge">
                <span className="realtime-dot" />
                Live
              </span>
            </div>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner" />
            </div>
          ) : filteredMeals.length === 0 ? (
            <div className="empty-state">
              <div className="emoji">🍽️</div>
              <h3>No meal entries yet</h3>
              <p>Entries submitted from the mobile app will appear here in real time.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Image</th>
                  <th>Meal</th>
                  <th>AI Analysis</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredMeals.map((meal) => (
                  <MealRow
                    key={meal.id}
                    meal={meal}
                    onReview={(m) => setSelectedMeal(m)}
                  />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Review Modal — shown when admin clicks "Review" on a row */}
      {selectedMeal && (
        <ReviewModal
          meal={selectedMeal}
          onClose={() => setSelectedMeal(null)}
          onUpdated={fetchMeals}  // re-fetch list after a review is saved
        />
      )}
    </div>
  )
}
