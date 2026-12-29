const { sendEmail } = require("../nodemailer/email")
const { subscribeToQueue } = require("./broker")

const raperFnc = ()=>{
    subscribeToQueue("AUTH_NOTIFICATION.USER_CREATED",async (data)=>{
    
    const emailHTMLTemplate = `
    <h1>Welcomde to Omnipluse</h1>
    <p>Dear ${data.fullName.firstName + " "+(data.fullName.lastName || "" )  },</p>
    <p>Thank You for registering with us. we're excited tohave you on board!</p>
    <p>Best regarde,<br/> The Team </p>
    `
    await sendEmail(data.email,"Welcome to Omnipluse","Thank you for registering with us!",emailHTMLTemplate)

    console.log(`email send to ${data.email} for user ${data.fullName.firstName + " "+(data.fullName.lastName || "" )  }`)
})
}

module.exports ={raperFnc}