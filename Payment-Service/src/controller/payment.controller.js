const { default: axios } = require("axios");
const {razorpay} = require("../service/Razorpay.service");




const createOrderId = async (req, res) => {
    try {
        const id = req.params.id
        const user = req.user

        const token = req.cookies?.token ||
            req.headers?.authorization?.split(" ")[1];

        const order = await axios.get(`http://localhost:3003/api/order/${id}`, {
            headers: {
                authorization: `bearer ${token}`
            }
        })


        if (String(order.data.Order.userId) !== String(user.id)) {
            return res.status(403).json({
                message: "Forbidden: Order does not belong to this user",
                orderuserId: order.data.Order.userId,
                userId: user.id
            });
        }
           if (order.data.Order.status !== "PENDING") {
            return res.status(409).json({
                message: "Payment cannot be initiated for this order.",
                currentStatus: order.data.Order.status
            });
        }
       
        const options = {
            amount: Math.round(order.data.Order.totalPrice.amount * 100),
            currency: order.data.Order.totalPrice.currency,
            receipt: "receipt_" + Date.now()
        }

        const PaymetOrder = await razorpay.orders.create(options)


        res.status(200).json({
            message: "success",
            order: order.data,
            PaymetRes:PaymetOrder
        })

    } catch (error) {
       console.error(error);

    return res.status(500).json({
        message: "Error from createOrderId",
        error: error.error?.description ||
               error.response?.data ||
               error.message
    });
    }
}

module.exports = { createOrderId }