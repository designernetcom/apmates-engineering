//  ================= PRODUCT CATEGORY SLIDER =================

/* =========================================
   PRODUCT CATEGORY TABS & AUTO SLIDER
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  const sections = document.querySelectorAll(".ap-new-products");

  sections.forEach(function (section) {
    const tabs = Array.from(section.querySelectorAll(".apnp-tab"));

    const panels = Array.from(section.querySelectorAll(".apnp-tab-panel"));

    const sliderInstances = new Map();

    const autoplayDelay = 3000;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* =====================================
       INITIALIZE PRODUCT SLIDERS
    ====================================== */

    panels.forEach(function (panel) {
      const slider = panel.querySelector(".apnp-slider");

      const track = panel.querySelector(".apnp-slider-track");

      const sliderWindow = panel.querySelector(".apnp-slider-window");

      const products = Array.from(panel.querySelectorAll(".apnp-product"));

      const prevBtn = panel.querySelector(".apnp-prev");

      const nextBtn = panel.querySelector(".apnp-next");

      const currentCount = panel.querySelector(".apnp-slider-count strong");

      const totalCount = panel.querySelector(".apnp-slider-count span");

      const progressBar = panel.querySelector(".apnp-progress span");

      if (
        !slider ||
        !track ||
        !sliderWindow ||
        !products.length ||
        !prevBtn ||
        !nextBtn
      ) {
        return;
      }

      let currentIndex = 0;
      let autoplayTimer = null;

      let isHovered = false;
      let isFocused = false;
      let isTouching = false;

      let touchStartX = 0;
      let touchStartY = 0;

      /* =====================================
         RESPONSIVE PRODUCT COUNT
      ====================================== */

      function getVisibleCount() {
        const visibleCount = parseInt(
          window.getComputedStyle(track).getPropertyValue("--apnp-visible"),
          10,
        );

        return Math.max(1, visibleCount || 4);
      }

      /* Maximum Slide Position */

      function getMaxIndex() {
        return Math.max(0, products.length - getVisibleCount());
      }

      /* Check Active Category */

      function isActivePanel() {
        return panel.classList.contains("active") && !panel.hidden;
      }

      /* Calculate Product Width With Gap */

      function getSlideWidth() {
        const trackStyle = window.getComputedStyle(track);

        const gap = parseFloat(trackStyle.columnGap || trackStyle.gap) || 0;

        const productWidth = products[0].getBoundingClientRect().width;

        return productWidth + gap;
      }

      /* =====================================
         UPDATE SLIDER
      ====================================== */

      function updateSlider(animate = true) {
        if (!isActivePanel()) {
          return;
        }

        const maxIndex = getMaxIndex();

        const visibleCount = getVisibleCount();

        currentIndex = Math.max(0, Math.min(currentIndex, maxIndex));

        const slideWidth = getSlideWidth();

        const translateX = currentIndex * slideWidth;

        track.style.transition =
          animate && !reducedMotion.matches ? "" : "none";

        track.style.transform = `translate3d(-${translateX}px, 0, 0)`;

        /* Update Current Count */

        if (currentCount) {
          currentCount.textContent = String(currentIndex + 1).padStart(2, "0");
        }

        /* Update Total Products */

        if (totalCount) {
          totalCount.textContent =
            "/ " + String(products.length).padStart(2, "0");
        }

        /* Update Progress Bar */

        if (progressBar) {
          const progress = ((currentIndex + 1) / (maxIndex + 1)) * 100;

          progressBar.style.width = `${progress}%`;
        }

        /* Disable Navigation When Not Required */

        prevBtn.disabled = maxIndex === 0;

        nextBtn.disabled = maxIndex === 0;

        /* Accessibility For Hidden Products */

        products.forEach(function (product, index) {
          const isVisible =
            index >= currentIndex && index < currentIndex + visibleCount;

          product.toggleAttribute("inert", !isVisible);

          product.setAttribute("aria-hidden", String(!isVisible));
        });
      }

      /* =====================================
         NEXT SLIDE
      ====================================== */

      function nextSlide() {
        if (!isActivePanel()) {
          return;
        }

        const maxIndex = getMaxIndex();

        if (maxIndex === 0) {
          return;
        }

        currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;

        updateSlider();
      }

      /* =====================================
         PREVIOUS SLIDE
      ====================================== */

      function prevSlide() {
        if (!isActivePanel()) {
          return;
        }

        const maxIndex = getMaxIndex();

        if (maxIndex === 0) {
          return;
        }

        currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;

        updateSlider();
      }

      /* =====================================
         AUTOPLAY FUNCTIONALITY
      ====================================== */

      function stopAutoplay() {
        if (autoplayTimer !== null) {
          clearInterval(autoplayTimer);

          autoplayTimer = null;
        }
      }

      function startAutoplay() {
        stopAutoplay();

        if (
          !isActivePanel() ||
          isHovered ||
          isFocused ||
          isTouching ||
          document.hidden ||
          reducedMotion.matches ||
          getMaxIndex() === 0
        ) {
          return;
        }

        autoplayTimer = setInterval(nextSlide, autoplayDelay);
      }

      /* Next Button Click */

      nextBtn.addEventListener("click", function () {
        nextSlide();

        startAutoplay();
      });

      /* Previous Button Click */

      prevBtn.addEventListener("click", function () {
        prevSlide();

        startAutoplay();
      });

      /* =====================================
         PAUSE AUTOPLAY ON HOVER
      ====================================== */

      slider.addEventListener("mouseenter", function () {
        isHovered = true;

        stopAutoplay();
      });

      slider.addEventListener("mouseleave", function () {
        isHovered = false;

        startAutoplay();
      });

      /* Pause On Keyboard Focus */

      slider.addEventListener("focusin", function () {
        isFocused = true;

        stopAutoplay();
      });

      slider.addEventListener("focusout", function (event) {
        if (!slider.contains(event.relatedTarget)) {
          isFocused = false;

          startAutoplay();
        }
      });

      /* =====================================
         MOBILE TOUCH SWIPE
      ====================================== */

      sliderWindow.addEventListener(
        "touchstart",
        function (event) {
          if (event.touches.length !== 1) {
            return;
          }

          isTouching = true;

          touchStartX = event.touches[0].clientX;

          touchStartY = event.touches[0].clientY;

          stopAutoplay();
        },
        { passive: true },
      );

      sliderWindow.addEventListener(
        "touchend",
        function (event) {
          if (!isTouching) {
            return;
          }

          isTouching = false;

          const touchEndX = event.changedTouches[0].clientX;

          const touchEndY = event.changedTouches[0].clientY;

          const distanceX = touchStartX - touchEndX;

          const distanceY = touchStartY - touchEndY;

          if (
            Math.abs(distanceX) > 45 &&
            Math.abs(distanceX) > Math.abs(distanceY)
          ) {
            if (distanceX > 0) {
              nextSlide();
            } else {
              prevSlide();
            }
          }

          startAutoplay();
        },
        { passive: true },
      );

      sliderWindow.addEventListener(
        "touchcancel",
        function () {
          isTouching = false;

          startAutoplay();
        },
        { passive: true },
      );

      /* =====================================
         RESET SLIDER
      ====================================== */

      function resetSlider() {
        currentIndex = 0;

        isHovered = slider.matches(":hover");

        isFocused = slider.contains(document.activeElement);

        isTouching = false;

        updateSlider(false);
      }

      /* Store Slider Functions */

      sliderInstances.set(panel.id, {
        update: updateSlider,

        reset: resetSlider,

        start: startAutoplay,

        stop: stopAutoplay,
      });
    });

    /* =====================================
       CATEGORY TAB SWITCHING
    ====================================== */

    function activateTab(targetId) {
      const targetPanel = panels.find(function (panel) {
        return panel.id === targetId;
      });

      if (!targetPanel) {
        return;
      }

      /* Stop All Existing Autoplay Timers */

      sliderInstances.forEach(function (instance) {
        instance.stop();
      });

      /* Update Active Tab Buttons */

      tabs.forEach(function (tab) {
        const isActive = tab.dataset.apnpTab === targetId;

        tab.classList.toggle("active", isActive);

        tab.setAttribute("aria-selected", String(isActive));

        tab.tabIndex = isActive ? 0 : -1;
      });

      /* Show Selected Category */

      panels.forEach(function (panel) {
        const isActive = panel.id === targetId;

        panel.classList.toggle("active", isActive);

        panel.hidden = !isActive;
      });

      /* Initialize Selected Slider */

      requestAnimationFrame(function () {
        if (targetPanel.hidden) {
          return;
        }

        const activeSlider = sliderInstances.get(targetId);

        if (activeSlider) {
          activeSlider.reset();

          activeSlider.start();
        }
      });
    }

    /* =====================================
       TAB CLICK EVENTS
    ====================================== */

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        if (tab.classList.contains("active")) {
          return;
        }

        activateTab(tab.dataset.apnpTab);
      });

      /* Keyboard Navigation */

      tab.addEventListener("keydown", function (event) {
        let nextIndex = index;

        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = tabs.length - 1;
        } else {
          return;
        }

        event.preventDefault();

        tabs[nextIndex].focus();

        activateTab(tabs[nextIndex].dataset.apnpTab);
      });
    });

    /* =====================================
       RESPONSIVE RESIZE
    ====================================== */

    let resizeTimer;

    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);

      resizeTimer = setTimeout(function () {
        sliderInstances.forEach(function (instance) {
          instance.update(false);

          instance.start();
        });
      }, 100);
    });

    /* =====================================
       PAUSE WHEN BROWSER TAB IS HIDDEN
    ====================================== */

    document.addEventListener("visibilitychange", function () {
      sliderInstances.forEach(function (instance) {
        if (document.hidden) {
          instance.stop();
        } else {
          instance.start();
        }
      });
    });

    /* =====================================
       REDUCED MOTION PREFERENCE
    ====================================== */

    reducedMotion.addEventListener("change", function () {
      sliderInstances.forEach(function (instance) {
        instance.update(false);

        instance.start();
      });
    });

    /* =====================================
       DEFAULT ACTIVE CATEGORY
    ====================================== */

    const defaultTab =
      tabs.find(function (tab) {
        return tab.classList.contains("active");
      }) || tabs[0];

    if (defaultTab) {
      activateTab(defaultTab.dataset.apnpTab);
    }
  });
});

/* =========================================
   MODERN SERVICES INTERACTION
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  const sections = document.querySelectorAll(".svc-modern-section");

  sections.forEach(function (section) {
    const items = Array.from(section.querySelectorAll(".svc-modern-item"));

    const image = section.querySelector(".svc-modern-image");

    const activeTitle = section.querySelector(".svc-modern-active-title");

    const activeDesc = section.querySelector(".svc-modern-active-desc");

    const currentNumber = section.querySelector(".svc-modern-current");

    const content = section.querySelector(".svc-modern-visual-content");

    const indicators = section.querySelectorAll(".svc-modern-indicator > span");

    if (
      !items.length ||
      !image ||
      !activeTitle ||
      !activeDesc ||
      !currentNumber ||
      !content
    ) {
      return;
    }

    let activeIndex = 0;
    let requestId = 0;
    let animationTimer;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* =====================================
       PRELOAD SERVICE IMAGES
    ====================================== */

    items.forEach(function (item) {
      const preloadImage = new Image();

      preloadImage.src = item.dataset.image;
    });

    /* =====================================
       UPDATE SELECTED SERVICE
    ====================================== */

    function updateService(index) {
      if (index < 0 || index >= items.length || index === activeIndex) {
        return;
      }

      activeIndex = index;

      const item = items[index];

      const newImage = item.dataset.image;

      const newTitle = item
        .querySelector(".svc-modern-title")
        .textContent.trim();

      const newDescription = item
        .querySelector(".svc-modern-description")
        .textContent.trim();

      const currentRequest = ++requestId;

      clearTimeout(animationTimer);

      image.classList.remove("is-changing");

      /* Update Active Service */

      items.forEach(function (service, serviceIndex) {
        const isActive = serviceIndex === index;

        service.classList.toggle("active", isActive);

        service.setAttribute("aria-pressed", String(isActive));
      });

      /* Update Indicators */

      indicators.forEach(function (indicator, i) {
        indicator.classList.toggle("active", i === index);
      });

      /* Update Text Content */

      activeTitle.textContent = newTitle;

      activeDesc.textContent = newDescription;

      currentNumber.textContent = String(index + 1).padStart(2, "0");

      /* Content Animation */

      content.classList.remove("is-updated");

      void content.offsetWidth;

      content.classList.add("is-updated");

      /* Load Selected Service Image */

      const nextImage = new Image();

      nextImage.onload = function () {
        if (currentRequest !== requestId) {
          return;
        }

        if (reducedMotion.matches) {
          image.src = newImage;

          image.alt = newTitle;

          return;
        }

        image.classList.add("is-changing");

        animationTimer = setTimeout(function () {
          if (currentRequest !== requestId) {
            return;
          }

          image.src = newImage;

          image.alt = newTitle;

          image.classList.remove("is-changing");
        }, 250);
      };

      /* Handle Missing Image */

      nextImage.onerror = function () {
        if (currentRequest !== requestId) {
          return;
        }

        image.classList.remove("is-changing");

        image.style.visibility = "hidden";

        console.warn("Service image not found:", newImage);
      };

      nextImage.addEventListener("load", function () {
        if (currentRequest === requestId) {
          image.style.visibility = "visible";
        }
      });

      nextImage.src = newImage;
    }

    /* =====================================
       SERVICE CLICK EVENTS
    ====================================== */

    items.forEach(function (item, index) {
      item.addEventListener("click", function () {
        updateService(index);
      });
    });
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
