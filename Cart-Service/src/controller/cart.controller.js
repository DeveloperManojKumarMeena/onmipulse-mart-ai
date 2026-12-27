const cartModel = require("../model/cart.model");

const addToCartFnc = async (req, res) => {
    try {
        const { productId, qty=1 } = req.body;
        const userId = req.user.id;

        let Cart = await cartModel.findOne({ user: userId });

        if (!Cart) {
            Cart = new cartModel({ user: userId, items: [] })
        }

        const existingItemIndex = Cart.items.findIndex(item => item.productId.toString() === productId);

        if (existingItemIndex >= 0) {
            Cart.items[existingItemIndex].quantity += qty;
        } else {
            Cart.items.push({ productId, quantity: qty })
        }

        await Cart.save();

        return res.status(200).json({
            Message: "item added to cart Success",
            cartItems: Cart
        })
    } catch (error) {
        res.status(400).json({
            message: "Some error in addToCartFnc in Controller",
            ErrorIs: error
        })
    }
}

const GetCartFnc = async (req, res) => {
    try {
        const user = req.user;

       

        const cart = await cartModel.findOne({ user: user.id })

        if (!cart) {
            res.status(400).json({
                message: "cart not found"
            })
        }
        let total = cart.items.reduce((sum, item) => sum + item.quantity, 0)

        res.status(200).json({
            message: "cart fetch success",
            cart,
            totalItems: total
        })
        console.log(cart)

    } catch (error) {
        res.status(400).json({
            message: "Some error in GetCart in Controller",
            ErrorIs: error
        })
    }
}

const updateCartFnc = async (req, res) => {
    try {
        const { productId, qty } = req.body;
        const userId = req.user.id;

        const cart = await cartModel.findOne({ user: userId });

        if (!cart) {
            return res.status(400).json({
                message: "cart not found"
            })
        }

        const existingItemIndex = cart.items.findIndex(item => item.productId.toString() === productId);

        if (existingItemIndex >= 0) {
            cart.items[existingItemIndex].quantity = qty;
        } else {
            return res.status(400).json({
                message: "item not found in cart"
            })
        }

        await cart.save();

        res.status(200).json({
            message: "cart updated successfully",
            cart
        })
    } catch (error) {
        res.status(400).json({
            message: "Some error in updateCartFnc in Controller",
            ErrorIs: error
        })
    }
}

const deleteItemsFnc = async (req, res) => {
    try {
        const { productId } =  req.params;
      
        const userId = req.user.id;

        const cart = await cartModel.findOne({ user: userId });
        if (!cart) {
            return res.status(400).json({
                message: "cart not found"
            })
        }
        const existingItemIndex = cart.items.findIndex(item => item.productId.toString() === productId)

        if(existingItemIndex === -1) {
            return res.status(400).json({
                message: "item not found in cart"
            })
        } else {
            cart.items.splice(existingItemIndex, 1)
        }
        await cart.save();

        res.status(200).json({
            message: "item delete successfully",
            cart
        })
    } catch (error) {
        res.status(400).json({
            message: "Some error in deleteItemsFnc in Controller",
            ErrorIs: error
        })
    }
}


const deleteCartFnc = async(req,res)=>{
    const userId = req.user.id

    const cart = await cartModel.findOneAndDelete({user:userId})

    if(!cart){
        return res.status(400).json({
            message: "cart not found"
        })
    }

    res.status(200).json({
        message: "cart deleted successfully",
        cart
    })
}

module.exports = { addToCartFnc, GetCartFnc, updateCartFnc, deleteItemsFnc ,deleteCartFnc}