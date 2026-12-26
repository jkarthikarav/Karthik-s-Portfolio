const greetingElement = document.getElementById("greeting");

if (greetingElement && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const greetings = [
    "Hello, I'm Karthik",
    "Ciao, sono Karthi",
    "Hola, soy Kartik",
    "Привет я Картйк",
    "Bonjour, Appelez-moi Kartik",
  ];

  const characters = 'FGHIJcde=Afgckzlm"nop,qrsab' + "пнтЭряждииоевфбіиїтпд";
  let currentGreetingIndex = 0;

  function scrambleText(targetElement, newText) {
    const currentText = targetElement.textContent;
    const scramble = setInterval(() => {
      let scrambledText = "";

      for (let i = 0; i < newText.length; i++) {
        if (newText[i] === " ") {
          scrambledText += " ";
        } else if (currentText[i] && currentText[i] !== " " && Math.random() <= 0.5) {
          scrambledText += currentText[i];
        } else {
          scrambledText += characters.charAt(Math.floor(Math.random() * characters.length));
        }
      }

      targetElement.textContent = scrambledText;
    }, 50);

    setTimeout(() => {
      clearInterval(scramble);
      targetElement.textContent = newText;
    }, 1000);
  }

  function changeGreeting() {
    // Choose uniformly from the other greetings without repeating the current one.
    const offset = 1 + Math.floor(Math.random() * (greetings.length - 1));
    currentGreetingIndex = (currentGreetingIndex + offset) % greetings.length;
    scrambleText(greetingElement, greetings[currentGreetingIndex]);
  }

  let greetingTimer;
  function startGreetings() {
    clearInterval(greetingTimer);
    greetingTimer = setInterval(changeGreeting, 4000);
  }
  document.addEventListener("entrancecomplete", startGreetings);
  if (!document.documentElement.classList.contains("entrance-pending")) startGreetings();
}

const backToTop = document.querySelector(".page-back-top");

if (backToTop) {
  const intro = document.querySelector(".about-intro");
  const footer = document.querySelector(".site-footer");

  function updateBackToTop() {
    const introReached = intro.getBoundingClientRect().top <= 0;
    const footerVisible = footer.getBoundingClientRect().top < window.innerHeight;
    backToTop.hidden = !introReached || footerVisible;
  }

  window.addEventListener("scroll", updateBackToTop, { passive: true });
  window.addEventListener("resize", updateBackToTop);
  window.addEventListener("pageshow", updateBackToTop);
  updateBackToTop();
}

function dimLayer(layer, progress) {
  const opacity = (.42 * Math.max(0, Math.min(1, progress))).toFixed(3);
  if (layer.style.getPropertyValue("--dim") !== opacity) {
    layer.style.setProperty("--dim", opacity);
  }
}

const navigation = document.querySelector(".site-navigation");
const pageHero = document.querySelector("main > :is(.hero, .hero-bottom, .pin-range)");

if (navigation && pageHero) {
  const cover = pageHero.nextElementSibling;
  const layer = pageHero.querySelector("[data-entrance]");
  function updateNavigation() {
    const edge = layer ? cover.getBoundingClientRect().top : pageHero.getBoundingClientRect().bottom;
    const heroVisible = String(edge > 0);
    if (layer) {
      const height = layer.offsetHeight;
      const top = Math.min(0, window.innerHeight - height);
      layer.style.setProperty("--pin-top", top + "px");
      dimLayer(layer, 1 - edge / (height + top));
    }
    if (navigation.dataset.heroVisible !== heroVisible) {
      navigation.dataset.heroVisible = heroVisible;
    }
  }

  window.addEventListener("scroll", updateNavigation, { passive: true });
  window.addEventListener("resize", updateNavigation);
  window.addEventListener("pageshow", updateNavigation);
  new ResizeObserver(updateNavigation).observe(pageHero);
  updateNavigation();
}

function createCardSlider(container) {
  const slides = [...container.children];
  let index = 0;
  let animations = [];

  function advance() {
    if (container.matches(":focus-within")) return;

    const previous = slides[index];
    index = (index + 1) % slides.length;
    const next = slides[index];
    const timing = { duration: 1200, easing: "cubic-bezier(.333333, 0, .666667, 1)" };
    previous.inert = true;
    next.inert = false;
    previous.style.visibility = "hidden";
    next.style.visibility = "visible";
    // CSS keeps the direction of travel and the mask aligned at each breakpoint.
    const center = { transform: "translate(0, 0)", visibility: "visible" };
    animations = [
      previous.animate([
        center,
        { transform: "var(--slide-exit)", visibility: "visible" }
      ], timing),
      next.animate([
        { transform: "var(--slide-enter)", visibility: "visible" },
        center
      ], timing)
    ];
  }

  function reset() {
    animations.forEach(animation => animation.cancel());
    slides.forEach(slide => {
      slide.inert = false;
      slide.style.removeProperty("visibility");
    });
    index = 0;
    animations = [];
  }

  return { advance, reset };
}

function startCardSliders(containers) {
  const sliders = [...containers].map(createCardSlider);
  if (!sliders.length) return;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const interval = 20000;
  const gap = interval / sliders.length;
  let timer;
  let next = 0;

  // One timer advances only one column, even after a throttled tab resumes.
  function schedule(delay) {
    clearTimeout(timer);
    if (!motion.matches || document.hidden ||
        document.documentElement.matches(".entrance-pending, .entering")) return;
    timer = setTimeout(() => {
      sliders[next].advance();
      next = (next + 1) % sliders.length;
      schedule(gap);
    }, delay);
  }

  function restart() {
    sliders.forEach(slider => slider.reset());
    next = 0;
    schedule(interval);
  }

  motion.addEventListener("change", restart);
  document.addEventListener("entrancecomplete", restart);
  document.addEventListener("visibilitychange", () => schedule(gap));
  restart();
}

startCardSliders(document.querySelectorAll(".card-slider"));

function setupEntrance(hero) {
  const root = document.documentElement;
  const video = hero.querySelector("video");
  const wordmark = hero.querySelector(".hero-logo");
  const elements = [...hero.querySelectorAll(".hero-cards > *"), wordmark];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = matchMedia("(min-width: 968px)");
  const ease = x => {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  };
  let mark, frame, timeout;
  let running = false;

  function finish() {
    if (!running) return;
    running = false;
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    mark?.remove();
    mark = null;
    video.style.removeProperty("opacity");
    for (const el of elements) {
      el.style.removeProperty("opacity");
      el.style.removeProperty("transform");
    }
    document.body.inert = false;
    root.classList.remove("entering", "entrance-pending");
    document.dispatchEvent(new Event("entrancecomplete"));
  }

  function start() {
    if (running || reduced.matches || (location.hash && location.hash !== "#main")) {
      root.classList.remove("entrance-pending");
      return;
    }
    running = true;
    timeout = setTimeout(finish, 7000);
    root.classList.add("entering");
    window.scrollTo({ top: 0, behavior: "instant" });
    document.body.inert = true;
    const full = desktop.matches && !(wordmark.complete && !wordmark.naturalWidth);
    const delay = full ? 3080 : 0;
    let star, letters, scale;
    if (full) {
      // Both crops come from the 1553 × 197 hero artwork. The star occupies its first 168px.
      mark = document.createElement("div");
      mark.className = "entrance-mark";
      mark.setAttribute("aria-hidden", "true");
      star = wordmark.cloneNode();
      letters = wordmark.cloneNode();
      star.className = letters.className = "";
      mark.append(star, letters);
      document.body.append(mark);
      scale = Math.min(innerHeight * .17, innerWidth * .14) / (mark.offsetWidth * 176 / 1553);
    }
    video.pause();
    if (video.readyState) video.currentTime = 0;
    let startedVideo = false;
    const startTime = performance.now();
    function draw(now) {
      const time = now - startTime;
      const elapsed = time - delay;
      if (mark && elapsed < 0) {
        const show = ease(time / 650);
        const move = ease((time - 950) / 860);
        const reveal = ease((time - 1570) / 690);
        const fade = ease((time - 2540) / 540);
        mark.style.opacity = show * (1 - fade);
        mark.style.filter = "blur(" + ((1 - show) * 9 + fade * 8) + "px)";
        star.style.transform = "translateX(" + (1 - move) * 44.59 + "%) scale(" + (scale + (1 - scale) * move) + ")";
        letters.style.clipPath = "inset(0 " + (1 - reveal) * 87 + "% 0 " + (12 + 48 * (1 - move)) + "%)";
        letters.style.opacity = ease((time - 1570) / 280);
      } else if (!startedVideo) {
        mark?.remove();
        mark = null;
        startedVideo = true;
        video.muted = true;
        video.play().catch(() => {}); // The poster covers blocked playback.
      }
      video.style.opacity = ease(elapsed / 940);
      elements.forEach((el, i) => {
        const progress = ease((elapsed - 940 - i * 110) / 570);
        el.style.opacity = progress;
        el.style.transform = "translateY(" + (1 - progress) * 14 + "px)";
      });
      if (elapsed >= 1840) finish();
      else frame = requestAnimationFrame(draw);
    }
    draw(startTime);
    root.classList.remove("entrance-pending");
  }

  window.addEventListener("pagehide", finish);
  window.addEventListener("pageshow", event => {
    if (event.persisted) start();
    if (running) window.scrollTo({ top: 0, behavior: "instant" });
  });
  window.addEventListener("hashchange", finish);
  reduced.addEventListener("change", finish);
  desktop.addEventListener("change", finish);
  if (root.classList.contains("entrance-pending")) start();
}

document.querySelectorAll("[data-entrance]").forEach(setupEntrance);

document.querySelectorAll(".video-background > video").forEach(video => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  function update() {
    if (!visible || document.hidden || reduced.matches) {
      video.pause();
    } else if (!document.documentElement.classList.contains("entering")) {
      video.muted = true;
      video.play().catch(() => {}); // Keep the poster if autoplay is blocked.
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(video);
  document.addEventListener("entrancecomplete", update);
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
});

// Reserve 12svh at each end without changing the speed between items.
function settledProgress(distance, span, travelUnits) {
  const hold = span * 12 / (travelUnits + 24);
  return Math.max(0, Math.min(1, (distance - hold) / (span - 2 * hold)));
}

document.querySelectorAll(".scroll-sequence").forEach(section => {
  const band = section.closest(".approach-band") || section;
  const frame = section.querySelector(".scroll-frame");
  const copy = frame.querySelector(".sequence-copy");
  const track = copy.querySelector("ul");
  const steps = copy.querySelector(".sequence-steps");
  const scale = frame.querySelector(".dial-scale");
  const motion = matchMedia("screen and (min-height: 30rem) and (prefers-reduced-motion: no-preference)");
  const buttons = [...track.children].map((item, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", item.querySelector("h3").textContent);
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 49 94"><path d="M14 91L3 47L33 3L46 12L21 91Z"/></svg>';
    button.addEventListener("click", () => {
      const start = window.scrollY + band.getBoundingClientRect().top;
      window.scrollTo({ top: start + travel() * i / (buttons.length - 1), behavior: "smooth" });
    });
    steps.append(button);
    return button;
  });

  // Each group spans ten degrees. Only the numbered scale rotates.
  for (let angle = 0; angle < 360; angle += 10) {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("transform", "rotate(" + angle + " 500 737)");
    if (angle % 90 === 0) group.setAttribute("class", "quarter");
    for (let tick = 0; tick < 10; tick++) {
      const line = document.createElementNS(group.namespaceURI, "path");
      line.setAttribute("d", "M500 38v" + (tick === 0 ? 27 : tick === 5 ? 17 : 8));
      line.setAttribute("transform", "rotate(" + tick + " 500 737)");
      line.setAttribute("opacity", tick === 0 ? 1 : tick === 5 ? .65 : .38);
      line.setAttribute("stroke-width", tick === 0 ? 1.8 : 1);
      group.append(line);
    }
    const label = document.createElementNS(group.namespaceURI, "text");
    label.setAttribute("x", "500");
    label.setAttribute("y", "102");
    label.textContent = String(angle).padStart(3, "0");
    group.append(label);
    scale.append(group);
  }

  let pinned = false;
  let pending = false;
  let lastPosition = -1;
  let lastTime = 0;
  let clearBlur;
  const travel = () => band.offsetHeight - frame.offsetHeight;

  function sharpen() {
    scale.style.removeProperty("filter");
    track.style.removeProperty("filter");
  }

  function render(time) {
    pending = false;
    if (!pinned) return;
    // The band starts where the white section clears the viewport.
    const distance = -band.getBoundingClientRect().top;
    const span = travel();
    dimLayer(frame, (distance - span) / frame.offsetHeight);
    const raw = settledProgress(distance, span, 300) * (buttons.length - 1);
    const step = Math.floor(raw);
    // Short pauses at each value leave time to read before the next slide.
    const t = Math.max(0, Math.min(1, (raw - step - .5) / .68 + .5));
    const position = step + t * t * (3 - 2 * t);
    if (position === lastPosition) return;
    const axis = innerWidth >= 1024 && !matchMedia("(pointer: coarse)").matches ? "X" : "Y";
    track.style.transform = "translate" + axis + "(" + (-100 * position) + "%)";
    scale.setAttribute("transform", "rotate(" + (-90 * position) + " 500 737)");
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === Math.round(position))));
    clearTimeout(clearBlur);
    if (lastPosition >= 0 && t > 0 && t < 1) {
      const speed = Math.abs(position - lastPosition) / Math.max(16, time - lastTime);
      scale.style.filter = "blur(" + Math.min(4, speed * 900) + "px)";
      track.style.filter = "blur(" + Math.min(1.5, speed * 360) + "px)";
      clearBlur = setTimeout(sharpen, 80);
    } else {
      sharpen();
    }
    lastTime = time;
    lastPosition = position;
  }

  function schedule() {
    if (!pinned || pending) return;
    pending = true;
    requestAnimationFrame(render);
  }

  function configure() {
    pinned = motion.matches;
    section.classList.toggle("is-pinned", pinned);
    // Preserve the full text at high zoom and on short screens.
    if (pinned && (copy.offsetHeight > frame.clientHeight * .72 || track.scrollWidth > track.clientWidth * buttons.length + 2)) {
      pinned = false;
      section.classList.remove("is-pinned");
    }
    lastPosition = -1;
    sharpen();
    if (pinned) schedule();
    else track.style.removeProperty("transform");
  }

  motion.addEventListener("change", configure);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", configure);
  window.addEventListener("pageshow", schedule);
  document.fonts.ready.then(configure);
  configure();
});

// The normal-flow range is also the #work destination for links and history.
document.querySelectorAll(".project-range").forEach(range => {
  const panel = range.parentElement;
  const intro = panel.querySelector(".about-intro");
  const stage = range.querySelector(".select-work");
  const rows = [...stage.querySelectorAll(".work-row")];
  const links = rows.map(row => row.querySelector("a"));
  const motion = matchMedia("screen and (prefers-reduced-motion: no-preference)");
  const clamp = x => Math.min(1, Math.max(0, x));
  let step, gap, queued = false;

  function renderProjects() {
    queued = false;
    if (!range.classList.contains("is-active")) return;
    const top = range.getBoundingClientRect().top;
    const height = stage.offsetHeight;
    const entering = Math.max(0, Math.min(height, top));
    if (panel.classList.contains("is-sideways")) {
      const x = entering / height * 100;
      intro.style.setProperty("--exit", (x - 100) + "%");
      stage.style.setProperty("--enter", x + "%");
      stage.style.setProperty("--lift", -entering + "px");
    }
    const raw = settledProgress(-top, step * (rows.length - 1), 220) * (rows.length - 1);
    const i = Math.floor(raw);
    const t = clamp((raw - i - .16) / .68);
    const position = i + t * t * (3 - 2 * t);
    const sizes = links.map(link => link.offsetHeight);
    links.forEach((link, index) => {
      const offset = (index - position) * gap;
      const centre = .60 * height + offset;
      const half = sizes[index] / 2;
      link.style.setProperty("--offset", offset + "px");
      link.classList.toggle("is-outside", centre - half < .25 * height || centre + half > .99 * height);
      rows[index].classList.toggle("is-current", index === Math.round(position));
    });
  }

  function configureProjects() {
    range.classList.toggle("is-active", motion.matches && innerHeight >= 520);
    panel.classList.toggle("is-sideways", range.classList.contains("is-active") && innerWidth >= 1024 && !matchMedia("(pointer: coarse)").matches);
    if (intro.offsetHeight > innerHeight + 1) panel.classList.remove("is-sideways");
    if (!range.classList.contains("is-active")) return;
    intro.style.setProperty("--intro-height", intro.offsetHeight + "px");
    const height = stage.offsetHeight;
    const tallest = Math.max(...links.map(link => link.offsetHeight));
    if (tallest > height * .48) {
      range.classList.remove("is-active");
      panel.classList.remove("is-sideways");
      return;
    }
    gap = Math.max(tallest + 18, height * .23);
    step = (range.offsetHeight - 2 * height) / (rows.length - 1);
    renderProjects();
  }

  links.forEach((link, index) => link.addEventListener("focus", () => {
    if (range.classList.contains("is-active") && link.matches(":focus-visible")) {
      scrollTo({top: scrollY + range.getBoundingClientRect().top + step * index, behavior: "instant"});
    }
  }));
  intro.addEventListener("focusin", () => {
    if (panel.classList.contains("is-sideways")) panel.scrollIntoView({behavior:"instant"});
  });
  window.addEventListener("scroll", () => {
    if (!queued) requestAnimationFrame(renderProjects);
    queued = true;
  }, {passive: true});
  window.addEventListener("resize", configureProjects);
  window.addEventListener("pageshow", configureProjects);
  motion.addEventListener("change", configureProjects);
  document.fonts.ready.then(configureProjects);
  configureProjects();
});
