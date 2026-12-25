const payButton = document.getElementById("payButton");
const result = document.getElementById("result");

payButton.addEventListener("click", async () => {

    const orderId = document.getElementById("orderId").value.trim();

    if (!orderId) {
        alert("Please enter Order ID");
        return;
    }

    payButton.disabled = true;
  

    try {

        // Step 1: Call Payment-Service API

        const response = await fetch(
            `http://localhost:3004/api/Payment/create/${orderId}`,
            {
                method: "POST",
                credentials: "include"
            }
        );

        const data = await response.json();
        

        if (!response.ok) {
            throw new Error(data.message || "Payment initiation failed");
        }

        // Step 2: Get Razorpay Order

        const paymentOrder = data.paymentData || data.razorpayOrder;

        if (!paymentOrder) {
            throw new Error("Razorpay Order not found");
        }

        // Step 3: Configure Razorpay Checkout

        const options = {
            key: data.key,

            amount: paymentOrder.amount,

            currency: paymentOrder.currency,

            name: "Omnipulse AI",

            description: "Order Payment",

            order_id: paymentOrder.razorpayOrderId,

            // Payment success callback

            handler: function (response) {

                console.log("Checkout Response:", response);

                result.textContent = JSON.stringify(
                    response,
                    null,
                    4
                );

                alert("Payment received. Verification pending.");

                payButton.disabled = false;
            },

            // Checkout closed by user

            modal: {
                ondismiss: function () {
                    console.log("Checkout closed");
                    payButton.disabled = false;
                }
            },

            theme: {
                color: "#111827"
            }
        };

        // Step 4: Initialize Razorpay

        const razorpay = new Razorpay(options);

        // Step 5: Handle payment failure

        razorpay.on("payment.failed", function (response) {

            console.error(response.error);

            result.textContent = JSON.stringify(
                response.error,
                null,
                4
            );
        });

        // Step 6: Open Checkout

        razorpay.open();

    } catch (error) {

        console.error(error);

        result.textContent = error.message;

        payButton.disabled = false;
    }
});