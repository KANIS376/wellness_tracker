// src/components/ReviewModal.jsx
// Modal dialog that lets an admin add a comment and change a meal's status.

import React, { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function ReviewModal({ meal, onClose, onUpdated }) {
  // Pre-fill with existing values so the admin can see what's already there
  const [comment, setComment] = useState(meal.admin_comment || '')
  const [status, setStatus]   = useState(meal.status || 'pending')

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  // Save the admin's review to Supabase
  async function handleSave() {
    setLoading(true)
    setError('')

    const { error } = await supabase
      .from('meals')
      .update({
        admin_comment: comment,
        status: status,
      })
      .eq('id', meal.id) // only update this specific meal row

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      // Tell the parent component (AdminDashboard) that an update happened
      onUpdated()
      // Close the modal
      onClose()
    }
  }

  // Format the timestamp for display
  const mealDate = new Date(meal.created_at).toLocaleString()

  return (
    // Clicking the overlay (outside the card) closes the modal
    <div className="modal-overlay" onClick={onClose}>
      {/* Stop click from bubbling to overlay when clicking inside the card */}
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h2>Review Meal Entry</h2>
        <p className="modal-subtitle">
          Submitted by <strong>{meal.profiles?.full_name || 'Unknown'}</strong> on {mealDate}
        </p>

        {/* Meal description */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--olive)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Meal Description
          </div>
          <div style={{ background: 'var(--cream)', padding: '12px 16px', borderRadius: 8, fontSize: '0.9rem' }}>
            {meal.description}
          </div>
        </div>

        {/* AI Analysis summary */}
        {meal.calories && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--olive)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              AI Analysis
            </div>
            <div style={{ background: 'var(--cream)', padding: '12px 16px', borderRadius: 8 }}>
              <div style={{ display: 'flex', gap: 12, marginBottom: 8, flexWrap: 'wrap' }}>
                <span className="macro-chip">🔥 <span>{meal.calories}</span> kcal</span>
                <span className="macro-chip">💪 Protein <span>{meal.protein_g}g</span></span>
                <span className="macro-chip">🌾 Carbs <span>{meal.carbs_g}g</span></span>
                <span className="macro-chip">🥑 Fat <span>{meal.fat_g}g</span></span>
              </div>
              {meal.health_insight && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  "{meal.health_insight}"
                </p>
              )}
            </div>
          </div>
        )}

        {/* Status selector */}
        <div className="form-group">
          <label htmlFor="modal-status">Update Status</label>
          <select
            id="modal-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="pending">⏳ Pending</option>
            <option value="reviewed">✅ Reviewed</option>
            <option value="flagged">🚩 Flagged</option>
          </select>
        </div>

        {/* Comment text area */}
        <div className="form-group">
          <label htmlFor="modal-comment">Admin Comment</label>
          <textarea
            id="modal-comment"
            placeholder="Add your review notes here..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
          />
        </div>

        {/* Error message */}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Action buttons */}
        <div className="modal-actions">
          <button
            id="modal-cancel-btn"
            className="btn btn-outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            id="modal-save-btn"
            className="btn btn-primary"
            style={{ width: 'auto' }}
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Review'}
          </button>
        </div>
      </div>
    </div>
  )
}
