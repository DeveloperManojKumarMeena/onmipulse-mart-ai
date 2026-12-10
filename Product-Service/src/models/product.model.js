const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
    },
    price: {
        amount: {
            type: Number,
            required: true
        },
        currency: {
            type: String,
            enum: ['USD', 'INR'],
            default: 'INR'
        }
    },
    images: [
        {
            url: String,
            thumbnail: String,
            id: String
        }]
})

productSchema.index({ title:'text', description:'text' });

const productModel =  mongoose.model("Products",productSchema);



module.exports = productModel;