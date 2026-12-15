const { default: mongoose } = require("mongoose");
const productModel = require("../models/product.model");
const { deleteImages } = require("../services/imagekit");

const addProductFnc = async (req, res) => {
    const productImages = req.imageData
    const productInfo = req.body

    const filterImage = productImages.map((img) => {
        return {
            id: img.fileId,
            url: img.url,
            thumbnail: img.thumbnailUrl
        };
    });

    const product = await productModel.create({
        title: productInfo.title,
        description: productInfo.description,
        price: productInfo.price,
        seller: req.user.id,
        images: filterImage

    })


    return res.status(201).json({
        message: "product added sucess in controller",
        product
    })
}

const getProductFnc = async (req, res) => {
    const { q, maxprice, minprice, skip = 0, limit = 20 } = req.query;

    const filter = {}


    if (q) {
        filter.$text = { $search: q }
    } else {
        return res.status(400).json({
            message: "Invalid requset without query"
        })
    }

    if (minprice) {
        filter['price.amount'] = { ...filter['price.amount'], $gte: Number(minprice) }
    }

    if (maxprice) {
        filter['price.amount'] = { ...filter['price.amount'], $lte: Number(maxprice) }
    }

    const products = await productModel.find(filter).skip(Number(skip)).limit(Number(limit), 20);

    if (!products || products.length === 0) {
        return res.status(404).json({
            message: "product not found",
        })
    }

    return res.status(200).json({
        message: "product fetch success",
        products: products
    })
}

const getProductByIdFnc = async (req, res) => {
    const { id } = req.params;
    console.log(id)
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid Product Id" })
    }

    const product = await productModel.findById(id);

    if (!product) {
        return res.status(402).json({
            message: "product not found"
        })
    }

    return res.status(200).json({
        message: "product fetch success",
        product
    })
}

const updateProductFnc = async (req, res) => {
    const { id } = req.params;
    const { title, description, price: { amount, currency } } = req.body;
    const user = req.user;
    const product = await productModel.findById(id)

    if (!product) {
        return res.status(402).json({
            message: "product not found"
        })
    } else if (product.seller.equals(user.id)) {

        const updated = await productModel.findOneAndUpdate(
            { _id: id, seller: user.id },
            {
                $set: {
                    title,
                    description,
                    price: { amount, currency }
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        return res.status(200).json({
            message: "product update success",
            seller: user.id,
            productseller: product.seller,
            updated
        })
    }

    return res.status(400).json({
        message: "Invalide user request",
    })
}

const deleteProductFnc = async (req, res) => {
    try {
        const { id } = req.params;
        const user = req.user;

        const product = await productModel.findById(id)

        if (!product) {
            return res.status(402).json({
                message: "product not found"
            })
        } else if (product.seller.equals(user.id)) {
           const deleteProduct = await productModel.findOneAndDelete({
                _id: id,
                seller: user.id
            });
            
            const deleteImage = await deleteImages(product.images.map(i => i.id))

            return res.status(200).json({
                message: 'Product deleted success',
                deleteImage,
                deleteProduct
            })
        } else {
            return res.status(401).json({
                message: "UnAothorise Request"
            })
        }
    } catch (error) {
        res.status(401).json({
            message:"this error from delete product function",
            error
        })
    }
}

const sellerAllProductFnc = async (req, res) => {
    const seller = req.user;

    const allProducts = await productModel.find({ seller: seller.id })

    if (!allProducts.length) {
        return res.status(402).json({
            message: "You not have any product"
        })
    } else {
        return res.status(200).json({
            message: "All products fetch success",
            allProducts
        })
    }
}

module.exports = { addProductFnc, getProductFnc, getProductByIdFnc, updateProductFnc, deleteProductFnc, sellerAllProductFnc }