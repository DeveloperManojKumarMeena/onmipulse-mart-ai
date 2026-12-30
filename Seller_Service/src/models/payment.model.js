const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true
    },
    razorpayOrderId: {
        type: String,
        required: true,
        unique: true
    },
    razorpayPaymentId: {
        type: String,
        unique: true,
        sparse: true
    },
    signature: {
        type: String
    },
    amount: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isSafeInteger
    },
    currency: {
        type: String,
        default: "INR",
        required: true,
        uppercase: true
    },
    status: {
        type: String,
        enum: ["PENDING", "COMPLETED", "FAILED"],
        default: "PENDING"
    }
}, {
    timestamps: true
});

const PaymentModel = mongoose.model("Payment", PaymentSchema);

module.exports = PaymentModel;