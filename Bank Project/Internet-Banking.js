// FAQ Accordion
const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");
    const symbol = question.querySelector("span");

    question.addEventListener("click", () => {
        const isActive = item.classList.contains("active");

        faqItems.forEach((faq) => {
            faq.classList.remove("active");
            faq.querySelector(".faq-question span").textContent = "+";
        });

        if (!isActive) {
            item.classList.add("active");
            symbol.textContent = "−";
        }
    });
});


// Scroll Reveal Animation
const revealElements = document.querySelectorAll(
    ".feature-card, .step, .security-point, .section-heading"
);

revealElements.forEach((element) => {
    element.style.opacity = "0";
    element.style.transform = "translateY(25px)";
    element.style.transition = "opacity .7s ease, transform .7s ease";
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15
});

revealElements.forEach((element) => {
    observer.observe(element);
});


// Laptop 3D Tilt Effect (Desktop)
const laptop = document.querySelector(".laptop");

if (laptop && window.matchMedia("(hover: hover)").matches) {
    const heroVisual = document.querySelector(".hero-visual");

    heroVisual.addEventListener("mousemove", (event) => {
        const rect = heroVisual.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        laptop.style.animation = "none";
        laptop.style.transform =
            `rotateY(${-10 + x * 18}deg) rotateX(${5 - y * 12}deg)`;
    });

    heroVisual.addEventListener("mouseleave", () => {
        laptop.style.animation = "float 5s ease-in-out infinite";
        laptop.style.transform = "rotateY(-10deg) rotateX(5deg)";
    });
}