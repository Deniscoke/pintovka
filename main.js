// GSAP scroll path & text reveal
if (window.gsap && window.ScrollTrigger && window.DrawSVGPlugin) {
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

  gsap.from("#mask-stroke", {
    drawSVG: "0%",
    scrollTrigger: {
      trigger: "#page",
      start: "-7% top",
      end: "bottom+=20% bottom",
      scrub: 1
    }
  });

  gsap.from("#stroke", {
    "--dashOffset": 1000,
    scrollTrigger: {
      trigger: "#page",
      start: "-5% top",
      end: "bottom+=20% bottom",
      scrub: 1
    }
  });

  var text = gsap.utils.toArray(".revealer-inner");
  text.forEach(function (el) {
    gsap.from(el, {
      yPercent: 120,
      duration: 1,
      delay: el.closest(".page-title-secondary") ? 0.25 : 0,
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
        end: "bottom top",
        toggleActions: "restart pause resume reset"
      }
    });
  });

  var images = gsap.utils.toArray(".revealer-img");
  images.forEach(function (el) {
    gsap.from(el, {
      opacity: 0,
      yPercent: 10,
      scale: 1.08,
      duration: 2,
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        toggleActions: "restart pause resume pause"
      }
    });
  });
}

// Simple contact form validation
(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;

  var messageEl = document.getElementById("form-message");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var nameInput = form.querySelector("#name");
    var emailInput = form.querySelector("#email");
    var messageInput = form.querySelector("#message");

    var fields = [
      { input: nameInput, name: "name" },
      { input: emailInput, name: "email" },
      { input: messageInput, name: "message" }
    ];

    var isValid = true;

    fields.forEach(function (field) {
      var errorEl = form.querySelector('[data-error-for="' + field.name + '"]');
      if (errorEl) {
        errorEl.textContent = "";
      }
      field.input.classList.remove("field--invalid");
    });

    function setError(name, text) {
      var field = fields.find(function (f) {
        return f.name === name;
      });
      if (!field) return;
      var errorEl = form.querySelector('[data-error-for="' + name + '"]');
      if (errorEl) errorEl.textContent = text;
      field.input.classList.add("field--invalid");
      isValid = false;
    }

    if (!nameInput.value.trim()) {
      setError("name", "Prosíme, vyplňte své jméno.");
    }

    var emailValue = emailInput.value.trim();
    if (!emailValue) {
      setError("email", "Prosíme, vyplňte e‑mail.");
    } else {
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(emailValue)) {
        setError("email", "Zadejte platnou e‑mailovou adresu.");
      }
    }

    if (!messageInput.value.trim()) {
      setError("message", "Napište, s čím vám můžeme pomoci.");
    }

    if (!messageEl) return;

    messageEl.classList.remove("form-message--success", "form-message--error");

    if (isValid) {
      messageEl.textContent = "Děkujeme za zprávu. Ozveme se vám co nejdříve.";
      messageEl.classList.add("form-message--success");
      form.reset();
    } else {
      messageEl.textContent = "Zkontrolujte prosím zvýrazněná pole.";
      messageEl.classList.add("form-message--error");
    }
  });
})();

// Lazy‑load Google map on click
(function () {
  var button = document.getElementById("load-map-button");
  var wrapper = document.getElementById("map-wrapper");
  var placeholder = document.getElementById("map-placeholder");

  if (!button || !wrapper) return;

  button.addEventListener("click", function () {
    if (wrapper.getAttribute("data-loaded") === "true") return;

    var src = wrapper.getAttribute("data-src");
    if (!src) return;

    var iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute("aria-label", "Mapa umístění restaurace");

    wrapper.appendChild(iframe);
    wrapper.setAttribute("data-loaded", "true");

    if (placeholder && placeholder.parentNode) {
      placeholder.parentNode.removeChild(placeholder);
    }
  });
})();

// Mobile nav toggle + active section link
(function () {
  var header = document.getElementById("site-header");
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");

  if (!header || !toggle || !nav) return;

  function closeNav() {
    header.setAttribute("data-nav-open", "false");
    toggle.setAttribute("aria-expanded", "false");
  }

  function openNav() {
    header.setAttribute("data-nav-open", "true");
    toggle.setAttribute("aria-expanded", "true");
  }

  toggle.addEventListener("click", function () {
    var isOpen = header.getAttribute("data-nav-open") === "true";
    if (isOpen) {
      closeNav();
    } else {
      openNav();
    }
  });

  nav.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || target.tagName !== "A") return;
    closeNav();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  // Active link highlighting
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-link[href^='#']"));
  var linkById = {};
  links.forEach(function (a) {
    var id = a.getAttribute("href").slice(1);
    if (!id) return;
    linkById[id] = a;
  });

  var sectionIds = Object.keys(linkById);
  var sections = sectionIds
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  if (!("IntersectionObserver" in window) || sections.length === 0) return;

  function setCurrent(id) {
    links.forEach(function (a) {
      a.removeAttribute("aria-current");
    });
    if (id && linkById[id]) {
      linkById[id].setAttribute("aria-current", "page");
    }
  }

  var lastId = null;
  var observer = new IntersectionObserver(
    function (entries) {
      var visible = entries
        .filter(function (e) {
          return e.isIntersecting;
        })
        .sort(function (a, b) {
          return b.intersectionRatio - a.intersectionRatio;
        });

      if (visible.length === 0) return;
      var id = visible[0].target.id;
      if (!id || id === lastId) return;
      lastId = id;
      setCurrent(id);
    },
    {
      root: null,
      threshold: [0.25, 0.4, 0.6],
      rootMargin: "-25% 0px -55% 0px"
    }
  );

  sections.forEach(function (s) {
    observer.observe(s);
  });
})();

