const backButton = document.getElementById("backButton");

// Back Button Functionality

backButton.addEventListener("click", function () {

    if (
        document.referrer &&
        new URL(document.referrer).origin === window.location.origin
    ) {

        window.history.back();

    } else {

        window.location.href = "explore-services.html";

    }

});


// Scroll Reveal Animation

const revealElements = document.querySelectorAll(
    ".section, .type-card, .benefit-item, .eligibility-card, .process-step"
);

const observer = new IntersectionObserver((entries) => {

    entries.forEach((entry) => {

        if (entry.isIntersecting) {

            entry.target.classList.add("show");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.12
});


revealElements.forEach((element) => {

    element.classList.add("reveal");

    observer.observe(element);

});