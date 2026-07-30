const express = require('express');
const { getImpactStats } = require('../controllers/impactController');

const router = express.Router();

router.get('/stats', getImpactStats);

module.exports = router;
