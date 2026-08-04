(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  var isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;

  /* -------------------------------------------------------------------------- */
  /* 1. Mobile Nav Menu Toggle                                                  */
  /* -------------------------------------------------------------------------- */
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      navToggle.classList.toggle("active", isOpen);
      navToggle.setAttribute("aria-expanded", isOpen);
    });

    var navItems = navLinks.querySelectorAll("a");
    navItems.forEach(function (item) {
      item.addEventListener("click", function () {
        navLinks.classList.remove("open");
        navToggle.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 2. Top Scroll Progress Indicator & Back to Top Controller                  */
  /* -------------------------------------------------------------------------- */
  var progressBar = document.getElementById("scrollProgress");
  var backToTopBtn = document.getElementById("backToTopBtn");
  var circleProgress = document.querySelector(".circle-progress");

  function updateScrollMetrics() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = scrollPercent + "%";
    }

    if (backToTopBtn) {
      if (scrollTop > 380) {
        backToTopBtn.classList.add("visible");
      } else {
        backToTopBtn.classList.remove("visible");
      }
    }

    if (circleProgress) {
      var circumference = 307.919;
      var offset = circumference - (scrollPercent / 100) * circumference;
      circleProgress.style.strokeDashoffset = offset;
    }
  }

  window.addEventListener("scroll", updateScrollMetrics, { passive: true });
  updateScrollMetrics();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 3. Active Navigation Link Highlighting on Scroll                           */
  /* -------------------------------------------------------------------------- */
  var sections = document.querySelectorAll("section[id]");
  var navAnchors = document.querySelectorAll(".nav-links a");

  if ("IntersectionObserver" in window && sections.length > 0) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var currentId = entry.target.getAttribute("id");
            navAnchors.forEach(function (a) {
              if (a.getAttribute("href") === "#" + currentId) {
                a.classList.add("active");
              } else {
                a.classList.remove("active");
              }
            });
          }
        });
      },
      { threshold: 0.35 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 4. Skill Progress Bar Auto-Fill & Number Count-Up Animation               */
  /* -------------------------------------------------------------------------- */
  var skillsSection = document.querySelector(".skills-section");
  if (skillsSection && "IntersectionObserver" in window) {
    var skillsAnimated = false;
    var skillsObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !skillsAnimated) {
            skillsAnimated = true;
            animateSkills();
            skillsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    skillsObserver.observe(skillsSection);

    function animateSkills() {
      var progressSpans = skillsSection.querySelectorAll(".progress span");
      progressSpans.forEach(function (span) {
        var targetWidth = span.getAttribute("data-progress");
        if (targetWidth) {
          span.style.width = targetWidth;
        }
      });

      var counters = skillsSection.querySelectorAll(".counter-num");
      counters.forEach(function (counter) {
        var target = parseInt(counter.getAttribute("data-target"), 10) || 0;
        var current = 0;
        var step = Math.max(1, Math.ceil(target / 40));
        var timer = setInterval(function () {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          counter.textContent = current + "%";
        }, 30);
      });
    }
  }

  /* -------------------------------------------------------------------------- */
  /* 5. Button Click Ripple Effect                                              */
  /* -------------------------------------------------------------------------- */
  if (!prefersReducedMotion) {
    var rippleTargets = document.querySelectorAll(".btn, .social-btn, .whatsapp-inner");
    rippleTargets.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        var rect = btn.getBoundingClientRect();
        var ripple = document.createElement("span");
        ripple.className = "btn-ripple";

        var size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + "px";
        ripple.style.left = e.clientX - rect.left - size / 2 + "px";
        ripple.style.top = e.clientY - rect.top - size / 2 + "px";

        btn.appendChild(ripple);
        setTimeout(function () {
          ripple.remove();
        }, 600);
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 6. WhatsApp Copy-to-Clipboard                                              */
  /* -------------------------------------------------------------------------- */
  var whatsappBtn = document.getElementById("whatsappCopyBtn");
  var copyToast = document.getElementById("copyToast");
  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", function () {
      var phoneNum = "+919677463432";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(phoneNum).then(showToast).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        var tempInput = document.createElement("input");
        tempInput.value = phoneNum;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showToast();
      }

      function showToast() {
        if (copyToast) {
          copyToast.classList.add("show");
          setTimeout(function () {
            copyToast.classList.remove("show");
          }, 2000);
        }
      }
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 7. Cursor Glow & Smooth Physics Following                                  */
  /* -------------------------------------------------------------------------- */
  if (!prefersReducedMotion && !isTouchDevice) {
    var cursor = document.querySelector(".cursor-glow");
    if (cursor) {
      var cursorX = 0;
      var cursorY = 0;
      var glowX = 0;
      var glowY = 0;
      var rafId = null;

      document.body.classList.add("cursor-active");

      document.addEventListener("mousemove", function (e) {
        cursorX = e.clientX;
        cursorY = e.clientY;
        if (!rafId) {
          rafId = requestAnimationFrame(updateCursor);
        }
      });

      function updateCursor() {
        glowX += (cursorX - glowX) * 0.12;
        glowY += (cursorY - glowY) * 0.12;
        cursor.style.transform =
          "translate(" + glowX + "px, " + glowY + "px) translate(-50%, -50%)";
        if (
          Math.abs(cursorX - glowX) > 0.5 ||
          Math.abs(cursorY - glowY) > 0.5
        ) {
          rafId = requestAnimationFrame(updateCursor);
        } else {
          rafId = null;
        }
      }
    }
  }

  /* -------------------------------------------------------------------------- */
  /* 8. 3D Card Tilt Effect                                                     */
  /* -------------------------------------------------------------------------- */
  if (!prefersReducedMotion && !isTouchDevice) {
    var tiltCards = document.querySelectorAll("[data-tilt]");
    tiltCards.forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var centerX = rect.width / 2;
        var centerY = rect.height / 2;

        var rotateX = ((y - centerY) / centerY) * -6;
        var rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform =
          "perspective(1000px) rotateX(" +
          rotateX +
          "deg) rotateY(" +
          rotateY +
          "deg) scale3d(1.02, 1.02, 1.02)";
      });

      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 9. Magnetic Buttons                                                        */
  /* -------------------------------------------------------------------------- */
  if (!prefersReducedMotion && !isTouchDevice) {
    var magneticEls = document.querySelectorAll(
      ".btn, .social-btn, .gallery-controls .arrow"
    );
    magneticEls.forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var rect = el.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        el.style.transform =
          "translate(" + x * 0.18 + "px, " + y * 0.18 + "px)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 10. Scroll Reveal Engine                                                   */
  /* -------------------------------------------------------------------------- */
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    var revealTargets = document.querySelectorAll(
      ".about-visual, .about-content, .section-heading, .skill-card, .project-gallery, .contact-content, .mini-card, .thirukkural-card-container"
    );

    revealTargets.forEach(function (el, i) {
      if (el.classList.contains("about-visual")) {
        el.classList.add("reveal-left");
      } else if (el.classList.contains("about-content")) {
        el.classList.add("reveal-right");
      } else if (el.classList.contains("skill-card")) {
        el.classList.add("reveal-scale");
        el.style.transitionDelay = i * 0.06 + "s";
      } else if (el.classList.contains("mini-card")) {
        el.classList.add("reveal-scale");
        el.style.transitionDelay = i * 0.08 + "s";
      } else {
        el.classList.add("reveal");
      }
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
  }
})();

