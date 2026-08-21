const express = require('express')
const { createAnalysis } = require('../controllers/analysisController')

const router = express.Router()

router.post('/', createAnalysis)

module.exports = router
