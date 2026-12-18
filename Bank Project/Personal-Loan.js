document.addEventListener("DOMContentLoaded", function () {

    // =================================
    // 1. EMI CALCULATOR
    // =================================

    const loanAmount = document.getElementById("loanAmount");
    const interestRate = document.getElementById("interestRate");
    const loanTenure = document.getElementById("loanTenure");

    const amountValue = document.getElementById("amountValue");
    const rateValue = document.getElementById("rateValue");
    const tenureValue = document.getElementById("tenureValue");

    const emiValue = document.getElementById("emiValue");
    const totalInterest = document.getElementById("totalInterest");
    const totalPayment = document.getElementById("totalPayment");

    function formatCurrency(value) {

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(value);

    }

    function calculateEMI() {

        let principal = Number(loanAmount.value);
        let annualRate = Number(interestRate.value);
        let months = Number(loanTenure.value);

        let monthlyRate = annualRate / 12 / 100;

        let emi;

        if (monthlyRate === 0) {

            emi = principal / months;

        } else {

            let power = Math.pow(1 + monthlyRate, months);

            emi = principal * monthlyRate * power /
                  (power - 1);

        }

        let total = emi * months;
        let interest = total - principal;

        amountValue.textContent = formatCurrency(principal);
        rateValue.textContent = annualRate + "%";
        tenureValue.textContent = months + " Months";

        emiValue.textContent = formatCurrency(emi);
        totalInterest.textContent = formatCurrency(interest);
        totalPayment.textContent = formatCurrency(total);

    }

    loanAmount.addEventListener("input", calculateEMI);
    interestRate.addEventListener("input", calculateEMI);
    loanTenure.addEventListener("input", calculateEMI);

    calculateEMI();


    // =================================
    // 2. FAQ ACCORDION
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
    // 3. SCROLL REVEAL ANIMATION
    // =================================

    const revealElements = document.querySelectorAll(
        ".highlight-card, .benefit-card, .eligibility-card, .process-card, .faq-item, .section-heading"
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
    // 4. 3D CARD MOUSE EFFECT
    // =================================

    const loanCard = document.querySelector(".loan-card");

    if (loanCard && window.matchMedia("(pointer: fine)").matches) {

        const heroVisual = document.querySelector(".hero-visual");

        heroVisual.addEventListener("mousemove", function (event) {

            const rect = heroVisual.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateY = ((x - centerX) / centerX) * 12;
            const rotateX = ((centerY - y) / centerY) * 8;

            loanCard.style.animation = "none";

            loanCard.style.transform =
                `rotateY(${-15 + rotateY}deg)
                 rotateX(${8 + rotateX}deg)`;

        });

        heroVisual.addEventListener("mouseleave", function () {

            loanCard.style.animation = "";
            loanCard.style.transform = "";

        });

    }


    // =================================
    // 5. SMOOTH NAVIGATION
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