const { default: axios } = require("axios");
const { header } = require("express-validator");
const orderModel = require("../model/order.model");

const createOrderFnc = async (req, res) => {
    try {
        const user = req.user;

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
                title: i.title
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

            shippingAddress: {
                street: "123, Gandhi Nagar",
                city: "Jaipur",
                state: "Rajasthan",
                zip: "302015",
                country: "India"
            }
        });



        res.status(200).json({
            message: "Place Order Success",
            orderInfo:FinalOrder
        })
    } catch (error) {

        res.status(500).json({
            message: "Error in createOrderFnc",
            error: error.message
        });
    }
}


module.exports = { createOrderFnc }