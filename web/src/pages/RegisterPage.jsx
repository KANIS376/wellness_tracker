// src/pages/RegisterPage.jsx
// Account creation page — create new user accounts (for admins or regular users).

import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function RegisterPage() {
  // Form state
  const [fullName, setFullName] = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole]         = useState('user') // 'user' or 'admin'

  // UI state
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  // This function runs when the form is submitted
  async function handleRegister(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    // Sign up the user with Supabase Auth
    // We pass 'full_name' and 'role' as metadata so the database trigger
    // (handle_new_user) can pick them up and create a profile row
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role,
        },
      },
    })

    if (error) {
      setError(error.message)
    } else {
      // Show success — user may need to confirm email depending on Supabase settings
      setSuccess('Account created successfully! The user can now sign in.')
      // Clear the form
      setFullName('')
      setEmail('')
      setPassword('')
      setRole('user')
    }

    setLoading(false)
  }

  return (
    <div className="page">
      <div className="auth-card">
        <div className="auth-logo">🌿</div>
        <h1>Create Account</h1>
        <p className="subtitle">Add a new user to the system</p>

        {/* Error / success messages */}
        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label htmlFor="full-name">Full Name</label>
            <input
              id="full-name"
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <div className="form-group">
            <label htmlFor="role">Account Role</label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="user">User (Mobile App)</option>
              <option value="admin">Admin (Web Dashboard)</option>
            </select>
          </div>

          <button
            id="register-btn"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-link">
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
