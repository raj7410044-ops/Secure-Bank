document.addEventListener("DOMContentLoaded", function () {


    // =================================
    // 1. FAQ ACCORDION
    // =================================

    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach(function (item) {

        const question = item.querySelector(".faq-question");
        const answer = item.querySelector(".faq-answer");

        question.addEventListener("click", function () {

            const isActive = item.classList.contains("active");

            faqItems.forEach(function (otherItem) {

                otherItem.classList.remove("active");

                otherItem.querySelector(".faq-answer").style.maxHeight = null;

            });

            if (!isActive) {

                item.classList.add("active");

                answer.style.maxHeight =
                    answer.scrollHeight + "px";

            }

        });

    });


    // =================================
    // 2. SCROLL REVEAL ANIMATION
    // =================================

    const revealElements = document.querySelectorAll(
        ".feature-card, .account-card, .security-card, .process-card, .faq-item, .section-heading"
    );

    revealElements.forEach(function (element) {

        element.classList.add("reveal");

    });

    const observer = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                entry.target.classList.add("show");

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.12
    });

    revealElements.forEach(function (element) {

        observer.observe(element);

    });


    // =================================
    // 3. 3D SMARTPHONE MOUSE EFFECT
    // =================================

    const phone = document.querySelector(".phone");

    const heroVisual = document.querySelector(".hero-visual");

    if (phone && heroVisual &&
        window.matchMedia("(pointer: fine)").matches) {

        heroVisual.addEventListener("mousemove", function (event) {

            const rect = heroVisual.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateY = ((x - centerX) / centerX) * 10;
            const rotateX = ((centerY - y) / centerY) * 8;

            phone.style.animation = "none";

            phone.style.transform =
                `rotateY(${-13 + rotateY}deg)
                 rotateX(${5 + rotateX}deg)`;

        });

        heroVisual.addEventListener("mouseleave", function () {

            phone.style.animation = "";
            phone.style.transform = "";

        });

    }


    // =================================
    // 4. SMOOTH NAVIGATION
    // =================================

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {

        link.addEventListener("click", function (event) {

            const targetId = this.getAttribute("href");

            const target = document.querySelector(targetId);

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    });


});