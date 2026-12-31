const mongoose = require("mongoose");
const orderModel = require("../models/order.model");
const productModel = require("../models/product.model");

const LOW_STOCK_THRESHOLD = 5;

const metricsFnc = async (req, res) => {
    try {
        const sellerId = req.user?.id;

        if (!mongoose.Types.ObjectId.isValid(sellerId)) {
            return res.status(401).json({
                message: "Invalid seller identity"
            });
        }

        const [metrics] = await orderModel.aggregate([
            {
                $match: {
                    "items.seller": new mongoose.Types.ObjectId(sellerId),
                    status: { $nin: ["CANCELLED", "FAILED", "RETURNED"] }
                }
            },
            { $unwind: "$items" },
            {
                $match: {
                    "items.seller": new mongoose.Types.ObjectId(sellerId)
                }
            },
            {
                $set: {
                    itemPrice: {
                        $ifNull: [
                            { $arrayElemAt: ["$items.price.amount", 0] },
                            0
                        ]
                    },
                    currency: {
                        $ifNull: [
                            { $arrayElemAt: ["$items.price.currency", 0] },
                            "INR"
                        ]
                    }
                }
            },
            {
                $facet: {
                    sales: [
                        {
                            $group: {
                                _id: null,
                                orderIds: { $addToSet: "$_id" },
                                unitsSold: { $sum: "$items.quantity" }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                orders: { $size: "$orderIds" },
                                unitsSold: 1
                            }
                        }
                    ],
                    revenue: [
                        {
                            $group: {
                                _id: "$currency",
                                amount: {
                                    $sum: {
                                        $multiply: ["$itemPrice", "$items.quantity"]
                                    }
                                }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                currency: "$_id",
                                amount: 1
                            }
                        },
                        { $sort: { currency: 1 } }
                    ],
                    topProducts: [
                        {
                            $group: {
                                _id: {
                                    productId: "$items.product",
                                    title: "$items.title",
                                    currency: "$currency"
                                },
                                unitsSold: { $sum: "$items.quantity" },
                                revenue: {
                                    $sum: {
                                        $multiply: ["$itemPrice", "$items.quantity"]
                                    }
                                }
                            }
                        },
                        { $sort: { unitsSold: -1, revenue: -1 } },
                        { $limit: 5 },
                        {
                            $project: {
                                _id: 0,
                                productId: "$_id.productId",
                                title: "$_id.title",
                                currency: "$_id.currency",
                                unitsSold: 1,
                                revenue: 1
                            }
                        }
                    ]
                }
            }
        ]);

        return res.status(200).json({
            sales: metrics?.sales?.[0] || { orders: 0, unitsSold: 0 },
            revenue: metrics?.revenue || [],
            topProducts: metrics?.topProducts || []
        });
    } catch (error) {
        console.error("Failed to fetch seller metrics:", error);
        return res.status(500).json({
            message: "Failed to fetch seller metrics",
            error: error.message
        });
    }
};

const getSellerOrdersFnc = async (req, res) => {
    try {
        const sellerId = req.user?.id;
        if (!mongoose.Types.ObjectId.isValid(sellerId)) {
            return res.status(401).json({
                message: "Invalid seller identity"
            });
        }

        const page = req.query.page === undefined ? 1 : Number(req.query.page);
        const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

        if (!Number.isSafeInteger(page) || page < 1 ||
            !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
            return res.status(400).json({
                message: "page must be a positive integer and limit must be between 1 and 100"
            });
        }

        const skip = (page - 1) * limit;
        if (!Number.isSafeInteger(skip)) {
            return res.status(400).json({
                message: "page is too large"
            });
        }

        const sellerObjectId = new mongoose.Types.ObjectId(sellerId);
        const [result] = await orderModel.aggregate([
            {
                $match: {
                    "items.seller": sellerObjectId
                }
            },
            {
                $facet: {
                    orders: [
                        { $sort: { createdAt: -1 } },
                        { $skip: skip },
                        { $limit: limit },
                        {
                            $set: {
                                items: {
                                    $filter: {
                                        input: "$items",
                                        as: "item",
                                        cond: {
                                            $eq: ["$$item.seller", sellerObjectId]
                                        }
                                    }
                                }
                            }
                        }
                    ],
                    total: [{ $count: "count" }]
                }
            }
        ]);

        const total = result?.total?.[0]?.count || 0;
        return res.status(200).json({
            message: "Seller orders fetched successfully",
            orders: result?.orders || [],
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error("Failed to fetch seller orders:", error);
        return res.status(500).json({
            message: "Failed to fetch seller orders",
            error: error.message
        });
    }
};

const getSellerProductsFnc = async (req, res) => {
    try {
        const sellerId = req.user?.id;
        if (!mongoose.Types.ObjectId.isValid(sellerId)) {
            return res.status(401).json({
                message: "Invalid seller identity"
            });
        }

        const products = await productModel
            .find({ seller: new mongoose.Types.ObjectId(sellerId) })
            .sort({ title: 1 })
            .lean();

        const lowStockAlerts = products
            .filter(product => product.stock <= LOW_STOCK_THRESHOLD)
            .map(product => ({
                productId: product._id,
                title: product.title,
                stock: product.stock,
                threshold: LOW_STOCK_THRESHOLD
            }));
            
        

        return res.status(200).json({
            message: "Seller inventory fetched successfully",
            inventory: products,
            lowStockThreshold: LOW_STOCK_THRESHOLD,
            lowStockAlerts
        });
    } catch (error) {
        console.error("Failed to fetch seller products:", error);
        return res.status(500).json({
            message: "Failed to fetch seller products",
            error: error.message
        });
    }
};

module.exports = { metricsFnc,getSellerOrdersFnc, getSellerProductsFnc };