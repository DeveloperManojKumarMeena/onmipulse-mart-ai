const userModel = require("../model/user.model");
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const registerFnc = async (req, res) => {
    try {
        const { userName, email, password, fullName: { firstName, lastName }, role } = req.body;

        const isUserExists = await userModel.findOne({
            $or: [
                { userName },
                { email }
            ]
        })

        if (isUserExists) {
            return res.status(409).json({ message: "userName & email already exists plz check and try again" })
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({ userName, email, password: hashPassword, fullName: { firstName, lastName }, role })

        const token = jwt.sign({
            id: user._id,
            userName: user.userName,
            email: user.email,
            role: user.role
        }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            maxAge: 24 * 60 * 60 * 1000
        })


        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                userName: user.userName,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                addresses: user.addresses
            }
        })
    } catch (error) {
        console.error("Registration Error:", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }

}

module.exports = { registerFnc }