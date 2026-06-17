// src/components/MealRow.jsx
// A single row in the admin meals table.
// Shows: user info, meal image, description, AI analysis, status badge, and a Review button.

import React from 'react'

export default function MealRow({ meal, onReview }) {
  // Format the date/time nicely
  const date = new Date(meal.created_at)
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  // Pick the right CSS class for the status badge
  const badgeClass =
    meal.status === 'reviewed' ? 'badge badge-reviewed' :
    meal.status === 'flagged'  ? 'badge badge-flagged'  :
    'badge badge-pending'

  return (
    <tr>
      {/* User Info Column */}
      <td>
        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
          {meal.profiles?.full_name || '—'}
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
          {meal.profiles?.role === 'admin' ? '👑 Admin' : '👤 User'}
        </div>
      </td>

      {/* Meal Image Column */}
      <td>
        {meal.image_url ? (
          <img
            src={meal.image_url}
            alt="Meal"
            className="meal-thumb"
          />
        ) : (
          <div className="no-image" title="No image">🍽️</div>
        )}
      </td>

      {/* Meal Description Column */}
      <td>
        <div style={{ fontWeight: 500, fontSize: '0.9rem', maxWidth: 180 }}>
          {meal.description}
        </div>
        {meal.admin_comment && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4, fontStyle: 'italic' }}>
            💬 {meal.admin_comment}
          </div>
        )}
      </td>

      {/* AI Analysis Column — macros chips */}
      <td>
        {meal.calories ? (
          <div>
            <div className="macros-grid">
              <span className="macro-chip">🔥 <span>{meal.calories}</span> kcal</span>
              <span className="macro-chip">P <span>{meal.protein_g}g</span></span>
              <span className="macro-chip">C <span>{meal.carbs_g}g</span></span>
              <span className="macro-chip">F <span>{meal.fat_g}g</span></span>
            </div>
            {meal.health_insight && (
              <p className="insight-text" style={{ marginTop: 6 }}>
                {meal.health_insight.length > 80
                  ? meal.health_insight.slice(0, 80) + '…'
                  : meal.health_insight}
              </p>
            )}
          </div>
        ) : (
          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>No analysis</span>
        )}
      </td>

      {/* Timestamp Column */}
      <td>
        <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{dateStr}</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{timeStr}</div>
      </td>

      {/* Status Badge Column */}
      <td>
        <span className={badgeClass}>{meal.status}</span>
      </td>

      {/* Action Column */}
      <td>
        <button
          id={`review-btn-${meal.id}`}
          className="btn btn-outline btn-sm"
          onClick={() => onReview(meal)}
        >
          Review
        </button>
      </td>
    </tr>
  )
}
