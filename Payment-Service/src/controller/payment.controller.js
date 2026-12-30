const { default: axios } = require("axios");
const { razorpay } = require("../service/Razorpay.service");
const PaymentModel = require("../model/payment.model");
const { validateWebhookSignature } = require("razorpay/dist/utils/razorpay-utils");
const { publishToQueue } = require("../broker/broker");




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
        const existingPayment = await PaymentModel.findOne({
            orderId: id,
            userId: user.id,
            status: {
                $in: ["PENDING", "COMPLETED"]
            }
        });

        if (existingPayment) {

            if (existingPayment.status === "COMPLETED") {
                return res.status(409).json({
                    message: "Payment already completed."
                });
            }

            return res.status(200).json({
                message: "Payment order already exists.",
                payment: existingPayment
            });
        }

        const options = {
            amount: Math.round(order.data.Order.totalPrice.amount * 100),
            currency: order.data.Order.totalPrice.currency,
            receipt: "receipt_" + Date.now()
        }


        const PaymetOrder = await razorpay.orders.create(options)


        const paymentData = await PaymentModel.create({
            userId: user.id,
            orderId: id,
            razorpayOrderId: PaymetOrder.id,
            razorpayPaymentId: null,
            signature: null,
            amount: options.amount,
            currency: "INR",
            status: "PENDING",

        })

        res.status(200).json({
            message: "Payment order created successfully",
            paymentData,
            key: process.env.RAZORPAY_KEY_ID,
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

const verifyOrderId = async (req, res) => {
    try {
        const user = req.user;
        const token = req.cookies || req.headers.authorization
        const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body || {};

        const paymentInfo = await PaymentModel.findOne({
            razorpayOrderId: razorpay_order_id
        });

        if (!paymentInfo) {
            return res.status(404).json({
                message: "Payment record not found."
            })
        }
        if (String(paymentInfo.userId) !== String(user.id)) {
            return res.status(403).json({
                message: "Forbidden: Invalid payment owner."
            });
        }

        const secret = process.env.RAZORPAY_KEY_SECRET
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const isValidSignature = validateWebhookSignature(body, razorpay_signature, secret)

        if (isValidSignature) {

            paymentInfo.razorpayPaymentId = razorpay_payment_id
            paymentInfo.status = "COMPLETED"
            paymentInfo.signature = razorpay_signature

            await paymentInfo.save()


            res.status(200).json({ status: 'ok', paymentInfo })
            console.log("payment Verification successful")

            Promise.all([
                publishToQueue("Payment-Notification.Success", {
                    userName: req.user.fullName,
                    amount: paymentInfo.amount,
                    currency: paymentInfo.currency,
                    paymentId: paymentInfo.razorpayOrderId,
                    orderId: paymentInfo.orderId,
                    status: paymentInfo.status
                }),
                publishToQueue("SellerDashboard.Payment", paymentInfo)
            ])

        } else {
            res.status(400).json({ status: "verification failed" })
            console.log("payment verification failed ")

            publishToQueue("Payment-Notification.Failed", {
                userName: req.user.fullName,
                amount: paymentInfo.amount,
                currency: paymentInfo.currency,
                paymentId: paymentInfo.razorpayOrderId,
                orderId: paymentInfo.orderId,
                status: paymentInfo.status
            })


        }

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

module.exports = { createOrderId, verifyOrderId }