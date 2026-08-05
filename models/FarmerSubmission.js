const mongoose = require('mongoose');

const farmerSubmissionSchema = new mongoose.Schema(
    {
        farmerName: {
            type: String,
            required: true,
            trim: true,
        },
        contactNumber: {
            type: String,
            required: true,
            trim: true,
        },
        quantityTons: {
            type: Number,
            required: true,
            min: 1,
        },
        location: {
            type: String,
            required: true,
            trim: true,
        },
        status: {
            type: String,
            enum: ['Pending', 'Contacted', 'Closed'],
            default: 'Pending',
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('FarmerSubmission', farmerSubmissionSchema);
