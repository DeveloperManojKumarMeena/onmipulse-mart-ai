const { default: axios } = require("axios");
const { header } = require("express-validator");
const orderModel = require("../model/order.model");
const { publishToQueue } = require("../broker/broker");

const createOrderFnc = async (req, res) => {
    try {
        const user = req.user;

        const shippingAddress = req.body;

        console.log(shippingAddress)

        const token = req.cookies?.token || req.headers?.authorization?.split(" ")[1];

        const cart = await axios.get('http://localhost:3002/api/getCart', {
            headers: {
                authorization: `bearer ${token}`
            }
        })

        const productIdArray = cart.data.cart.items.map(i => i.productId);



        const productResponse = await axios.post(
            "http://localhost:3001/api/products",
            {
                "idArray": productIdArray
            }
        );


        if (!productResponse.data) {
            res.status(404).json({
                message: "product's not found"
            })
        }
        const itemsList = productResponse.data.product.map(i => {

            const cartItem = cart.data.cart.items.find(
                item => item.productId.toString() === i._id.toString()
            );

            return {
                product: i._id,
                quantity: cartItem.quantity,
                price: i.price,
                title: i.title,
                seller: i.seller
            };
        });


        const total = itemsList.reduce((acc, i) => ({
            totalAmount: acc.totalAmount + (i.quantity * i.price.amount),
            totalQuantity: acc.totalQuantity + i.quantity
        }), {
            totalAmount: 0,
            totalQuantity: 0
        });

        console.log('total variable value is ', total)

        const FinalOrder = await orderModel.create({
            userId: user.id,
            items: itemsList,
            status: "PENDING",
            totalPrice: {
                amount: total.totalAmount,
                currency: "INR"
            },
            totalQuantity: total.totalQuantity,
            shippingAddress: shippingAddress.shippingAddress
        });

        await publishToQueue("SellerDashboard.OrderCreate",FinalOrder)
        

        res.status(200).json({
            message: "Place Order Success",
            orderInfo: FinalOrder
        })
    } catch (error) {

        res.status(500).json({
            message: "Error in createOrderFnc",
            error: error.message
        });
    }
}

const getOrderByIdFnc = async (req, res) => {
    const user = req.user;
    const ProuductId = req.params.id;

    try {

        const Order = await orderModel.findById(ProuductId)



        if (Order.userId == user.id) {
            return res.status(200).json({
                message: "Order fetch Success",
                Order
            })
        }

        res.status(403).json({
            Message: "Access Forbidden",

        })
    } catch (error) {
        res.status(500).json({
            Message: "This error from getOrderByIdFnc and error is :",
            error
        })
    }
}

const getUserOrderFnc = async (req, res) => {
    try {
        let user = req.user;
        const page = parseInt(req.query.page) || 1;

        const limit = parseInt(req.query.limit) || 10;

        const skip = (page - 1) * limit;

        const Orders = await orderModel
            .find({ userId: user.id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        if (!Orders) {
            res.status(404).json({
                Message: "Order not found"
            })
        }

        res.status(200).json({
            message: `${user.userName} your order list is `,
            Orders

        })
    } catch (error) {
        res.status(500).json({
            Message: "This error from getUserOrderFnc and error is :",
            error
        })
    }

}

const cancelOrderFnc = async (req, res) => {
    try {
        const user = req.user;
        const OrderId = req.params.id;

        const Order = await orderModel.findById(OrderId)


        if (!Order) {
            return res.status(404).json({
                Message: "Order Not Found"
            })
        }



        if (!Order.userId.equals(user.id)) {
            return res.status(403).json({
                Message: "Request Forbidden: You do not have access"
            });
        }

        if (Order.status !== "PENDING") {
            return res.status(409).json({
                Message: "Order cannot be cancelled at its current status. Only pending orders are eligible for cancellation."
            })
        }


        Order.status = "CANCELLED"


        await Order.save()

        res.status(200).json({
            Message: "Order Cancelled",
            Order
        })

    } catch (error) {
        console.log(error)
        res.status(500).json({
            Message: "this error form cancelOrderFnc and error is",
            error
        })
    }
}

const updateAddressFnc = async (req, res) => {
    try {
        const address = req.body;
        const user = req.user;
        const orderId = req.params.id;

        const Order = await orderModel.findById(orderId);

        if (!Order) {
            return res.status(404).json({
                Message: "Order not fond"
            })
        }
        if (!Order.userId.equals(user.id)) {
            return res.status(403).json({
                Message: "Request Forbidden: You do not have access"
            })
        }
        const allowedStatuses = ["PENDING", "CONFIRMED"];

        if (!allowedStatuses.includes(Order.status)) {
            return res.status(409).json({
                Message: `Shipping address cannot be updated while the order is in ${Order.status} status.`,
                currentStatus: Order.status
            });
        }


        Order.shippingAddress = address.shippingAddress
        await Order.save()
       
        res.status(200).json({
            Message: "Address update success",
            Order
        })
    } catch (error) {
        res.status(500).json({
            Message: "This error from updateAddressFnc and error is ",
            error
        })
    }
}

const getSellerOrderFnc = async (req, res) => {
    try {
        const seller = req.user;


        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;


        const sellerId = new mongoose.Types.ObjectId(seller.id);

        const Orders = await orderModel.aggregate([
            {
                $match: {
                    "items.sellerId": sellerId
                }
            },
            {
                $set: {
                    items: {
                        $filter: {
                            input: "$items",
                            as: "item",
                            cond: {
                                $eq: ["$$item.sellerId", sellerId]
                            }
                        }
                    }
                }
            }
        ]);

        if(!Orders || Orders.length === 0) {
            return res.status(404).json({
                Message: "No orders found for this seller."
            });
        }

        res.status(200).json({
            Message: "Seller orders fetched successfully.",
            Orders
        });


    } catch (error) {
        res.status(500).json({
            Message: "this error from getSellerOrderFunction",
            error
        })
    }
}

const updateStatusFnc =async(req,res)=>{
    const orderId = req.params.id;
    const newStatus = req.body.status;
    const user = req.user;
    
}

module.exports = { createOrderFnc, getOrderByIdFnc, getUserOrderFnc, cancelOrderFnc, updateAddressFnc ,getSellerOrderFnc,updateStatusFnc}