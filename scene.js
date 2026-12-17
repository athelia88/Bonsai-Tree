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

/* =========================================================
   LIVING BONSAI – Fortune Leaf und automatische Atmosphäre
   Dieses Modul arbeitet ausschließlich auf der Hauptseite.
   ========================================================= */
(() => {
    const body = document.body;

    if (!body.classList.contains("zenith-page")) {
        return;
    }

    const scene = document.querySelector(".zenith-scene");
    const bonsai = document.querySelector(".zenith-bonsai-wrap");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!scene || !bonsai) {
        return;
    }

    /* Drei bewusst gemischte Kategorien mit insgesamt über 30 Botschaften. */
    const fortuneMessages = [
        "Dein Glück wächst leise – genau wie dieser Baum.",
        "Ein kleiner Zufall könnte heute Grosses verändern.",
        "Manchmal führt der längste Weg zum schönsten Ziel.",
        "Du musst nicht alles heute lösen. Ein guter Anfang genügt.",
        "Etwas, das du fast aufgegeben hast, beginnt wieder zu wachsen.",
        "Deine ruhige Entscheidung wird lauter wirken als jeder Zweifel.",
        "Der richtige Moment erkennt dich manchmal zuerst.",
        "Heute darfst du deiner Neugier ein wenig mehr vertrauen.",
        "Ein freundlicher Gedanke kehrt auf unerwartetem Weg zurück.",
        "Du bist näher am Ziel, als die Aussicht vermuten lässt.",
        "Die Sterne stehen günstig. Ausser für deinen Wecker.",
        "Ein neues Kapitel wartet. Vielleicht auch nur ein Snack.",
        "Dein Kaffee weiss mehr über den heutigen Plan als du.",
        "Eine Socke wird verschwinden. Dafür erscheint eine gute Idee.",
        "Das Universum empfiehlt heute: erst denken, dann noch einmal snacken.",
        "Du wirst bald etwas finden, das du gar nicht gesucht hast. Wahrscheinlich Ladekabel.",
        "Ein mutiger Klick bringt Glück. Dieser hier zählt bereits.",
        "Heute ist ein guter Tag, um so zu tun, als wäre alles Teil des Plans.",
        "Eine überraschend kompetente Version von dir übernimmt gleich.",
        "Deine nächste brillante Idee tarnt sich möglicherweise als Unsinn.",
        "Zwischen zwei stillen Momenten wartet eine offene Tür.",
        "Der Mond bewahrt eine Antwort, stellt aber noch die falsche Frage.",
        "Wo das Licht den Ast berührt, beginnt ein noch namenloser Weg.",
        "Ein leiser Wind trägt heute deinen Namen weiter als gewöhnlich.",
        "Die Nacht hat einen Gedanken für dich zurückgelassen.",
        "Etwas Goldenes bewegt sich am Rand deiner nächsten Entscheidung.",
        "Der Baum erinnert sich an Wege, die noch niemand gegangen ist.",
        "Eine zufällige Begegnung wird bald weniger zufällig erscheinen.",
        "Hinter dem Offensichtlichen wartet heute die bessere Geschichte.",
        "Der nächste Regen nimmt etwas Altes mit und lässt Klarheit zurück.",
        "Ein unausgesprochener Wunsch hat bereits Wurzeln geschlagen.",
        "Wenn du heute innehältst, hörst du vielleicht den richtigen Gedanken.",
        "Das Licht zwischen den Blättern zeigt nur den nächsten Schritt – das reicht.",
        "Eine Antwort kommt nicht zu spät. Sie nimmt nur den schöneren Weg.",
        "Dein Glück hat heute keine Eile, aber eine ausgezeichnete Richtung.",
        "Der Zufall hat dich bemerkt. Bleib aufmerksam."
    ];

    const fortuneState = {
        busy: false,
        open: false,
        lastIndex: -1,
        lastFocused: null
    };

    function createFortuneElements() {
        const leaf = document.createElement("button");
        leaf.className = "fortune-leaf";
        leaf.type = "button";
        leaf.setAttribute("aria-label", "Glücksblatt pflücken");
        leaf.title = "Ein besonderes Blatt bewegt sich im Wind …";
        bonsai.append(leaf);

        /*
         * Das Blatt liegt absichtlich direkt im <body>.
         * Die Startseite ist eine bildschirmgrosse Ebene über der Baumgrafik;
         * innerhalb der Baumebene wäre das Blatt sichtbar, aber nicht anklickbar.
         */
        body.append(leaf);

        /*
         * Weil das Blatt nicht mehr im Baum-Container liegt, übernehmen wir seine
         * Bildschirmposition. So bleibt es optisch genau auf demselben Ast.
         */
        const alignLeafWithTree = () => {
            const treeRect = bonsai.getBoundingClientRect();
            leaf.style.left = `${treeRect.left + treeRect.width * 0.67}px`;
            leaf.style.top = `${treeRect.top + treeRect.height * 0.27}px`;
        };

        window.requestAnimationFrame(alignLeafWithTree);
        window.addEventListener("resize", alignLeafWithTree, { passive: true });
        bonsai.addEventListener("transitionend", alignLeafWithTree);

        const treeImage = bonsai.querySelector("img");
        treeImage?.addEventListener("load", alignLeafWithTree, { once: true });

        const overlay = document.createElement("div");
        overlay.className = "fortune-overlay";
        overlay.setAttribute("aria-hidden", "true");
        overlay.innerHTML = `
            <section
                class="fortune-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="fortuneTitle"
                aria-describedby="fortuneMessage"
            >
                <button class="fortune-close" type="button" aria-label="Glückskarte schliessen">
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="M6 6l12 12M18 6 6 18"></path>
                    </svg>
                </button>
                <p class="fortune-card-kicker" id="fortuneTitle">Fortune Leaf</p>
                <p class="fortune-message" id="fortuneMessage"></p>
                <p class="fortune-card-note">Eine Botschaft aus den Ästen von ZENITH.</p>
            </section>
        `;
        body.append(overlay);

        return {
            leaf,
            overlay,
            card: overlay.querySelector(".fortune-card"),
            message: overlay.querySelector(".fortune-message"),
            close: overlay.querySelector(".fortune-close")
        };
    }

    const fortune = createFortuneElements();

    function pickFortune() {
        let index;

        do {
            index = Math.floor(Math.random() * fortuneMessages.length);
        } while (index === fortuneState.lastIndex && fortuneMessages.length > 1);

        fortuneState.lastIndex = index;
        return fortuneMessages[index];
    }

    function createFortuneSparks(x, y, count = 10) {
        if (reducedMotion.matches) {
            return;
        }

        for (let index = 0; index < count; index += 1) {
            const spark = document.createElement("span");
            const angle = Math.random() * Math.PI * 2;
            const distance = 24 + Math.random() * 62;

            spark.className = "fortune-spark";
            spark.style.left = `${x}px`;
            spark.style.top = `${y}px`;
            spark.style.setProperty("--spark-x", `${Math.cos(angle) * distance}px`);
            spark.style.setProperty("--spark-y", `${Math.sin(angle) * distance}px`);
            spark.style.setProperty("--spark-size", `${3 + Math.random() * 4}px`);
            body.append(spark);

            window.setTimeout(() => spark.remove(), 950);
        }
    }

    function openFortuneCard() {
        fortune.message.textContent = pickFortune();
        fortune.overlay.classList.add("is-open");
        fortune.overlay.setAttribute("aria-hidden", "false");
        fortuneState.open = true;
        fortuneState.busy = false;
        fortune.close.focus({ preventScroll: true });
    }

    function closeFortuneCard() {
        if (!fortuneState.open) {
            return;
        }

        fortune.overlay.classList.remove("is-open");
        fortune.overlay.setAttribute("aria-hidden", "true");
        fortuneState.open = false;

        window.setTimeout(() => {
            fortune.leaf.classList.remove("is-detached");
            fortuneState.lastFocused?.focus?.({ preventScroll: true });
        }, reducedMotion.matches ? 0 : 440);
    }

    async function animateFortuneLeaf() {
        if (fortuneState.busy || fortuneState.open) {
            return;
        }

        fortuneState.busy = true;
        fortuneState.lastFocused = document.activeElement;
        const rect = fortune.leaf.getBoundingClientRect();
        fortune.leaf.classList.add("is-detached");

        if (reducedMotion.matches || typeof fortune.leaf.animate !== "function") {
            openFortuneCard();
            return;
        }

        const flightLeaf = document.createElement("span");
        flightLeaf.className = "fortune-flight-leaf";
        flightLeaf.style.left = `${rect.left}px`;
        flightLeaf.style.top = `${rect.top}px`;
        flightLeaf.style.width = `${rect.width}px`;
        flightLeaf.style.height = `${rect.height}px`;
        body.append(flightLeaf);

        const startX = rect.left + rect.width / 2;
        const startY = rect.top + rect.height / 2;
        const targetX = window.innerWidth / 2 - startX;
        const targetY = window.innerHeight / 2 - startY;

        createFortuneSparks(startX, startY, 8);

        window.setTimeout(() => {
            createFortuneSparks(startX - 50, startY + 110, 9);
        }, 720);

        window.setTimeout(() => {
            createFortuneSparks(window.innerWidth / 2, window.innerHeight / 2, 14);
        }, 1400);

        const flight = flightLeaf.animate(
            [
                { offset: 0, transform: "translate3d(0,0,0) rotate(-12deg) scale(1)", opacity: 1 },
                { offset: 0.08, transform: "translate3d(2px,-2px,0) rotate(-20deg) scale(1.02)" },
                { offset: 0.15, transform: "translate3d(-3px,3px,0) rotate(8deg) scale(1.02)" },
                { offset: 0.24, transform: "translate3d(15px,24px,0) rotate(46deg) scale(1.05)" },
                { offset: 0.46, transform: "translate3d(-72px,105px,0) rotate(238deg) scale(1.22)" },
                { offset: 0.68, transform: `translate3d(${targetX * 0.46}px,${targetY * 0.52}px,0) rotate(474deg) scale(1.75)` },
                { offset: 0.84, transform: `translate3d(${targetX * 0.78}px,${targetY * 0.82}px,0) rotate(665deg) scale(2.8)`, opacity: 0.95 },
                { offset: 1, transform: `translate3d(${targetX}px,${targetY}px,0) rotate(810deg) scale(5.2)`, opacity: 0 }
            ],
            {
                duration: 1680,
                easing: "cubic-bezier(0.22, 0.68, 0.2, 1)",
                fill: "forwards"
            }
        );

        try {
            await flight.finished;
        } catch {
            /* Eine unterbrochene Animation darf die Karte nicht blockieren. */
        }

        flightLeaf.remove();
        openFortuneCard();
    }

    fortune.leaf.addEventListener("click", animateFortuneLeaf);
    fortune.close.addEventListener("click", closeFortuneCard);
    fortune.overlay.addEventListener("click", (event) => {
        if (event.target === fortune.overlay) {
            closeFortuneCard();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && fortuneState.open) {
            event.stopImmediatePropagation();
            closeFortuneCard();
        }
    }, true);

    /* ---------- Wetter und Tageszeit ---------- */

    function createWeatherLayer() {
        const layer = document.createElement("div");
        layer.className = "zenith-weather-layer";
        layer.setAttribute("aria-hidden", "true");
        layer.innerHTML = `
            <div class="zenith-sun-glow"><span></span></div>
            <div class="zenith-cloud-field">
                <span class="zenith-cloud"></span>
                <span class="zenith-cloud"></span>
                <span class="zenith-cloud"></span>
            </div>
            <div class="zenith-fog-field">
                <span class="zenith-fog-bank"></span>
                <span class="zenith-fog-bank"></span>
                <span class="zenith-fog-bank"></span>
                <span class="zenith-fog-bank"></span>
            </div>
            <div class="zenith-rain-field"></div>
            <div class="zenith-snow-field"></div>
            <div class="zenith-mist"></div>
            <div class="zenith-storm-flash"></div>
        `;
        scene.append(layer);

        const rainField = layer.querySelector(".zenith-rain-field");
        const snowField = layer.querySelector(".zenith-snow-field");
        const compact = window.innerWidth < 700;

        for (let index = 0; index < (compact ? 18 : 30); index += 1) {
            const drop = document.createElement("span");
            drop.className = "zenith-rain-drop";
            drop.style.setProperty("--rain-x", `${Math.random() * 100}vw`);
            drop.style.setProperty("--rain-duration", `${0.9 + Math.random() * 0.9}s`);
            drop.style.setProperty("--rain-delay", `${Math.random() * -3}s`);
            rainField.append(drop);
        }

        for (let index = 0; index < (compact ? 16 : 26); index += 1) {
            const flake = document.createElement("span");
            flake.className = "zenith-snowflake";
            flake.style.setProperty("--snow-x", `${Math.random() * 100}vw`);
            flake.style.setProperty("--snow-size", `${4 + Math.random() * 7}px`);
            flake.style.setProperty("--snow-duration", `${9 + Math.random() * 10}s`);
            flake.style.setProperty("--snow-delay", `${Math.random() * -18}s`);
            snowField.append(flake);
        }
    }

    function zurichHour() {
        const hour = new Intl.DateTimeFormat("en-GB", {
            timeZone: "Europe/Zurich",
            hour: "2-digit",
            hourCycle: "h23"
        }).format(new Date());

        return Number.parseInt(hour, 10);
    }

    function neutralDayPhase() {
        const hour = zurichHour();

        if (hour >= 5 && hour < 9) return "morning";
        if (hour >= 9 && hour < 17) return "day";
        if (hour >= 17 && hour < 21) return "evening";
        return "night";
    }

    function minutesFromIso(value) {
        const match = String(value || "").match(/T(\d{2}):(\d{2})/);

        if (!match) return null;
        return Number(match[1]) * 60 + Number(match[2]);
    }

    function phaseFromWeather(data) {
        const current = minutesFromIso(data.current?.time);
        const sunrise = minutesFromIso(data.daily?.sunrise?.[0]);
        const sunset = minutesFromIso(data.daily?.sunset?.[0]);

        if (current === null || sunrise === null || sunset === null) {
            return neutralDayPhase();
        }

        if (current < sunrise - 30 || current > sunset + 45) return "night";
        if (current <= sunrise + 120) return "morning";
        if (current >= sunset - 90) return "evening";
        return "day";
    }

    function weatherFromCode(code) {
        if ([95, 96, 99].includes(code)) return "storm";
        if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
        if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
        /* WMO 45 und 48 bedeuten Nebel bzw. gefrierenden Nebel. */
        if ([45, 48].includes(code)) return "fog";
        if ([2, 3, 45, 48].includes(code)) return "cloudy";
        if ([2, 3].includes(code)) return "cloudy";
        if ([0, 1].includes(code)) return "clear";
        return "neutral";
    }

    function applyAtmosphere(data) {
        const weather = weatherFromCode(Number(data.current?.weather_code));
        const windSpeed = Number(data.current?.wind_speed_10m || 0);
        let wind = windSpeed >= 25 ? "windy" : windSpeed >= 10 ? "breezy" : "calm";

        if ((weather === "rain" || weather === "storm") && wind === "calm") {
            wind = "breezy";
        }

        body.dataset.weather = weather;
        body.dataset.dayPhase = phaseFromWeather(data);
        body.dataset.wind = wind;
        body.dataset.atmosphere = "live";

        window.dispatchEvent(new CustomEvent("zenith:atmosphere", {
            detail: { weather, wind, dayPhase: body.dataset.dayPhase }
        }));
    }

    function readWeatherCache() {
        try {
            const cached = JSON.parse(sessionStorage.getItem("zenith-weather") || "null");

            if (cached && Date.now() - cached.savedAt < 15 * 60 * 1000) {
                return cached.data;
            }
        } catch {
            /* file:// oder restriktive Browser dürfen Storage blockieren. */
        }

        return null;
    }

    function writeWeatherCache(data) {
        try {
            sessionStorage.setItem("zenith-weather", JSON.stringify({
                savedAt: Date.now(),
                data
            }));
        } catch {
            /* Die Atmosphäre funktioniert auch ohne Cache. */
        }
    }

    async function initialiseAtmosphere({ forceRefresh = false } = {}) {
        /* Beim späteren Aktualisieren bleibt die bestehende Szene sichtbar. */
        if (!forceRefresh) {
            body.dataset.weather = "neutral";
            body.dataset.dayPhase = neutralDayPhase();
            body.dataset.wind = "calm";
            body.dataset.atmosphere = "fallback";
        }

        const cached = forceRefresh ? null : readWeatherCache();

        if (cached) {
            applyAtmosphere(cached);
            return;
        }

        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 9000);
        const weatherUrl =
            "https://api.open-meteo.com/v1/forecast" +
            "?latitude=47.3769" +
            "&longitude=8.5417" +
            "&current=weather_code,cloud_cover,precipitation,rain,snowfall,wind_speed_10m,is_day" +
            "&daily=sunrise,sunset" +
            "&timezone=Europe%2FZurich" +
            "&forecast_days=1";

        try {
            const response = await fetch(weatherUrl, {
                signal: controller.signal,
                headers: { Accept: "application/json" }
            });

            if (!response.ok) {
                throw new Error(`Atmosphäre: HTTP ${response.status}`);
            }

            const data = await response.json();
            writeWeatherCache(data);
            applyAtmosphere(data);
        } catch (error) {
            console.info("ZENITH verwendet die neutrale Atmosphäre.", error);
        } finally {
            window.clearTimeout(timeout);
        }
    }

    createWeatherLayer();
    initialiseAtmosphere();

    /* Offene Seiten gleichen ihre Atmosphäre alle 15 Minuten neu mit Zürich ab. */
    window.setInterval(() => {
        initialiseAtmosphere({ forceRefresh: true });
    }, 15 * 60 * 1000);

    /* Nicht sichtbare Animationen explizit pausieren. */
    document.addEventListener("visibilitychange", () => {
        body.classList.toggle("is-page-hidden", document.hidden);
    });

})();
