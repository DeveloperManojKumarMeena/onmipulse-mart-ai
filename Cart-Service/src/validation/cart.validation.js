const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');

const validateCart = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

const cartValidationRules = () => [
    body('productId')
        .notEmpty()
        .withMessage('Product ID is required'),
    custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage('Invalid Product ID'),
    body('quantity')
        .notEmpty()
        .withMessage('Quantity is required')
        .isInt({ min: 1 })
        .withMessage('Quantity must be a positive integer')
        .isInt({ gt: 0 })
        .withMessage('Quantity must be a positive integer'),
        validationResult
]

module.exports = {
    validateCart,
    cartValidationRules
};