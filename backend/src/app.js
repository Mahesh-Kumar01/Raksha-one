const express = require('express')
const healthRoutes = require('./routes/healthRoutes')
const analysisRoutes = require('./routes/analysisRoutes')
const authRoutes = require('./routes/authRoutes')
const app = express()

app.use(express.json())

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204)
  }
  next()
})

app.use('/api/health', healthRoutes)
app.use('/api/analysis', analysisRoutes)
app.use('/api/auth', authRoutes)
module.exports = app
