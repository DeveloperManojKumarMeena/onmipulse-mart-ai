const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  street: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  state: {
    type: String,
    required: true
  },
  zip: {
    type: String,
    required: true
  },
  country: {
    type: String,
    required: true
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },

  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be an integer"
      }
    },
    price: [
      {
        amount: {
          type: Number,
          required: true,
        },
        currency: {
          type: String,
          required: true,
          enum: ["USD", "INR"]
        }
      }
    ]
  }],
  status: {
    type: String,
    enum: [
      "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED", "FAILED"],
    default: "PENDING"
  },
  totalPrice: {
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      enum: ["USD", "INR"]
    }
  },
  totalQuantity: {
    type: Number,
    required: true,
    min: 1,
    validate: {
      validator: Number.isInteger,
      message: "Total quantity must be an integer"
    }
  },
  shippingAddress: addressSchema


}, { timestamps: true });

const orderModel = mongoose.model("Orders", orderSchema);

module.exports = orderModel;