const Order = require('../models/Order');

// @desc    Get the environmental impact of all non-cancelled orders
// @route   GET /api/impact/stats
// @access  Public
exports.getImpactStats = async (req, res) => {
    try {
        const orders = await Order.find({ status: { $ne: 'Cancelled' } })
            .populate('orderItems.product', 'sustainabilityMetrics')
            .lean();

        let totalParaliGrams = 0;
        let totalPlasticPieces = 0;

        orders.forEach((order) => {
            order.orderItems.forEach((item) => {
                const quantity = Number(item.quantity) || 0;
                const packSize = Number.parseInt(item.size, 10) || 1;
                const totalUnits = quantity * packSize;
                const weightPerUnit =
                    Number(item.product?.sustainabilityMetrics?.paraliUsed) || 0;
                const itemParaliGrams =
                    (totalUnits * weightPerUnit * 80) / 100;

                totalParaliGrams += itemParaliGrams;
                totalPlasticPieces += totalUnits;
            });
        });

        // Dashboard metrics are in grams and pieces. Convert them for the
        // public Impact page: grams -> kilograms, pieces -> millions.
        const totalParaliUsed = totalParaliGrams / 1000;
        const totalCo2EmissionsSaved = (totalParaliGrams * 1.5) / 1000;
        const plasticPlatesReplaced = totalPlasticPieces / 1000000;

        res.status(200).json({
            success: true,
            data: {
                totalCo2EmissionsSaved: Number(totalCo2EmissionsSaved.toFixed(3)),
                totalParaliUsed: Number(totalParaliUsed.toFixed(3)),
                plasticPlatesReplaced: Number(plasticPlatesReplaced.toFixed(6))
            }
        });
    } catch (error) {
        console.error('Get impact stats error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
