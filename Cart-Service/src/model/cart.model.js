const mongoose = require('mongoose')

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        unique: true
    },
    items: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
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
            }
        }]
}, { timestamps: true })

const cartModel = mongoose.model("cart", cartSchema)

module.exports=cartModel