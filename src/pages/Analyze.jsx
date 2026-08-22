import { useMemo, useState } from 'react'
import { analyzeIncident } from '../services/analysisService'
import { analyzeOffline } from '../services/offlineEngine'
import { saveAnalysis } from '../services/storage'

const CATEGORIES = [
  'Disaster',
  'Health',
  'Cyber Threat',
  'Public Safety',
  'Agriculture',
  'Other',
]

const SEVERITIES = ['Low', 'Medium', 'High']

const EMPTY = {
  title: '',
  category: '',
  location: '',
  description: '',
  severity: '',
}

const MAX_DESCRIPTION = 1000

export default function Analyze({ onComplete }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const descriptionLength = form.description.trim().length

  const completion = useMemo(() => {
    const fields = [
      form.title.trim(),
      form.category,
      form.location.trim(),
      form.description.trim(),
      form.severity,
    ]

    return Math.round((fields.filter(Boolean).length / fields.length) * 100)
  }, [form])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
    setSubmitError('')
  }

  function validate() {
    const next = {}

    if (form.title.trim().length < 3) {
      next.title = 'Add a short title with at least 3 characters.'
    }

    if (!form.category) {
      next.category = 'Choose the closest category.'
    }

    if (form.location.trim().length < 2) {
      next.location = 'Enter a city, district, campus, or area.'
    }

    if (descriptionLength < 10) {
      next.description = 'Describe what happened in at least 10 characters.'
    }

    if (descriptionLength > MAX_DESCRIPTION) {
      next.description = `Description cannot exceed ${MAX_DESCRIPTION} characters.`
    }

    if (!form.severity) {
      next.severity = 'Select the current reported severity.'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event) {
  event.preventDefault()
  setSubmitError('')

  if (!validate()) {
    window.setTimeout(() => {
      const first = document.querySelector(
        'input.invalid, select.invalid, textarea.invalid'
      )

      first?.focus()
    }, 0)

    return
  }

  setLoading(true)

  const input = {
    title: form.title.trim(),
    category: form.category,
    location: form.location.trim(),
    description: form.description.trim(),
    severity: form.severity,
  }

  try {
    let result

    try {
      // Primary path: backend + ML/rule engine
      result = await analyzeIncident(input)
    } catch (backendError) {
      // Fallback path: browser-only offline engine
      console.warn(
        'Backend unavailable. Switching to offline analysis.',
        backendError
      )

      result = analyzeOffline(input)
    }

    saveAnalysis(result)
    onComplete(result)
    setForm(EMPTY)
  } catch (error) {
    setSubmitError(
      error?.message ||
        'Analysis failed. Please try again.'
    )
  } finally {
    setLoading(false)
  }
}
  function resetForm() {
    setForm(EMPTY)
    setErrors({})
    setSubmitError('')
  }

  return (
    <div className="page narrow">
      <header className="page-head">
        <div>
          <p className="eyebrow">AI risk assessment</p>
          <h1>Analyze a situation</h1>
          <p>
            Provide the available context. Raksha One will evaluate the
            situation and return a risk score, severity level, warning, and
            recommended actions.
          </p>
        </div>

        <div className="analysis-progress" aria-label={`Form ${completion}% complete`}>
          <div className="analysis-progress-head">
            <span>Assessment readiness</span>
            <strong>{completion}%</strong>
          </div>

          <div className="analysis-progress-track">
            <span style={{ width: `${completion}%` }} />
          </div>
        </div>
      </header>

      <form className="card form analysis-form" onSubmit={handleSubmit} noValidate>
        <div className="form-section-head">
          <div>
            <p className="eyebrow">Situation details</p>
            <h2>What is happening?</h2>
          </div>

          <span className="required-note">
            <span aria-hidden="true">*</span> Required
          </span>
        </div>

        <label className={errors.title ? 'has-error' : ''}>
          <span className="label-row">
            <span>Situation / event title</span>
            <em>Required</em>
          </span>

          <span className="field-hint">
            Use a short headline that can be quickly scanned by a responder.
          </span>

          <input
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g. River flood warning near city outskirts"
            aria-invalid={Boolean(errors.title)}
            className={errors.title ? 'invalid' : ''}
            autoComplete="off"
          />

          {errors.title ? <span className="error">{errors.title}</span> : null}
        </label>

        <div className="form-row">
          <label className={errors.category ? 'has-error' : ''}>
            <span className="label-row">
              <span>Category</span>
              <em>Required</em>
            </span>

            <span className="field-hint">
              Helps tailor the risk interpretation and recommendations.
            </span>

            <select
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
              aria-invalid={Boolean(errors.category)}
              className={errors.category ? 'invalid' : ''}
            >
              <option value="">Select category</option>

              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            {errors.category ? (
              <span className="error">{errors.category}</span>
            ) : null}
          </label>

          <label className={errors.location ? 'has-error' : ''}>
            <span className="label-row">
              <span>Location</span>
              <em>Required</em>
            </span>

            <span className="field-hint">
              City, district, campus, facility, or affected area.
            </span>

            <input
              value={form.location}
              onChange={(e) => update('location', e.target.value)}
              placeholder="e.g. Guwahati, Assam"
              aria-invalid={Boolean(errors.location)}
              className={errors.location ? 'invalid' : ''}
              autoComplete="street-address"
            />

            {errors.location ? (
              <span className="error">{errors.location}</span>
            ) : null}
          </label>
        </div>

        <label className={errors.description ? 'has-error' : ''}>
          <span className="label-row">
            <span>Description</span>
            <em>Required</em>
          </span>

          <span className="field-hint">
            Describe what happened, who may be affected, and any warning
            signals you observed.
          </span>

          <textarea
            rows={7}
            value={form.description}
            onChange={(e) =>
              update(
                'description',
                e.target.value.slice(0, MAX_DESCRIPTION)
              )
            }
            placeholder="Example: Water levels are rising after overnight rain. Two neighbourhoods may need evacuation support."
            aria-invalid={Boolean(errors.description)}
            className={errors.description ? 'invalid' : ''}
          />

          <div className="description-meta">
            <span>
              More context can improve the quality of the assessment.
            </span>

            <span className={descriptionLength > MAX_DESCRIPTION * 0.9 ? 'near-limit' : ''}>
              {descriptionLength}/{MAX_DESCRIPTION}
            </span>
          </div>

          {errors.description ? (
            <span className="error">{errors.description}</span>
          ) : null}
        </label>

        <fieldset className={errors.severity ? 'has-error' : ''}>
          <legend>
            <span className="label-row">
              <span>Reported severity</span>
              <em>Required</em>
            </span>
          </legend>

          <p className="field-hint">
            Select your current assessment. Raksha One will independently
            evaluate the submitted context.
          </p>

          <div className="severity severity-enhanced">
            {SEVERITIES.map((level) => {
              const tone = level.toLowerCase()

              return (
                <label
                  key={level}
                  className={`${form.severity === level ? 'picked' : ''} severity-${tone}`}
                >
                  <input
                    type="radio"
                    name="severity"
                    value={level}
                    checked={form.severity === level}
                    onChange={() => update('severity', level)}
                    className={errors.severity ? 'invalid' : ''}
                  />

                  <span className="severity-copy">
                    <strong>{level}</strong>

                    <small>
                      {level === 'Low'
                        ? 'Monitor'
                        : level === 'Medium'
                          ? 'Stay alert'
                          : 'Act quickly'}
                    </small>
                  </span>
                </label>
              )
            })}
          </div>

          {errors.severity ? (
            <span className="error">{errors.severity}</span>
          ) : null}
        </fieldset>

        {submitError ? (
          <div className="analysis-error" role="alert">
            <strong>Analysis unavailable</strong>
            <span>{submitError}</span>
          </div>
        ) : null}

        <div className="analysis-actions">
          <button
            className="btn btn-ghost"
            type="button"
            onClick={resetForm}
            disabled={loading}
          >
            Clear form
          </button>

          <button
            className="btn btn-primary btn-block"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="button-spinner" aria-hidden="true" />
                Analyzing situation…
              </>
            ) : (
              'Analyze Risk'
            )}
          </button>
        </div>

        <div className="analysis-disclaimer">
          <span className="disclaimer-icon" aria-hidden="true">
            i
          </span>

          <p>
            Raksha One provides decision-support information. It does not
            replace emergency services, trained responders, or professional
            judgment.
          </p>
        </div>
      </form>

      {loading ? (
        <div className="loading-overlay" role="status" aria-live="polite">
          <div className="analysis-loader">
            <div className="spinner" />
            <div>
              <strong>Assessing the situation</strong>
              <p>Evaluating the submitted risk context…</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}