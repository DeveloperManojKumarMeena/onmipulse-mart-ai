const userModel = require("../model/user.model");
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const redis = require('../db/redis');
const { publishToQueue } = require("../broker/broker");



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

    await Promise.all([
        publishToQueue('AUTH_NOTIFICATION.USER_CREATED',{
            id: user._id,
            username:user.userName,
            email:user.email,
            fullName:user.fullName
        }),
        publishToQueue('SellerDashboard.USER_CREATED',user)
    ]); 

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

const loginFnc = async (req, res) => {
    try {
        const { userName, email, password } = req.body;

        const isUserExists = await userModel.findOne({ $or: [{ userName }, { email }] }).select("+password")

        if (!isUserExists) {
            return res.status(404).json({ message: 'user not found please check username and email' })
        }

        const isPasswordMatch = await bcrypt.compare(password, isUserExists.password)

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid password please check"
            })
        }

        isUserExists.password = null;

        const token = jwt.sign({
            id: isUserExists._id,
            userName: isUserExists.userName,
            email: isUserExists.email,
            role: isUserExists.role
        }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            maxAge: 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            success: true,
            message: "user Login successfully",
            user: isUserExists
        })

    } catch (error) {
        console.log(`Hey bro it's error from catch part in loginFnc and error is ${error}`)
    }
}

const getProfileFnc = async (req, res) => {


    const userInfo = await userModel.findOne({ _id: req.user.id });



    res.status(201).json({
        Message: "user Info Fetch Success",
        userInfo: userInfo
    })
}

const logoutUserFnc = async (req, res) => {
    const token = req.cookies.token;

    if (token) {
        await redis.set(`blacklist: ${token}`, 'true', 'EX', 24 * 60 * 60);
    }

    res.clearCookie('token', {
        httpOnly: true,
        secure: true,

    });

    return res.status(200).json({ message: "Logged out successfully" });

}



module.exports = { registerFnc, loginFnc, getProfileFnc, logoutUserFnc }