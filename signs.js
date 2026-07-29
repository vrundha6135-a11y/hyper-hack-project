const express = require('express');
const router = express.Router();

// Get all signs by category
router.get('/:category', (req, res) => {
  const { category } = req.params;
  const { lang } = req.query;
  res.json({
    success: true,
    category,
    language: lang || 'ISL',
    message: 'Signs served from frontend data — no DB needed for content',
    count: category === 'alpha' ? 26 : category === 'nums' ? 11 : category === 'hindi' ? 26 : 20
  });
});

module.exports = router;
