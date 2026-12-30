const { default: mongoose } = require("mongoose");
const productModel = require("../models/product.model");
const { deleteImages } = require("../services/imagekit");
const { publishToQueue } = require("../broker/broker");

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
        stock: productInfo.stock,
        seller: req.user.id,
        images: filterImage

    })

    await publishToQueue("SellerDashboard.ProductCreated",product)

    return res.status(201).json({
        message: "product added success",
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
    try {
        const { id } = req.params;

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
    } catch (error) {
        res.status(401).json({
            message: "GetProductFnc gave error",
            error
        })
    }


}
const getBluckProductFnc = async (req, res) => {
    try {
        const { idArray } = req.body;

        if (Array.isArray(idArray)) {
            const product = await productModel.find({ _id: { $in: idArray } })
            return res.status(200).json({
                message: "product fetch success",
                product
            })
        } else {
            res.status(404).json({
                message: "send a vaild  produc idArray fild and it's an array"
            })
        }

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });

    }
}

const updateProductFnc = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, price, stock } = req.body;
        const user = req.user;

        const product = await productModel.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (!product.seller.equals(user.id)) {
            return res.status(403).json({
                message: "You are not authorized to update this product"
            });
        }

        const updateData = {};

        if (title !== undefined) {
            updateData.title = title;
        }

        if (description !== undefined) {
            updateData.description = description;
        }

        if (price?.amount !== undefined) {
            updateData["price.amount"] = price.amount;
        }

        if (price?.currency !== undefined) {
            updateData["price.currency"] = price.currency;
        }

        if (stock !== undefined) {
            updateData.stock = stock;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "No fields provided for update"
            });
        }

        const updated = await productModel.findOneAndUpdate(
            { _id: id, seller: user.id },
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            return res.status(404).json({
                message: "Product no longer available"
            });
        }

        return res.status(200).json({
            message: "Product updated successfully",
            updated
        });

    } catch (error) {

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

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
            message: "this error from delete product function",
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

module.exports = { addProductFnc, getProductFnc, getProductByIdFnc, updateProductFnc, deleteProductFnc, sellerAllProductFnc, getBluckProductFnc }