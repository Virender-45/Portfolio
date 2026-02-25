document.getElementById("contactForm").addEventListener("submit", function (e) {
    e.preventDefault();

    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();
    let message = document.getElementById("message").value.trim();
    let msg = document.getElementById("formMsg");

    if (name.length < 3) {
        msg.style.color = "red";
        msg.innerText = "Name must be at least 3 characters";
        return;
    }

    if (!email.includes("@")) {
        msg.style.color = "red";
        msg.innerText = "Enter a valid email";
        return;
    }

    msg.style.color = "green";
    msg.innerText = "Message sent successfully!";
    document.querySelector("form").reset();
});