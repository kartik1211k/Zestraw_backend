const FarmerSubmission = require('../models/FarmerSubmission');
const marketplaceListings = require('../data/marketplaceListings');

// @desc    Get marketplace buyer listings
// @route   GET /api/marketplace/listings
// @access  Public
exports.getListings = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            count: marketplaceListings.length,
            data: marketplaceListings,
        });
    } catch (error) {
        console.error('Get marketplace listings error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
};

// @desc    Submit farmer parali selling details
// @route   POST /api/marketplace/farmer-submissions
// @access  Public
exports.createFarmerSubmission = async (req, res) => {
    try {
        const { farmerName, contactNumber, quantityTons, location } = req.body;

        if (!farmerName?.trim() || !contactNumber?.trim() || !location?.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Farmer name, contact number, and location are required.',
            });
        }

        const quantity = Number(quantityTons);
        if (!quantity || quantity < 1) {
            return res.status(400).json({
                success: false,
                error: 'Quantity must be at least 1 ton.',
            });
        }

        const phoneDigits = contactNumber.replace(/\D/g, '');
        if (phoneDigits.length < 10) {
            return res.status(400).json({
                success: false,
                error: 'Please enter a valid contact number.',
            });
        }

        const submission = await FarmerSubmission.create({
            farmerName: farmerName.trim(),
            contactNumber: contactNumber.trim(),
            quantityTons: quantity,
            location: location.trim(),
        });

        res.status(201).json({
            success: true,
            data: submission,
            message: 'Your details have been submitted. Our team will contact you shortly.',
        });
    } catch (error) {
        console.error('Create farmer submission error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
};
