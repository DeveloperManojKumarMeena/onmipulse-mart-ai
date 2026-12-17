const { body, validationResult } = require("express-validator");

const MAX_PRODUCT_IMAGES = 5;
const ALLOWED_CURRENCIES = new Set(["USD", "INR"]);

function normalizePrice(value) {
    if (typeof value === "string") {
        try {
            value = JSON.parse(value);
        } catch {
            return null;
        }
    }

    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return null;
    }

    const amount = Number(value.amount);
    const currency = value.currency || "INR";

    return { amount, currency };
}

const validateAddProduct = [
    body("title")
        .isString()
        .withMessage("Title must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Title is required."),
    body("description")
        .optional()
        .isString()
        .withMessage("Description must be a string."),
    body("stock")
        .isInt({ min: 0 })
        .withMessage("Stock must be a non-negative integer."),
    body("price")
        .customSanitizer(normalizePrice)
        .custom((price) => {
            return price !== null
                && price !== undefined
                && Number.isFinite(price.amount)
                && price.amount > 0
                && typeof price.currency === "string"
                && ALLOWED_CURRENCIES.has(price.currency);
        })
        .withMessage("Price must include a positive amount and a currency of USD or INR."),
    (req, res, next) => {
        const errors = validationResult(req).array().map((error) => ({
            field: error.path || error.param,
            message: error.msg
        }));

        if (!Array.isArray(req.files) || req.files.length === 0) {
            errors.push({
                field: "images",
                message: "At least one product image is required."
            });
        } else if (req.files.length > MAX_PRODUCT_IMAGES) {
            errors.push({
                field: "images",
                message: `No more than ${MAX_PRODUCT_IMAGES} product images are allowed.`
            });
        }

        if (errors.length > 0) {
            return res.status(400).json({
                message: "Validation failed",
                errors
            });
        }

        next();
    }
];

module.exports = validateAddProduct;
