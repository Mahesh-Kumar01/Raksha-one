const getHealth = (_req, res) => {
  res.json({
    success: true,
    message: 'Raksha One API is running',
  })
}

module.exports = {
  getHealth,
}
