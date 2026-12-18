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

    /* ---------------------------------------------------------
       5. Auth Modal (Sign in / Sign up)
       --------------------------------------------------------- */
    const authModal = document.getElementById("auth-modal");
    const authDialog = authModal ? authModal.querySelector(".auth-modal__dialog") : null;
    const authTabs = authModal ? authModal.querySelectorAll("[data-auth-tab]") : [];
    const authPanels = authModal ? authModal.querySelectorAll("[data-auth-panel]") : [];
    const authOpeners = document.querySelectorAll("[data-auth-open]");
    const FOCUSABLE_SELECTOR =
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    let lastFocusedEl = null;

    const getActivePanel = () =>
        authModal ? authModal.querySelector(".auth-panel.is-active") : null;

    const clearAuthMessage = (panel) => {
        if (!panel) return;
        const message = panel.querySelector(".auth-form__message");
        if (!message) return;
        message.textContent = "";
        message.classList.remove("is-visible", "is-success", "is-error");
    };

    const setAuthTab = (mode, { moveFocus = false } = {}) => {
        if (!authModal) return;
        const nextTab = authModal.querySelector(`[data-auth-tab="${mode}"]`);
        const nextPanel = authModal.querySelector(`[data-auth-panel="${mode}"]`);
        if (!nextTab || !nextPanel) return;

        authTabs.forEach((tab) => {
            const isActive = tab === nextTab;
            tab.classList.toggle("is-active", isActive);
            tab.setAttribute("aria-selected", String(isActive));
            tab.tabIndex = isActive ? 0 : -1;
        });

        authPanels.forEach((panel) => {
            const isActive = panel === nextPanel;
            panel.classList.toggle("is-active", isActive);
            panel.hidden = !isActive;
            if (!isActive) clearAuthMessage(panel);
        });

        const titleId = nextPanel.querySelector(".auth-modal__title")?.id;
        if (authDialog && titleId) {
            authDialog.setAttribute("aria-labelledby", titleId);
        }

        if (moveFocus) nextTab.focus();
    };

    const getFocusableInDialog = () => {
        if (!authDialog) return [];
        return Array.from(authDialog.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
            (el) => el.offsetParent !== null
        );
    };

    const openAuthModal = (mode, trigger) => {
        if (!authModal || !authDialog) return;

        if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
            setDrawerState(false);
        }

        lastFocusedEl = trigger || document.activeElement;
        setAuthTab(mode || "signin");
        authModal.classList.add("is-open");
        authModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";

        window.requestAnimationFrame(() => {
            const panel = getActivePanel();
            const firstInput = panel ? panel.querySelector("input") : null;
            (firstInput || authDialog).focus();
        });
    };

    const closeAuthModal = () => {
        if (!authModal || !authModal.classList.contains("is-open")) return;
        authModal.classList.remove("is-open");
        authModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";

        if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
            lastFocusedEl.focus();
        }
        lastFocusedEl = null;
    };

    if (authModal && authDialog) {
        authOpeners.forEach((opener) => {
            opener.addEventListener("click", (event) => {
                event.preventDefault();
                openAuthModal(opener.dataset.authOpen, opener);
            });
        });

        authModal.querySelectorAll("[data-auth-close]").forEach((el) => {
            el.addEventListener("click", closeAuthModal);
        });

        authTabs.forEach((tab) => {
            tab.addEventListener("click", () => setAuthTab(tab.dataset.authTab));
        });

        authModal.querySelectorAll("[data-auth-switch]").forEach((btn) => {
            btn.addEventListener("click", () => {
                setAuthTab(btn.dataset.authSwitch);
                const panel = getActivePanel();
                const firstInput = panel ? panel.querySelector("input") : null;
                if (firstInput) firstInput.focus();
            });
        });

        // Arrow-key navigation between tabs
        authTabs.forEach((tab, index) => {
            tab.addEventListener("keydown", (event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                const dir = event.key === "ArrowRight" ? 1 : -1;
                const nextTab = authTabs[(index + dir + authTabs.length) % authTabs.length];
                setAuthTab(nextTab.dataset.authTab, { moveFocus: true });
            });
        });

        // Password visibility toggles
        authModal.querySelectorAll("[data-password-toggle]").forEach((toggle) => {
            toggle.addEventListener("click", () => {
                const input = toggle.closest(".auth-password")?.querySelector("input");
                if (!input) return;
                const show = input.type === "password";
                input.type = show ? "text" : "password";
                toggle.textContent = show ? "Hide" : "Show";
                toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
                toggle.setAttribute("aria-pressed", String(show));
            });
        });

        // Fake submit handling for the static demo
        authModal.querySelectorAll("[data-auth-form]").forEach((form) => {
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                const panel = form.closest(".auth-panel");
                const message = form.querySelector(".auth-form__message");
                const mode = form.dataset.authForm;
                if (!message) return;

                if (!form.checkValidity()) {
                    form.reportValidity();
                    return;
                }

                message.textContent =
                    mode === "signup"
                        ? "Account created successfully! You can now sign in."
                        : "Signed in successfully. Welcome back!";
                message.classList.remove("is-error");
                message.classList.add("is-visible", "is-success");

                form.reset();
                form.querySelectorAll("[data-password-toggle]").forEach((toggle) => {
                    const input = toggle.closest(".auth-password")?.querySelector("input");
                    if (input) input.type = "password";
                    toggle.textContent = "Show";
                    toggle.setAttribute("aria-label", "Show password");
                    toggle.setAttribute("aria-pressed", "false");
                });
                if (panel && mode === "signup") {
                    // keep message visible until user switches tabs
                }
            });

            form.addEventListener("input", () => {
                clearAuthMessage(form.closest(".auth-panel"));
            });
        });

        // Escape to close & Tab focus trap
        document.addEventListener("keydown", (event) => {
            if (!authModal.classList.contains("is-open")) return;

            if (event.key === "Escape") {
                event.preventDefault();
                closeAuthModal();
                return;
            }

            if (event.key === "Tab") {
                const focusable = getFocusableInDialog();
                if (focusable.length === 0) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                } else if (!authDialog.contains(document.activeElement)) {
                    event.preventDefault();
                    first.focus();
                }
            }
        });
    }
})();
