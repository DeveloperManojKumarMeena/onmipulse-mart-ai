const form = document.getElementById("loginForm");
const result = document.getElementById("result");
const button = document.getElementById("submitButton");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    result.textContent = "Sending request...";
    try {
        const response = await fetch("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                userName: document.getElementById("userName").value,
                password: document.getElementById("password").value
            })
        });
        const raw = await response.text();
        let data;
        try { data = JSON.parse(raw); } catch { data = raw; }
        result.textContent = `HTTP ${response.status} ${response.statusText}\n\n${JSON.stringify(data, null, 2)}`;
    } catch (error) {
        result.textContent = `Request failed: ${error.message}`;
    } finally {
        button.disabled = false;
    }
});
