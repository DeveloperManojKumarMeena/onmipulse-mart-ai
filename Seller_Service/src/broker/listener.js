const orderModel = require("../models/order.model")
const PaymentModel = require("../models/payment.model")
const productModel = require("../models/product.model")
const userModel = require("../models/user.model")
const { subscribeToQueue } = require("./broker")


module.exports=async function () {
    subscribeToQueue("SellerDashboard.USER_CREATED",async(user)=>{
        await userModel.create(user)
    })

    subscribeToQueue("SellerDashboard.ProductCreated", async(product)=>{
    await productModel.create(product)
    })

    subscribeToQueue("SellerDashboard.Payment",async(paymentInfo)=>{
    await PaymentModel.create(paymentInfo)
    })

    subscribeToQueue("SellerDashboard.OrderCreate",async(FinalOrder)=>{
 
        await orderModel.create(FinalOrder)
    
    })
}