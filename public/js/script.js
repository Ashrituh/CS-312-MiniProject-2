document.addEventListener("DOMContentLoaded", function () {
    console.log("Explore Personalized Jokes loaded successfully!");

    const jokeForm = document.getElementById("jokeForm");
    if (jokeForm) {
        jokeForm.addEventListener("submit", function (e) {
            const userName = document.getElementById("userName").value.trim();

            if (!userName) {
                e.preventDefault();
                alert("Please enter your name!");
                return false;
            }

            if (userName.length > 50) {
                e.preventDefault();
                alert("Name is too long! Please use a shorter name.");
                return false;
            }

            const submitBtn = jokeForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML =
                    '<span class="spinner-border spinner-border-sm me-2"></span>Loading joke...';
                submitBtn.disabled = true;
            }
        });
    }

    const alerts = document.querySelectorAll(".alert");
    alerts.forEach((alert) => {
        setTimeout(() => {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }, 5000);
    });

    const safeModeToggle = document.getElementById("safeMode");
    if (safeModeToggle) {
        safeModeToggle.addEventListener("change", function () {
            if (this.checked) {
                console.log("Safe mode enabled");
            } else {
                console.log("Safe mode disabled");
            }
        });
    }

    const categorySelect = document.getElementById("category");
    if (categorySelect) {
        categorySelect.addEventListener("change", function () {
            const selectedCategory = this.value;
            console.log("Category changed to:", selectedCategory);

            if (selectedCategory === "Dark" && safeModeToggle) {
                safeModeToggle.checked = true;
            }
        });
    }
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute("href"));
        if (target) {
            target.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    });
});
