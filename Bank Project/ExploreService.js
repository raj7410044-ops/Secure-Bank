/* =====================================
   SECURE BANK - EXPLORE SERVICES
   DYNAMIC JAVASCRIPT
===================================== */

(function () {

    const section = document.getElementById("exploreServices");

    if (!section) return;

    const cards = section.querySelectorAll(".es-card");

    const canvas = document.getElementById("esParticles");
    const ctx = canvas.getContext("2d");

    const modal = document.getElementById("esModal");

    const modalTitle = document.getElementById("esModalTitle");

    const modalDescription =
        document.getElementById("esModalDescription");

    const closeBtn = document.getElementById("esClose");

    const discoverBtn =
        document.getElementById("esDiscover");

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    /* =====================================
       1. GOLDEN PARTICLE ANIMATION
    ===================================== */

    let particles = [];

    let canvasWidth = 0;
    let canvasHeight = 0;

    function resizeCanvas() {

        const rect = section.getBoundingClientRect();

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvasWidth = rect.width;
        canvasHeight = rect.height;

        canvas.width = canvasWidth * dpr;
        canvas.height = canvasHeight * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        particles = [];

        const total = Math.min(
            75,
            Math.floor(canvasWidth / 15)
        );

        for (let i = 0; i < total; i++) {

            particles.push({

                x: Math.random() * canvasWidth,

                y: Math.random() * canvasHeight,

                radius: Math.random() * 2 + 0.5,

                speed: Math.random() * 0.35 + 0.1,

                opacity: Math.random() * 0.5 + 0.2

            });

        }

        if (reduceMotion) {
            drawParticles();
        }

    }


    function drawParticles() {

        ctx.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        particles.forEach(function (particle) {

            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(226, 190, 112, ${particle.opacity})`;

            ctx.fill();

            if (!reduceMotion) {

                particle.y -= particle.speed;

                if (particle.y < 0) {

                    particle.y = canvasHeight;

                    particle.x =
                        Math.random() * canvasWidth;

                }

            }

        });

        if (!reduceMotion) {

            requestAnimationFrame(drawParticles);

        }

    }


    resizeCanvas();

    drawParticles();

    window.addEventListener("resize", resizeCanvas);


    /* =====================================
       2. 3D INTERACTIVE CARD EFFECT
    ===================================== */

    cards.forEach(function (card) {

        card.addEventListener("pointermove", function (event) {

            if (reduceMotion) return;

            if (event.pointerType === "touch") return;

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;

            const y = event.clientY - rect.top;

            const centerX = rect.width / 2;

            const centerY = rect.height / 2;

            const rotateX =
                ((y - centerY) / centerY) * -7;

            const rotateY =
                ((x - centerX) / centerX) * 7;

            card.style.transform =
                `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;

            card.style.setProperty(
                "--mouse-x",
                `${x}px`
            );

            card.style.setProperty(
                "--mouse-y",
                `${y}px`
            );

        });


        card.addEventListener("pointerleave", function () {

            card.style.transform = "";

        });

    });


    /* =====================================
       3. FEATURE INFORMATION POPUP
    ===================================== */

    let previousFocus = null;

    function openModal(card) {

        previousFocus = document.activeElement;

        modalTitle.textContent =
            card.dataset.title;

        modalDescription.textContent =
            card.dataset.description;

        modal.classList.add("es-active");

        modal.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.style.overflow = "hidden";

        closeBtn.focus();

    }


    function closeModal() {

        modal.classList.remove("es-active");

        modal.setAttribute(
            "aria-hidden",
            "true"
        );

        document.body.style.overflow = "";

        if (previousFocus) {
            previousFocus.focus();
        }

    }


    cards.forEach(function (card) {

        card.addEventListener("click", function () {

            openModal(card);

        });

    });


    closeBtn.addEventListener(
        "click",
        closeModal
    );


    modal.addEventListener("click", function (event) {

        if (event.target === modal) {

            closeModal();

        }

    });


    document.addEventListener("keydown", function (event) {

        if (
            event.key === "Escape" &&
            modal.classList.contains("es-active")
        ) {

            closeModal();

        }

    });


    /* =====================================
       4. DISCOVER BUTTON
    ===================================== */

    discoverBtn.addEventListener("click", function () {

        const grid =
            document.getElementById("esFeatureGrid");

        grid.scrollIntoView({

            behavior: reduceMotion ? "auto" : "smooth",

            block: "center"

        });

    });


    /* =====================================
       5. SCROLL REVEAL ANIMATION
    ===================================== */

    const revealElements =
        section.querySelectorAll(".es-reveal");

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(

            function (entries) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("es-visible");

                        observer.unobserve(entry.target);

                    }

                });

            },

            {
                threshold: 0.12
            }

        );


        revealElements.forEach(function (element, index) {

            element.style.transitionDelay =
                `${Math.min(index * 100, 400)}ms`;

            observer.observe(element);

        });

    } else {

        revealElements.forEach(function (element) {

            element.classList.add("es-visible");

        });

    }

})();