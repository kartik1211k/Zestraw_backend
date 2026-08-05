const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    productName: {
        type: String,
        required: [true, 'Please add a product name'],
        trim: true,
        maxlength: [200, 'Name cannot be more than 100 characters']
    },
    productPrice: {
        type: Number,
        required: [true, 'Please add a price'],
        default: 0
    },
    category: {
        type: String,
        required: [true, 'Please add a category'],
        enum: [
            'Plates',
            'Bowls',
            'Cutlery',
            'Section Plates',
            'Cups',
            'ComboPack'
        ]
    },
    sizesAvailable: [{
        size: {
            type: Number,
            required: true
        },
        price: {
            type: Number,
            required: true
        }
    }],
    images: {
        type: [String],
        required: true
    },
    sustainabilityMetrics: {
        CO2Emission: {
            type: Number,
            default: 0
        },
        plasticUse: {
            type: Number,
            default: 0
        },
        plasticAvoided: {
            type: Number,
            default: 0
        },
        paraliUsed: {
            type: Number,
            default: 0
        }
    },
    details: {
        description: {
            heading: String,
            primaryContent: String,
            secondaryContent: String
        },
        keyFeatures: [String],
        technicalSpecifications: [String],
        "last line": [String]
    },
    faqs: [{
        question: String,
        answer: String
    }],
    weight: {
        type: Number,
        required: true
    },
    stock: {
        type: Number,
        required: [true, 'Please add stock quantity'],
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
