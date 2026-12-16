(() => {
    const root = document.documentElement;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReducedMotion) {
        root.classList.add("js-ready");
    }

    /* ---------------------------------------------------------
       1. Mobile Navigation Drawer
       --------------------------------------------------------- */
    const menuToggle = document.querySelector(".menu-toggle");
    const menuOverlay = document.querySelector(".menu-overlay");
    const mobileDrawer = document.querySelector(".mobile-drawer");
    const closeBtn = document.querySelector(".mobile-drawer__close");
    const drawerLinks = document.querySelectorAll(".mobile-drawer a");

    const setDrawerState = (open) => {
        if (!menuToggle || !menuOverlay || !mobileDrawer) return;
        menuToggle.setAttribute("aria-expanded", String(open));
        mobileDrawer.setAttribute("aria-hidden", String(!open));
        menuOverlay.classList.toggle("is-open", open);
        mobileDrawer.classList.toggle("is-open", open);
        document.body.style.overflow = open ? "hidden" : "";
    };

    if (menuToggle && menuOverlay && mobileDrawer) {
        menuToggle.addEventListener("click", () => {
            const isOpen = mobileDrawer.classList.contains("is-open");
            setDrawerState(!isOpen);
        });

        menuOverlay.addEventListener("click", () => setDrawerState(false));
        if (closeBtn) {
            closeBtn.addEventListener("click", () => setDrawerState(false));
        }

        drawerLinks.forEach((link) => {
            link.addEventListener("click", () => setDrawerState(false));
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
                setDrawerState(false);
                menuToggle.focus();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 991 && mobileDrawer.classList.contains("is-open")) {
                setDrawerState(false);
            }
        });
    }

    /* ---------------------------------------------------------
       2. Sticky Header Shadow & Back-to-Top Visibility
       --------------------------------------------------------- */
    const header = document.querySelector(".fixed-header");
    const backToTopBtn = document.querySelector(".back-to-top");

    const handleScroll = () => {
        const scrollY = window.scrollY || window.pageYOffset;
        if (header) {
            header.classList.toggle("is-scrolled", scrollY > 16);
        }
        if (backToTopBtn) {
            backToTopBtn.classList.toggle("is-visible", scrollY > 420);
        }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? "auto" : "smooth",
            });
        });
    }

    /* ---------------------------------------------------------
       3. Scroll-Reveal Animations (IntersectionObserver)
       --------------------------------------------------------- */
    const revealEls = document.querySelectorAll("[data-reveal]");

    if (!prefersReducedMotion && "IntersectionObserver" in window && revealEls.length > 0) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -40px 0px",
            }
        );

        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    /* ---------------------------------------------------------
       4. Gentle Number Counter for Stats
       --------------------------------------------------------- */
    const countEls = document.querySelectorAll("[data-count]");

    const animateCount = (el) => {
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || "";
        if (Number.isNaN(target)) return;

        const duration = 1200;
        const startTime = performance.now();

        const step = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            el.textContent = current.toLocaleString("en-US") + suffix;

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = target.toLocaleString("en-US") + suffix;
            }
        };

        requestAnimationFrame(step);
    };

    if (!prefersReducedMotion && "IntersectionObserver" in window && countEls.length > 0) {
        const countObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateCount(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.35,
            }
        );

        countEls.forEach((el) => countObserver.observe(el));
    }
})();
