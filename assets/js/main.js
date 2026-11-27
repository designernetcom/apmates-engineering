//  ================= PRODUCT CATEGORY SLIDER =================

document.addEventListener("DOMContentLoaded", function () {
  document
    .querySelectorAll(".ap-new-products .apnp-category")
    .forEach(function (category) {
      const slider = category.querySelector(".apnp-slider");
      const viewport = category.querySelector(".apnp-slider-window");
      const track = category.querySelector(".apnp-slider-track");
      const prev = category.querySelector(".apnp-prev");
      const next = category.querySelector(".apnp-next");
      const count = category.querySelector(".apnp-slider-count strong");
      const progress = category.querySelector(".apnp-progress span");

      if (!slider || !viewport || !track) return;

      const products = Array.from(track.querySelectorAll(".apnp-product"));

      if (!products.length) return;

      let index = 0;
      let startX = 0;
      let autoSlideInterval = null;
      let isHovered = false;
      let isTouching = false;

      const autoSlideDelay = 3000;

      function getVisibleCount() {
        return 2;
      }

      function getMaxIndex() {
        return Math.max(0, products.length - getVisibleCount());
      }

      function updateSlider() {
        const maxIndex = getMaxIndex();

        index = Math.max(0, Math.min(index, maxIndex));

        const currentProduct = products[index];

        if (currentProduct) {
          track.style.transform =
            "translateX(-" + currentProduct.offsetLeft + "px)";
        }

        if (count) {
          count.textContent = String(index + 1).padStart(2, "0");
        }

        const percentage = ((index + 1) / (maxIndex + 1)) * 100;

        if (progress) {
          progress.style.width = percentage + "%";
        }

        if (prev) {
          prev.disabled = index === 0;
          prev.style.opacity = prev.disabled ? ".45" : "1";
        }

        if (next) {
          next.disabled = index === maxIndex;
          next.style.opacity = next.disabled ? ".45" : "1";
        }
      }

      // Automatic Slide
      function startAutoSlide() {
        stopAutoSlide();

        if (getMaxIndex() === 0 || isHovered || isTouching) return;

        autoSlideInterval = setInterval(function () {
          if (index >= getMaxIndex()) {
            index = 0;
          } else {
            index++;
          }

          updateSlider();
        }, autoSlideDelay);
      }

      // Stop Automatic Slide
      function stopAutoSlide() {
        clearInterval(autoSlideInterval);
        autoSlideInterval = null;
      }

      // Previous Button
      if (prev) {
        prev.addEventListener("click", function () {
          index--;
          updateSlider();
          startAutoSlide();
        });
      }

      // Next Button
      if (next) {
        next.addEventListener("click", function () {
          index++;
          updateSlider();
          startAutoSlide();
        });
      }

      // Pause on Mouse Hover
      slider.addEventListener("mouseenter", function () {
        isHovered = true;
        stopAutoSlide();
      });

      // Resume when Mouse Leaves
      slider.addEventListener("mouseleave", function () {
        isHovered = false;
        startAutoSlide();
      });

      // Mobile Touch Start
      viewport.addEventListener(
        "touchstart",
        function (event) {
          startX = event.touches[0].clientX;
          isTouching = true;
          stopAutoSlide();
        },
        { passive: true },
      );

      // Mobile Touch End
      viewport.addEventListener(
        "touchend",
        function (event) {
          const difference = startX - event.changedTouches[0].clientX;

          if (Math.abs(difference) > 45) {
            index += difference > 0 ? 1 : -1;
            updateSlider();
          }

          isTouching = false;
          startAutoSlide();
        },
        { passive: true },
      );

      viewport.addEventListener("touchcancel", function () {
        isTouching = false;
        startAutoSlide();
      });

      // Responsive Slider
      window.addEventListener("resize", function () {
        updateSlider();
        startAutoSlide();
      });

      // Initialize Slider
      updateSlider();
      startAutoSlide();
    });
});

//  ================= COUNTER ANIMATION =================

document.addEventListener("DOMContentLoaded", function () {
  const counterSection = document.querySelector(".company-impact");
  const counters = document.querySelectorAll(".js-counter");

  if (!counterSection || !counters.length) return;

  let hasAnimated = false;

  function animateCounters() {
    if (hasAnimated) return;
    hasAnimated = true;

    counters.forEach(function (counter) {
      const target = Number(counter.getAttribute("data-target"));

      if (!Number.isFinite(target)) return;

      const duration = 1800;
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out animation
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.floor(target * easedProgress);

        counter.textContent = currentValue.toLocaleString("en-US");

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toLocaleString("en-US");
        }
      }

      requestAnimationFrame(updateCounter);
    });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounters();
            observer.disconnect();
          }
        });
      },
      {
        threshold: 0.2,
      },
    );

    observer.observe(counterSection);
  } else {
    animateCounters();
  }
});

//  ================= WHAT WE DO =================
// document.addEventListener("DOMContentLoaded", function () {
//   const section = document.querySelector("#what-we-do");

//   if (!section) return;

//   const elements = section.querySelectorAll(".reveal-on-scroll");

//   if (!("IntersectionObserver" in window)) {
//     elements.forEach(function (element) {
//       element.classList.add("is-visible");
//     });
//     return;
//   }

//   const observer = new IntersectionObserver(
//     function (entries) {
//       entries.forEach(function (entry) {
//         if (entry.isIntersecting) {
//           entry.target.classList.add("is-visible");
//           observer.unobserve(entry.target);
//         }
//       });
//     },
//     {
//       threshold: 0.12,
//     },
//   );

//   elements.forEach(function (element) {
//     observer.observe(element);
//   });
// });

//  ================= INDUSTRY SLIDER =================
(() => {
  const slider = document.getElementById("industry-slider");
  const track = document.getElementById("industry-track");
  const prevButton = document.getElementById("industry-prev");
  const nextButton = document.getElementById("industry-next");
  const currentDisplay = document.getElementById("industry-current");
  const progressBar = document.getElementById("industry-progress-bar");
  const progress = document.getElementById("industry-progress");

  const originalCards = Array.from(track.children);
  const total = originalCards.length;

  if (!total) return;

  // Clone the first cards to create a seamless loop.
  originalCards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("img").forEach((img) => (img.alt = ""));
    track.appendChild(clone);
  });

  let index = 0;
  let timer;
  let step = 0;
  let visible = 4;
  let startX = 0;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function getVisibleCount() {
    if (window.innerWidth <= 575) return 1;
    if (window.innerWidth <= 991) return 2;
    return 4;
  }

  function measure() {
    visible = getVisibleCount();
    const card = track.querySelector(".industry-card");
    if (!card) return;

    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    step = card.getBoundingClientRect().width + gap;

    // Avoid showing an empty tail on smaller screens.
    if (index >= total) index = 0;
    render(false);
  }

  function render(animate = true) {
    track.style.transition = animate
      ? "transform .7s cubic-bezier(.22, .61, .36, 1)"
      : "none";

    track.style.transform = `translate3d(${-index * step}px, 0, 0)`;

    const active = (index % total) + 1;
    currentDisplay.textContent = String(active).padStart(2, "0");

    progressBar.style.width = `${(active / total) * 100}%`;
    progress.setAttribute("aria-valuenow", active);
  }

  function next() {
    if (index >= total) return;
    index++;
    render();

    if (index === total) {
      window.setTimeout(() => {
        if (index === total) {
          index = 0;
          render(false);
        }
      }, 720);
    }
  }

  function previous() {
    if (index === 0) {
      // Jump to the matching cloned position, then animate backward.
      index = total;
      render(false);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          index = total - 1;
          render(true);
        });
      });
      return;
    }

    index--;
    render();
  }

  function stopAutoSlide() {
    window.clearInterval(timer);
  }

  function startAutoSlide() {
    stopAutoSlide();
    if (reducedMotion.matches) return;

    timer = window.setInterval(next, 3500);
  }

  nextButton.addEventListener("click", () => {
    next();
    startAutoSlide();
  });

  prevButton.addEventListener("click", () => {
    previous();
    startAutoSlide();
  });

  slider.addEventListener("mouseenter", stopAutoSlide);
  slider.addEventListener("mouseleave", startAutoSlide);

  slider.addEventListener("focusin", stopAutoSlide);
  slider.addEventListener("focusout", startAutoSlide);

  slider.addEventListener(
    "touchstart",
    (event) => {
      startX = event.changedTouches[0].clientX;
    },
    { passive: true },
  );

  slider.addEventListener(
    "touchend",
    (event) => {
      const difference = event.changedTouches[0].clientX - startX;

      if (Math.abs(difference) > 45) {
        difference < 0 ? next() : previous();
        startAutoSlide();
      }
    },
    { passive: true },
  );

  document.addEventListener("visibilitychange", () => {
    document.hidden ? stopAutoSlide() : startAutoSlide();
  });

  window.addEventListener("resize", measure);

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", startAutoSlide);
  }

  measure();
  startAutoSlide();
})();

// download brochure

//  ================= DOWNLOAD BROCHURE =================

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("brochureForm");
  const submitBtn = document.getElementById("brochureSubmitBtn");
  const responseBox = document.getElementById("brochureResponse");
  const modalElement = document.getElementById("brochureModal");

  if (!form || !submitBtn || !responseBox || !modalElement) return;

  const originalButton = submitBtn.innerHTML;

  function showResponse(message, type) {
    responseBox.textContent = message;
    responseBox.className = "brochure-response " + type;
    responseBox.style.display = "block";
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (submitBtn.disabled) return;

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    responseBox.style.display = "none";

    // Open a temporary tab to avoid popup blocking
    const brochureWindow = window.open("about:blank", "_blank");

    if (brochureWindow) {
      brochureWindow.opener = null;
      brochureWindow.document.title = "Preparing Brochure";

      brochureWindow.document.body.textContent =
        "Please wait. Your brochure is being prepared...";
    }

    submitBtn.disabled = true;

    submitBtn.innerHTML = `
      <span class="spinner-border spinner-border-sm"></span>
      Processing...
    `;

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: {
          Accept: "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to submit your enquiry.");
      }

      showResponse("Thank you! Your brochure is ready.", "success");

      form.reset();

      // Open brochure after successful email submission
      if (brochureWindow && !brochureWindow.closed) {
        brochureWindow.location.href = result.brochure_url;
      } else {
        // Fallback if browser blocks the popup
        window.location.href = result.brochure_url;
      }

      setTimeout(function () {
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        modal.hide();
        responseBox.style.display = "none";
      }, 1000);
    } catch (error) {
      if (brochureWindow && !brochureWindow.closed) {
        brochureWindow.close();
      }

      showResponse(
        error.message || "Something went wrong. Please try again.",
        "error",
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalButton;
    }
  });
});
