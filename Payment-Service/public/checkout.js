const payButton = document.getElementById("payButton");
const result = document.getElementById("result");

const API_BASE_URL = "http://localhost:3004";

payButton.addEventListener("click", async () => {
    const orderId = document.getElementById("orderId").value.trim();

    if (!orderId) {
        alert("Please enter Order ID");
        return;
    }

    payButton.disabled = true;
    result.textContent = "";

    try {
        // Agar cookie nahi ja rahi to yahan token rakhein (dev/test ke liye)
        const token = localStorage.getItem("token");

        const headers = {
            "Content-Type": "application/json"
        };

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(
            `${API_BASE_URL}/api/Payment/create/${encodeURIComponent(orderId)}`,
            {
                method: "POST",
                credentials: "include",
                headers
            }
        );

        const rawText = await response.text();
        let data = {};
        try {
            data = rawText ? JSON.parse(rawText) : {};
        } catch {
            data = { message: rawText };
        }

        if (!response.ok) {
            throw new Error(data.message || `Payment initiation failed (${response.status})`);
        }

        const paymentOrder = data.paymentData || data.razorpayOrder;
        if (!paymentOrder) {
            throw new Error("Razorpay Order not found");
        }

        const options = {
            key: data.key,
            amount: paymentOrder.amount,
            currency: paymentOrder.currency,
            name: "Omnipulse AI",
            description: "Order Payment",
            order_id: paymentOrder.razorpayOrderId,
            handler(paymentResponse) {
                console.log("Checkout Response:", paymentResponse);
                result.textContent = JSON.stringify(paymentResponse, null, 4);
                alert("Payment received. Verification pending.");
                payButton.disabled = false;
            },
            modal: {
                ondismiss() {
                    console.log("Checkout closed");
                    payButton.disabled = false;
                }
            },
            theme: {
                color: "#111827"
            }
        };

        const razorpay = new Razorpay(options);

        razorpay.on("payment.failed", (failureResponse) => {
            console.error(failureResponse.error);
            result.textContent = JSON.stringify(failureResponse.error, null, 4);
            payButton.disabled = false;
        });

        razorpay.open();
    } catch (error) {
        console.error(error);
        result.textContent = error.message;
        payButton.disabled = false;
    }
});
