const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    mobileMenu.classList.toggle("open");
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
    });
  });
}

const counterElements = document.querySelectorAll("[data-counter]");
if (counterElements.length) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const element = entry.target;
          const target = Number(element.dataset.counter);
          let current = 0;
          const increment = Math.max(1, Math.floor(target / 80));
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              element.textContent = target;
              clearInterval(timer);
            } else {
              element.textContent = current;
            }
          }, 20);
          observer.unobserve(element);
        }
      });
    },
    { threshold: 0.4 }
  );

  counterElements.forEach((element) => counterObserver.observe(element));
}

const accordionItems = document.querySelectorAll(".accordion-item");
accordionItems.forEach((item) => {
  const header = item.querySelector(".accordion-header");
  if (!header) return;
  header.addEventListener("click", () => {
    accordionItems.forEach((other) => {
      if (other !== item) {
        other.classList.remove("active");
      }
    });
    item.classList.toggle("active");
  });
});

const forms = document.querySelectorAll("form[data-validate]");
forms.forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const response = form.querySelector(".form-response");
    if (!form.checkValidity()) {
      if (response) {
        response.classList.add("error");
        response.textContent = "Please complete the required fields.";
        response.style.display = "block";
      }
      return;
    }
    if (response) {
      response.classList.remove("error");
      response.textContent = "Thank you! Our team will reach out within 24 hours.";
      response.style.display = "block";
    }
    form.reset();
  });
});

const smoothLinks = document.querySelectorAll('a[href^="#"]');
if (smoothLinks.length) {
  smoothLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
}