const { analyzeRisk } = require('../services/riskEngine')

const REQUIRED_FIELDS = ['title', 'category', 'location', 'description', 'severity']

const createAnalysis = (req, res) => {
  const body = req.body || {}
  const missingFields = REQUIRED_FIELDS.filter((field) => {
    const value = body[field]
    return value === undefined || value === null || String(value).trim() === ''
  })

  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid analysis input',
    })
  }

  const data = analyzeRisk({
    title: body.title,
    category: body.category,
    location: body.location,
    description: body.description,
    severity: body.severity,
  })

  return res.status(200).json({
    success: true,
    data,
  })
}

module.exports = {
  createAnalysis,
}
