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

  setInterval(changeGreeting, 4000);
  changeGreeting();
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

const navigation = document.querySelector(".site-navigation");
const pageHero = document.querySelector("main > :is(.hero, .hero-bottom)");

if (navigation && pageHero) {
  function updateNavigation() {
    const heroVisible = String(pageHero.getBoundingClientRect().bottom > 0);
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

function startCardSlider(container) {
  const slides = [...container.children];
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const interval = 20000;
  let index = 0;
  let timer;
  let animations = [];

  function advance() {
    // Keep each slider on its original cadence, even when a tick is skipped.
    timer = setTimeout(advance, interval);
    if (document.hidden || container.matches(":focus-within")) return;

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
    clearTimeout(timer);
    animations.forEach(animation => animation.cancel());
    slides.forEach(slide => {
      slide.inert = false;
      slide.style.removeProperty("visibility");
    });
    index = 0;
    if (motion.matches) {
      timer = setTimeout(advance, interval + Number(container.dataset.offset || 0));
    }
  }

  motion.addEventListener("change", reset);
  reset();
}

document.querySelectorAll(".card-slider").forEach(startCardSlider);

document.querySelectorAll(".video-background > video").forEach(video => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  function update() {
    if (!visible || document.hidden || reduced.matches) {
      video.pause();
    } else {
      video.muted = true;
      video.play().catch(() => {}); // Keep the poster if autoplay is blocked.
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(video);
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
});

document.querySelectorAll(".scroll-sequence").forEach(section => {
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
      const start = window.scrollY + section.getBoundingClientRect().top;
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
  const travel = () => section.offsetHeight - frame.offsetHeight;

  function sharpen() {
    scale.style.removeProperty("filter");
    track.style.removeProperty("filter");
  }

  function render(time) {
    pending = false;
    if (!pinned) return;
    const ratio = -section.getBoundingClientRect().top / travel();
    const raw = Math.max(0, Math.min(1, ratio)) * (buttons.length - 1);
    const step = Math.floor(raw);
    // Short pauses at each value leave time to read before the next slide.
    const t = Math.max(0, Math.min(1, (raw - step - .5) / .68 + .5));
    const position = step + t * t * (3 - 2 * t);
    if (position === lastPosition) return;
    track.style.transform = "translateX(" + (-100 * position) + "%)";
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
