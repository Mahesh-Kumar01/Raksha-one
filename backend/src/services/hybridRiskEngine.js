const { analyzeRisk } = require('./riskEngine')
const { predictWithML } = require('./mlService')

const LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

function levelFromScore(score) {
  if (score >= 85) return 'CRITICAL'
  if (score >= 65) return 'HIGH'
  if (score >= 40) return 'MEDIUM'
  return 'LOW'
}

function mlLevelToScore(level) {
  const scores = {
    LOW: 25,
    MEDIUM: 52,
    HIGH: 74,
    CRITICAL: 92,
  }

  return scores[level] || 50
}

async function analyzeHybridRisk(input) {
  const ruleResult = analyzeRisk(input)

  const mlInput = {
    severity: input.severity,
    category: input.category,

    high_signal_count: ruleResult.matchedSignals.filter(
      (signal) =>
        ['fire', 'flood', 'earthquake', 'attack', 'ransomware', 'emergency'].includes(
          signal
        )
    ).length,

    medium_signal_count: ruleResult.matchedSignals.length,

    low_signal_count: 0,

    description_length: String(input.description || '').length,

    location_present: input.location ? 1 : 0,

    location_risk: 0.5,

    incident_density: 0.3,

    environmental_risk: 0.2,

    historical_risk: 0.2,
  }

  let mlResult = null

  try {
    mlResult = await predictWithML(mlInput)
  } catch (error) {
    console.warn('ML service unavailable:', error.message)
  }

  // Safe fallback: rule engine remains operational.
  if (!mlResult) {
    return {
      ...ruleResult,
      intelligence: {
        mode: 'RULE_ONLY',
        mlAvailable: false,
      },
    }
  }

  const ruleScore = ruleResult.riskScore
  const mlScore = mlLevelToScore(mlResult.riskLevel)

  const hybridScore = Math.round(
    ruleScore * 0.6 +
    mlScore * 0.4
  )

  const riskLevel = levelFromScore(hybridScore)

  const confidence = Math.round(
    ruleResult.confidence * 0.6 +
    mlResult.confidence * 0.4
  )

  return {
    ...ruleResult,

    riskScore: hybridScore,
    riskLevel,

    confidence,

    intelligence: {
      mode: 'HYBRID',
      mlAvailable: true,

      ruleEngine: {
        riskScore: ruleScore,
        riskLevel: ruleResult.riskLevel,
      },

      mlModel: {
        riskLevel: mlResult.riskLevel,
        confidence: mlResult.confidence,
        probabilities: mlResult.probabilities,
      },

      weights: {
        ruleEngine: 0.6,
        mlModel: 0.4,
      },
    },
  }
}

module.exports = {
  analyzeHybridRisk,
}