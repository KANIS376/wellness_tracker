// src/pages/LoginPage.jsx
// Admin login page — sign in with email and password.

import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  // Form state — track what the user types
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // UI state — show errors and loading spinner
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // This function runs when the user clicks "Sign In"
  async function handleLogin(e) {
    e.preventDefault() // prevent page reload
    setError('')        // clear previous errors
    setLoading(true)

    // Ask Supabase to sign in with email + password
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      // Show the error message to the user
      setError(error.message)
    }
    // If login succeeds, App.jsx will automatically redirect to /dashboard

    setLoading(false)
  }

  return (
    <div className="page">
      <div className="auth-card">
        {/* Logo / icon */}
        <div className="auth-logo">🥗</div>

        <h1>Welcome Back</h1>
        <p className="subtitle">Sign in to the admin dashboard</p>

        {/* Show error message if login failed */}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            id="login-btn"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Link to registration page */}
        <div className="auth-link">
          Need to create an account?{' '}
          <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  )
}
