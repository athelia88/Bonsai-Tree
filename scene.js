"use strict";

/* =========================================================
   ZENITH – zentrale, von den APIs getrennte Szenensteuerung
   ========================================================= */
(() => {
    const body = document.body;
    const navigation = document.querySelector(".zenith-navigation");
    const menuToggle = document.querySelector(".zenith-menu-toggle");
    const home = document.querySelector("#zenith-home");
    const liveRegion = document.querySelector("#zenithLiveRegion");
    const panels = [...document.querySelectorAll(".zenith-panel[id]")];
    const sceneControls = [...document.querySelectorAll("[data-scene-target]")];
    const navLinks = [...document.querySelectorAll(".nav-button[data-scene-target]")];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isApplicationPage = body.classList.contains("zenith-application");

    const state = {
        active: body.dataset.scene || "home",
        transitionToken: 0,
        focusTimer: 0,
        pointerFrame: 0
    };

    const sceneLabels = {
        home: "Startszene",
        katze: "Zufälliges Katzenbild",
        bitcoin: "Aktueller Bitcoin-Preis",
        wetter: "Aktuelles Wetter in Zürich",
        strom: "Strom-Tankstellen in der Nähe",
        karte: "Kartenausschnitt von Zürich"
    };

    /* Fügt jedem API-Panel eine einheitliche Schliessen-Schaltfläche hinzu. */
    function addPanelCloseButtons() {
        panels.forEach((panel) => {
            const content = panel.querySelector(".feature-content");

            if (!content || content.querySelector(".zenith-panel-close")) {
                return;
            }

            const closeButton = document.createElement("button");
            closeButton.className = "zenith-panel-close";
            closeButton.type = "button";
            closeButton.dataset.sceneTarget = "home";
            closeButton.setAttribute("aria-label", "Zurück zur Bonsai-Startszene");
            closeButton.innerHTML = `
                <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M6 6l12 12M18 6 6 18"></path>
                </svg>
            `;

            content.prepend(closeButton);
            sceneControls.push(closeButton);
        });
    }

    function closeMobileMenu() {
        if (!navigation || !menuToggle) {
            return;
        }

        navigation.classList.remove("is-menu-open");
        menuToggle.setAttribute("aria-expanded", "false");
    }

    function updateHistory(target, replaceHistory) {
        if (!home || !window.history?.pushState) {
            return;
        }

        const nextUrl = target === "home"
            ? `${window.location.pathname}${window.location.search}`
            : `#${target}`;

        const method = replaceHistory ? "replaceState" : "pushState";
        try {
            window.history[method]({ zenithScene: target }, "", nextUrl);
        } catch (error) {
            /*
                Manche Browser beschränken History-Änderungen bei file://.
                Die Szenensteuerung funktioniert auch ohne URL-Aktualisierung.
            */
            console.info("ZENITH: URL konnte lokal nicht aktualisiert werden.", error);
        }
    }

    function focusCurrentScene(target, token) {
        window.clearTimeout(state.focusTimer);

        const delay = reducedMotion.matches ? 0 : 820;

        state.focusTimer = window.setTimeout(() => {
            if (token !== state.transitionToken) {
                return;
            }

            if (target === "home") {
                const homeHeading = home?.querySelector("h1");

                if (homeHeading) {
                    homeHeading.setAttribute("tabindex", "-1");
                    homeHeading.focus({ preventScroll: true });
                }
                return;
            }

            const panel = document.getElementById(target);
            const heading = panel?.querySelector(".feature-title");

            if (heading) {
                heading.setAttribute("tabindex", "-1");
                heading.focus({ preventScroll: true });
            }
        }, delay);
    }

    /*
        Einzige Funktion, die den sichtbaren Bereich wechselt.
        Schnelle Mehrfachklicks werden über transitionToken entkoppelt.
    */
    function setScene(target, options = {}) {
        const { updateUrl = true, replaceHistory = false, focus = true } = options;
        const validTarget = target === "home" || panels.some((panel) => panel.id === target);

        if (!validTarget) {
            return;
        }

        state.transitionToken += 1;
        const token = state.transitionToken;
        state.active = target;
        body.dataset.scene = target;
        body.classList.add("is-scene-transitioning");

        home?.classList.toggle("is-active", target === "home");
        home?.setAttribute("aria-hidden", String(target !== "home"));

        panels.forEach((panel) => {
            const isActive = panel.id === target;
            panel.classList.toggle("is-active", isActive);
            panel.setAttribute("aria-hidden", String(!isActive));
        });

        navLinks.forEach((link) => {
            const isActive = link.dataset.sceneTarget === target;
            link.classList.toggle("is-active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        closeMobileMenu();

        if (liveRegion) {
            liveRegion.textContent = `${sceneLabels[target] || target} geöffnet.`;
        }

        if (updateUrl) {
            updateHistory(target, replaceHistory);
        }

        if (focus) {
            focusCurrentScene(target, token);
        }

        window.setTimeout(() => {
            if (token === state.transitionToken) {
                body.classList.remove("is-scene-transitioning");
            }
        }, reducedMotion.matches ? 0 : 980);
    }

    function bindSceneControls() {
        sceneControls.forEach((control) => {
            control.addEventListener("click", (event) => {
                const target = control.dataset.sceneTarget;

                if (!target) {
                    return;
                }

                event.preventDefault();
                setScene(target);
            });
        });
    }

    function createParticles() {
        const backLayer = document.querySelector("#zenithParticlesBack");
        const frontLayer = document.querySelector("#zenithParticlesFront");

        if (!backLayer || !frontLayer || reducedMotion.matches) {
            return;
        }

        const compact = window.innerWidth < 700;
        const total = compact ? 24 : 42;

        for (let index = 0; index < total; index += 1) {
            const particle = document.createElement("span");
            const isLight = index % 5 === 0;
            const isBack = index % 3 === 0;
            const layer = isBack ? backLayer : frontLayer;

            particle.className = `zenith-particle${isLight ? " is-light" : ""}`;
            particle.style.setProperty("--x", `${Math.random() * 100}vw`);
            particle.style.setProperty("--drift", `${Math.round(Math.random() * 170 - 85)}px`);
            particle.style.setProperty("--size", `${Math.round(Math.random() * (isBack ? 6 : 9) + 4)}px`);
            particle.style.setProperty("--duration", `${Math.round(Math.random() * 13 + 13)}s`);
            particle.style.setProperty("--delay", `${Math.round(Math.random() * -28)}s`);
            layer.append(particle);
        }
    }

    function bindPointerParallax() {
        if (reducedMotion.matches || !window.matchMedia("(pointer: fine)").matches) {
            return;
        }

        window.addEventListener("pointermove", (event) => {
            if (state.pointerFrame) {
                return;
            }

            state.pointerFrame = window.requestAnimationFrame(() => {
                const x = (event.clientX / window.innerWidth - 0.5) * 2;
                const y = (event.clientY / window.innerHeight - 0.5) * 2;

                body.style.setProperty("--mouse-x", x.toFixed(3));
                body.style.setProperty("--mouse-y", y.toFixed(3));
                state.pointerFrame = 0;
            });
        }, { passive: true });
    }

    function initialScene() {
        if (isApplicationPage) {
            return;
        }

        const hashTarget = window.location.hash.slice(1);
        const validHash = hashTarget && panels.some((panel) => panel.id === hashTarget);

        setScene(validHash ? hashTarget : "home", {
            updateUrl: false,
            focus: false
        });
    }

    addPanelCloseButtons();
    bindSceneControls();
    createParticles();
    bindPointerParallax();
    initialScene();

    menuToggle?.addEventListener("click", () => {
        const willOpen = !navigation.classList.contains("is-menu-open");
        navigation.classList.toggle("is-menu-open", willOpen);
        menuToggle.setAttribute("aria-expanded", String(willOpen));
    });

    window.addEventListener("popstate", () => {
        if (isApplicationPage) {
            return;
        }

        const target = window.location.hash.slice(1) || "home";
        setScene(target, { updateUrl: false, focus: false });
    });

    document.addEventListener("keydown", (event) => {
        if (!isApplicationPage && event.key === "Escape" && state.active !== "home") {
            setScene("home");
        }
    });
})();

