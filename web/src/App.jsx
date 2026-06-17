// src/App.jsx
// Root component — handles routing and authentication state.
// Shows Login/Register for unauthenticated users, Dashboard for logged-in admins.

import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  // 'session' holds the current logged-in user, or null if not logged in
  const [session, setSession] = useState(null)
  // 'loading' is true while we check if the user is already logged in
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if there's already a session saved in the browser
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Listen for login/logout events and update session accordingly
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    // Clean up the listener when this component unmounts
    return () => subscription.unsubscribe()
  }, [])

  // Show a loading spinner while we check authentication
  if (loading) {
    return (
      <div className="loading" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes — accessible without login */}
        <Route path="/login" element={!session ? <LoginPage /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!session ? <RegisterPage /> : <Navigate to="/dashboard" />} />

        {/* Protected route — only accessible when logged in */}
        <Route
          path="/dashboard"
          element={session ? <AdminDashboard session={session} /> : <Navigate to="/login" />}
        />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to={session ? '/dashboard' : '/login'} />} />
      </Routes>
    </BrowserRouter>
  )
}
