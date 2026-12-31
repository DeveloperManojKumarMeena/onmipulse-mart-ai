const mongoose = require("mongoose");
const orderModel = require("../models/order.model");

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

module.exports = { metricsFnc };