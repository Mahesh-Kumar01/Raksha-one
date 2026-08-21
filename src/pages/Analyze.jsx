import { useState } from 'react'
import { analyzeIncident } from '../services/analysisService'
import { CATEGORIES, SEVERITIES } from '../services/riskEngine'
import { saveAnalysis } from '../services/storage'

const EMPTY = {
  title: '',
  category: '',
  location: '',
  description: '',
  severity: '',
}

export default function Analyze({ onComplete }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
    setSubmitError('')
  }

  function validate() {
    const next = {}
    if (form.title.trim().length < 3) next.title = 'Add a title with at least 3 characters so the alert is scannable.'
    if (!form.category) next.category = 'Choose the closest category for this situation.'
    if (form.location.trim().length < 2) next.location = 'Enter a city, district, facility, or area name.'
    if (form.description.trim().length < 10) {
      next.description = 'Add at least 10 characters describing what happened and who may be affected.'
    }
    if (!form.severity) next.severity = 'Select how severe this currently appears: Low, Medium, or High.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')
    if (!validate()) {
      window.setTimeout(() => {
        const first = document.querySelector('input.invalid, select.invalid, textarea.invalid')
        first?.focus()
      }, 0)
      return
    }

    setLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 900))
      const result = await analyzeIncident(form)
      saveAnalysis(result)
      onComplete(result)
      setForm(EMPTY)
    } catch (error) {
      setSubmitError(error?.message || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page narrow">
      <header className="page-head">
        <p className="eyebrow">Situation intake</p>
        <h1>Analyze Risk</h1>
        <p>
          Describe the event in plain language. The prototype engine scores keywords and severity — it
          is not a live AI model.
        </p>
      </header>

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <label className={errors.title ? 'has-error' : ''}>
          <span className="label-row">
            Situation / event title <em>Required</em>
          </span>
          <span className="field-hint">A short headline responders can scan in a list.</span>
          <input
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g. River flood warning near city outskirts"
            aria-invalid={Boolean(errors.title)}
            className={errors.title ? 'invalid' : ''}
          />
          {errors.title ? <span className="error">{errors.title}</span> : null}
        </label>

        <div className="form-row">
          <label className={errors.category ? 'has-error' : ''}>
            <span className="label-row">
              Category <em>Required</em>
            </span>
            <span className="field-hint">Used to tailor recommended actions.</span>
            <select
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
              aria-invalid={Boolean(errors.category)}
              className={errors.category ? 'invalid' : ''}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {errors.category ? <span className="error">{errors.category}</span> : null}
          </label>

          <label className={errors.location ? 'has-error' : ''}>
            <span className="label-row">
              Location <em>Required</em>
            </span>
            <span className="field-hint">City, campus, district, or facility.</span>
            <input
              value={form.location}
              onChange={(e) => update('location', e.target.value)}
              placeholder="e.g. Guwahati, Assam"
              aria-invalid={Boolean(errors.location)}
              className={errors.location ? 'invalid' : ''}
            />
            {errors.location ? <span className="error">{errors.location}</span> : null}
          </label>
        </div>

        <label className={errors.description ? 'has-error' : ''}>
          <span className="label-row">
            Description <em>Required</em>
          </span>
          <span className="field-hint">What happened, who is affected, and any signals observed.</span>
          <textarea
            rows={6}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="e.g. Water levels are rising after overnight rain. Two neighbourhoods may need evacuation support."
            aria-invalid={Boolean(errors.description)}
            className={errors.description ? 'invalid' : ''}
          />
          <span className="char-count">{form.description.trim().length} / 10+ characters</span>
          {errors.description ? <span className="error">{errors.description}</span> : null}
        </label>

        <fieldset className={errors.severity ? 'has-error' : ''}>
          <legend>
            <span className="label-row">
              Reported severity <em>Required</em>
            </span>
          </legend>
          <p className="field-hint">Your on-the-ground read. The engine still checks keywords.</p>
          <div className="severity">
            {SEVERITIES.map((level) => (
              <label key={level} className={form.severity === level ? 'picked' : ''}>
                <input
                  type="radio"
                  name="severity"
                  value={level}
                  checked={form.severity === level}
                  onChange={() => update('severity', level)}
                  className={errors.severity ? 'invalid' : ''}
                />
                {level}
              </label>
            ))}
          </div>
          {errors.severity ? <span className="error">{errors.severity}</span> : null}
        </fieldset>

        {submitError ? <p className="error">{submitError}</p> : null}

        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading ? 'Analyzing…' : 'Analyze Risk'}
        </button>
        <p className="field-hint">
          Analysis runs in this browser. Nothing is sent to a server.
        </p>
      </form>

      {loading ? (
        <div className="loading-overlay" role="status" aria-live="polite">
          <div className="spinner" />
          <p>Running the AI-inspired risk engine…</p>
        </div>
      ) : null}
    </div>
  )
}
