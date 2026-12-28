require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    logger: true,
    debug: true,
    auth: {
        type: 'OAuth2',
        user: process.env.EMAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN,
    },
});

const sendEmail = async (to, subject, text, html) => {
    try {
        await transporter.verify();
       

        const info = await transporter.sendMail({
            from: `"Omnipluse Smart Bajaar" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html,
        });

        console.log('ईमेल भेजा गया:', info.messageId);
    } catch (error) {
        console.error('ईमेल भेजने में त्रुटि:', error);
    }
};

//testing 


