const { body, validationResult } = require("express-validator");

const addressFields = ["street", "city", "state", "zip", "country"];

const orderValidation = [
  body("shippingAddress")
    .exists({ checkNull: true })
    .withMessage("Shipping address is required")
    .bail()
    .isObject({ strict: true })
    .withMessage("Shipping address must be an object"),
  ...addressFields.map((field) =>
    body(`shippingAddress.${field}`)
      .isString()
      .withMessage(`${field} must be a string`)
      .bail()
      .trim()
      .notEmpty()
      .withMessage(`${field} is required`)
  ),
  (req, res, next) => {
    const errors = validationResult(req).formatWith(({ msg, path }) => ({
      field: path,
      message: msg
    }));

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    next();
  }
];

module.exports = { orderValidation };
