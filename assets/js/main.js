document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    const hamburgerSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>';
    const closeSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

    const setMenuState = (isOpen) => {
      navLinks.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.innerHTML = isOpen ? closeSvg : hamburgerSvg;
    };

    navToggle.setAttribute('aria-expanded', 'false');

    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuState(!navLinks.classList.contains('active'));
    });

    // Close menu when clicking outside, pressing Escape, or clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        if (navLinks.classList.contains('active')) {
          setMenuState(false);
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('active') && !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
        setMenuState(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('active')) {
        setMenuState(false);
      }
    });
  }

  // Active Navigation Link on Scroll (Scrollspy)
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-link');

  const updateActiveNavLink = () => {
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navItems.forEach(item => {
          item.classList.remove('active');
          if (item.getAttribute('href') === `#${sectionId}`) {
            item.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', updateActiveNavLink);

  // Dynamic Year in Footer
  const yearElement = document.getElementById('currentYear');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Auto-Calculate Working Experience (ignores short transitions < 6 months per industry standard)
  const updateExperienceYears = () => {
    const now = new Date();
    const toMonthIndex = (year, month) => year * 12 + month;
    const MIN_GAP_MONTHS = 6; // Only gaps of 6+ months are excluded from total experience

    const jobs = [
      { start: toMonthIndex(2021, 0), end: toMonthIndex(2022, 5) },                     // Jan 2021 – Jun 2022 (Infocentroid)
      { start: toMonthIndex(2022, 5), end: toMonthIndex(2025, 9) },                     // Jun 2022 – Oct 2025 (EncureIT)
      { start: toMonthIndex(2025, 11), end: toMonthIndex(now.getFullYear(), now.getMonth()) } // Dec 2025 – Present (Quasar)
    ];

    const merged = [{ ...jobs[0] }];
    for (let i = 1; i < jobs.length; i++) {
      const current = jobs[i];
      const last = merged[merged.length - 1];
      const gapMonths = Math.max(0, current.start - last.end - 1);

      if (current.start <= last.end + 1 || gapMonths < MIN_GAP_MONTHS) {
        last.end = Math.max(last.end, current.end);
      } else {
        merged.push({ ...current });
      }
    }

    const totalMonths = merged.reduce((sum, span) => sum + (span.end - span.start + 1), 0);
    const decimalYears = (totalMonths / 12).toFixed(1);
    const wholeYears = Math.floor(totalMonths / 12);
    const remainingMonths = totalMonths % 12;
    const fullLabel = `${wholeYears} yrs ${remainingMonths} mos`;

    document.querySelectorAll('.js-exp-years').forEach(el => {
      el.textContent = `${decimalYears}+`;
      el.title = fullLabel;
    });

    document.querySelectorAll('.js-exp-number').forEach(el => {
      el.textContent = decimalYears;
      el.title = fullLabel;
    });

    if (document.title) {
      document.title = document.title.replace(/\d+(\.\d+)?\+?\s*Yrs/i, `${decimalYears}+ Yrs`);
    }
  };

  updateExperienceYears();

  // Contact Form Feedback Handler (Safely scoped)
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending message...';

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        contactForm.reset();

        if (formFeedback) {
          formFeedback.style.display = 'block';
          formFeedback.textContent = 'Thank you! Your message has been received. I will get back to you soon.';
          formFeedback.style.color = '#34d399';
          setTimeout(() => {
            formFeedback.style.display = 'none';
          }, 5000);
        }
      }, 1000);
    });
  }

  // Typewriter Animation for Hero Roles
  const typewriterElement = document.getElementById('typewriterText');
  if (typewriterElement) {
    const roles = [
      'PHP Backend & Full-Stack Developer',
      'Agentic AI & MCP Lead Developer',
      'Laravel & CodeIgniter Architect',
      'Python, FastAPI & Docker Engineer',
      'Atlassian Rovo Agent Builder'
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typingSpeed = 90;
    const deletingSpeed = 45;
    const pauseDelay = 1800;

    const typeRole = () => {
      const currentRole = roles[roleIndex];
      if (isDeleting) {
        typewriterElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
      } else {
        typewriterElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        setTimeout(typeRole, pauseDelay);
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(typeRole, 350);
      } else {
        setTimeout(typeRole, isDeleting ? deletingSpeed : typingSpeed);
      }
    };

    typeRole();
  }

  // Interactive Multi-Tab Terminal Preview in Hero
  const terminalTabs = document.querySelectorAll('.terminal-tab');
  const terminalPanes = document.querySelectorAll('.terminal-pane');
  const terminalCopyBtn = document.getElementById('terminalCopyBtn');

  if (terminalTabs.length && terminalPanes.length) {
    terminalTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const tabTarget = tab.getAttribute('data-tab');

        terminalTabs.forEach(t => t.classList.remove('active'));
        terminalPanes.forEach(p => p.classList.remove('active'));

        tab.classList.add('active');
        const activePane = document.getElementById(`pane-${tabTarget}`);
        if (activePane) {
          activePane.classList.add('active');
        }
      });
    });
  }

  if (terminalCopyBtn) {
    terminalCopyBtn.addEventListener('click', () => {
      const activePane = document.querySelector('.terminal-pane.active');
      if (activePane) {
        navigator.clipboard.writeText(activePane.innerText).then(() => {
          const originalHTML = terminalCopyBtn.innerHTML;
          terminalCopyBtn.innerHTML = '<span>Copied! ✓</span>';
          terminalCopyBtn.style.color = '#34d399';
          terminalCopyBtn.style.borderColor = 'rgba(16, 185, 129, 0.4)';

          setTimeout(() => {
            terminalCopyBtn.innerHTML = originalHTML;
            terminalCopyBtn.style.color = '';
            terminalCopyBtn.style.borderColor = '';
          }, 2000);
        });
      }
    });
  }

  // Mouse Spotlight Effect on Interactive Cards
  const spotlightCards = document.querySelectorAll('.card, .bento-card, .project-card, .testimonial-card, .timeline-item');
  spotlightCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  // Interactive Skills Category Filter Tabs
  const skillsFilterBtns = document.querySelectorAll('.skills-filter-btn');
  const skillCategories = document.querySelectorAll('.skill-category-card, .ai-systems-box');

  if (skillsFilterBtns.length) {
    skillsFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        skillsFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        skillCategories.forEach(card => {
          const cardCat = card.getAttribute('data-category');
          if (filter === 'all') {
            card.style.display = '';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          } else if (cardCat && cardCat.includes(filter)) {
            card.style.display = '';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }
});
