/* 
================================================================
* Title: Portfolio Website JavaScript Business Logic
* Author: John Anderson Portfolio
* Description: Contains custom typing animation class, Intersection 
* Observer counting animations, theme switching logic, and form 
* validations. Works alongside Bootstrap 5 and AOS.
================================================================
*/

// --- Theme Switching Setup (Before DOM Content Loaded to prevent flash) ---
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Theme Switcher Toggle State
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.checked = savedTheme === 'dark';
    themeToggle.addEventListener('change', function() {
      const activeTheme = this.checked ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', activeTheme);
      localStorage.setItem('theme', activeTheme);
    });
  }

  // --- Scroll Actions, Progress, Sticky Nav, Back to Top ---
  const progressBar = document.getElementById('scroll-progress');
  const navbar = document.querySelector('.navbar-custom');
  const backToTopBtn = document.getElementById('btn-back-to-top');

  window.addEventListener('scroll', () => {
    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    
    // Scroll progress bar
    if (progressBar && height > 0) {
      const scrolled = (winScroll / height) * 100;
      progressBar.style.width = scrolled + '%';
    }

    // Sticky Navbar Styling
    if (navbar) {
      if (winScroll > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Back to Top Visibility
    if (backToTopBtn) {
      if (winScroll > 300) {
        backToTopBtn.style.display = 'flex';
      } else {
        backToTopBtn.style.display = 'none';
      }
    }
  });

  // Back to Top Click Action
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // Close Responsive Navbar Menu on Nav Link Click
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
  const navbarCollapse = document.querySelector('.navbar-collapse');
  if (navbarCollapse) {
    const bsCollapse = new bootstrap.Collapse(navbarCollapse, { toggle: false });
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (navbarCollapse.classList.contains('show')) {
          bsCollapse.hide();
        }
      });
    });
  }

  // --- Typing Effect Class ---
  class Typer {
    constructor(element, words, wait = 3000) {
      this.element = element;
      this.words = words;
      this.txt = '';
      this.wordIndex = 0;
      this.wait = parseInt(wait, 10);
      this.type();
      this.isDeleting = false;
    }
    
    type() {
      // Current index of word
      const current = this.wordIndex % this.words.length;
      // Get full text of current word
      const fullTxt = this.words[current];
      
      // Check if deleting
      if (this.isDeleting) {
        // Remove char
        this.txt = fullTxt.substring(0, this.txt.length - 1);
      } else {
        // Add char
        this.txt = fullTxt.substring(0, this.txt.length + 1);
      }
      
      // Insert text into element
      this.element.innerHTML = `<span class="txt">${this.txt}</span>`;
      
      // Initial Type Speed
      let typeSpeed = 120;
      if (this.isDeleting) {
        typeSpeed /= 2; // Deletes twice as fast
      }
      
      // If word is complete
      if (!this.isDeleting && this.txt === fullTxt) {
        // Make pause at end
        typeSpeed = this.wait;
        // Set delete to true
        this.isDeleting = true;
      } else if (this.isDeleting && this.txt === '') {
        this.isDeleting = false;
        // Move to next word
        this.wordIndex++;
        // Pause before typing next word
        typeSpeed = 500;
      }
      
      setTimeout(() => this.type(), typeSpeed);
    }
  }

  // Init Typing Animation
  const typingElement = document.getElementById('typing-element');
  if (typingElement) {
    const words = JSON.parse(typingElement.getAttribute('data-words'));
    const wait = typingElement.getAttribute('data-wait');
    new Typer(typingElement, words, wait);
  }

  // --- Stat Counters Intersection Observer ---
  const counters = document.querySelectorAll('.stat-number');
  const duration = 2000; // Counter total duration in ms

  const animateCounter = (counter) => {
    const target = parseInt(counter.getAttribute('data-target'), 10);
    const startValue = 0;
    const startTime = performance.now();

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out quadratic function for smooth slowing
      const easeProgress = progress * (2 - progress);
      const currentValue = Math.floor(startValue + easeProgress * (target - startValue));
      
      counter.innerText = currentValue;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        counter.innerText = target;
      }
    };

    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counters.forEach(counter => {
    counterObserver.observe(counter);
  });

  // --- Contact Form Submission Validation ---
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let isValid = true;
      const name = document.getElementById('name');
      const email = document.getElementById('email');
      const subject = document.getElementById('subject');
      const message = document.getElementById('message');
      
      const fields = [name, email, subject, message];
      
      // Reset feedbacks
      fields.forEach(field => {
        field.classList.remove('is-invalid');
        const feedback = field.nextElementSibling;
        if (feedback && feedback.classList.contains('invalid-feedback-custom')) {
          feedback.style.display = 'none';
        }
      });
      
      // Validate Name
      if (!name.value.trim()) {
        showFieldError(name, 'Name is required.');
        isValid = false;
      }
      
      // Validate Email
      if (!email.value.trim()) {
        showFieldError(email, 'Email address is required.');
        isValid = false;
      } else if (!validateEmail(email.value)) {
        showFieldError(email, 'Please enter a valid email address.');
        isValid = false;
      }
      
      // Validate Subject
      if (!subject.value.trim()) {
        showFieldError(subject, 'Subject is required.');
        isValid = false;
      }
      
      // Validate Message
      if (!message.value.trim()) {
        showFieldError(message, 'Message cannot be empty.');
        isValid = false;
      }
      
      // Submit form if valid
      if (isValid) {
        const successModal = new bootstrap.Modal(document.getElementById('successModal'));
        successModal.show();
        contactForm.reset();
      }
    });
  }

  function showFieldError(input, msg) {
    input.classList.add('is-invalid');
    const feedback = input.nextElementSibling;
    if (feedback && feedback.classList.contains('invalid-feedback-custom')) {
      feedback.innerText = msg;
      feedback.style.display = 'block';
    }
  }

  function validateEmail(emailVal) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(emailVal.toLowerCase());
  }

  // --- AOS Initialization ---
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true,
      offset: 100,
      easing: 'ease-in-out'
    });
  }
});

// --- Preloader Fade Out (Triggered when entire page content loads) ---
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    preloader.style.opacity = '0';
    setTimeout(() => {
      preloader.style.display = 'none';
    }, 500);
  }
});
