const express = require('express');
const {
    getListings,
    createFarmerSubmission,
} = require('../controllers/marketplaceController');

const router = express.Router();

router.get('/listings', getListings);
router.post('/farmer-submissions', createFarmerSubmission);

module.exports = router;
