const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    nav.classList.toggle('is-open');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
    });
  });
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -4% 0px' }
);

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

// Quiet parallax: deliberately capped to a few pixels so the site does not feel animated.
const parallaxItems = [...document.querySelectorAll('[data-parallax]')];
let parallaxFrame = null;

function updateParallax() {
  const viewportMiddle = window.innerHeight / 2;

  parallaxItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    const itemMiddle = rect.top + rect.height / 2;
    const strength = Number(item.dataset.parallax || 8);
    const progress = (itemMiddle - viewportMiddle) / window.innerHeight;
    const shift = Math.max(-Math.abs(strength), Math.min(Math.abs(strength), progress * strength));
    item.style.setProperty('--parallax-shift', `${shift.toFixed(2)}px`);
  });

  parallaxFrame = null;
}

if (!prefersReducedMotion && parallaxItems.length) {
  const requestParallaxUpdate = () => {
    if (parallaxFrame) return;
    parallaxFrame = window.requestAnimationFrame(updateParallax);
  };

  updateParallax();
  window.addEventListener('scroll', requestParallaxUpdate, { passive: true });
  window.addEventListener('resize', requestParallaxUpdate);
}

// Expandable capability panels inside the three practice cards.
document.querySelectorAll('[data-practice-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.practice-card');
    const detail = card?.querySelector('.practice-detail');
    if (!card || !detail) return;

    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isExpanded));
    button.querySelector('span').textContent = isExpanded ? 'View capability' : 'Hide capability';
    detail.hidden = isExpanded;
    card.classList.toggle('is-expanded', !isExpanded);
  });
});

const form = document.querySelector('.contact-form');
const statusMessage = document.querySelector('.form-status');

if (form && statusMessage) {
  form.addEventListener('submit', (event) => {
    if (!form.checkValidity()) {
      event.preventDefault();
      statusMessage.textContent = 'Please complete the required fields before sending.';
      form.reportValidity();
      return;
    }

    // Netlify will process this form after deployment.
    // While opening the file locally, this prevents a confusing blank navigation.
    if (window.location.protocol === 'file:') {
      event.preventDefault();
      statusMessage.textContent = 'The form is ready. Deploy on Netlify to receive submissions, or connect your preferred form service.';
    }
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Always return to the true top of the page when the wordmark is selected.
const brandLink = document.querySelector('.brand');
if (brandLink) {
  brandLink.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });

    if (nav && menuButton) {
      nav.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
    }

    // Keep the URL clean after navigating home.
    if (window.location.hash && window.location.protocol !== 'file:') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  });
}
