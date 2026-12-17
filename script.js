/**
 * Sameer Foam and Sofa Repair - Site Script
 * Handles: header, mobile nav, smooth scroll, before/after sliders,
 * testimonial slider, FAQ accordion, form validation + WhatsApp fallback, tracking.
 */
(function () {
  'use strict';

  var CONFIG = {
    phone: '9560241465',
    phoneTel: '+919560241465',
    whatsappNumber: '919560241465',
    businessName: 'Sameer Foam and Sofa Repair',
    // Optional: set a real form endpoint (Formspree, FormSubmit, Apps Script, etc.)
    // Example: 'https://formspree.io/f/yourFormId'
    formEndpoint: ''
  };

  /* ---------- Helpers ---------- */
  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function trackEvent(name, label) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, {
        event_category: 'engagement',
        event_label: label || ''
      });
    }
    // Handy for debugging / Google Ads tag triggers
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: name, event_label: label || '' });
  }

  function getHeaderOffset() {
    var header = qs('#site-header');
    var h = header ? header.offsetHeight : 80;
    var mobileBar = qs('.mobile-cta-bar');
    var extra = 20;
    // on mobile the sticky bar is at bottom, not top, so no extra offset needed
    return h + extra;
  }

  function smoothScrollTo(target) {
    var el = typeof target === 'string' ? qs(target) : target;
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - getHeaderOffset();
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
  }

  /* ---------- Header scroll ---------- */
  function initHeader() {
    var header = qs('#site-header');
    if (!header) return;
    function onScroll() {
      if (window.scrollY > 10) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile nav ---------- */
  function initNav() {
    var toggle = qs('#navToggle');
    var nav = qs('#mainNav');
    var header = qs('#site-header');
    if (!toggle || !nav) return;

    function openNav() {
      nav.classList.add('open');
      toggle.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('nav-open');
    }
    function closeNav() {
      nav.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      document.body.classList.remove('nav-open');
    }

    toggle.addEventListener('click', function () {
      if (nav.classList.contains('open')) closeNav();
      else openNav();
    });

    // Close on nav link click
    qsa('a[href^="#"]', nav).forEach(function (a) {
      a.addEventListener('click', function () { closeNav(); });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (header && header.contains(e.target)) return;
      closeNav();
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeNav();
        toggle.focus();
      }
    });

    // Reset on resize to desktop
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (window.innerWidth > 980) {
          closeNav();
          document.body.classList.remove('nav-open');
        }
      }, 100);
    });
  }

  /* ---------- Smooth in-page links ---------- */
  function initSmoothLinks() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href === '#') return;
      var target = qs(href);
      if (!target) return;
      e.preventDefault();
      smoothScrollTo(target);
      // update hash without jump
      history.pushState(null, '', href);
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  function initActiveNav() {
    var links = qsa('.nav-link[href^="#"]');
    var sections = [];
    links.forEach(function (link) {
      var id = link.getAttribute('href');
      var sec = qs(id);
      if (sec) sections.push({ id: id, el: sec, link: link });
    });
    if (!sections.length) return;

    function onScroll() {
      var offset = getHeaderOffset() + 80;
      var current = null;
      sections.forEach(function (s) {
        var rect = s.el.getBoundingClientRect();
        if (rect.top <= offset && rect.bottom > offset) current = s;
      });
      links.forEach(function (l) { l.classList.remove('active'); });
      if (current) current.link.classList.add('active');
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }


  /* ---------- Testimonial slider (mobile) ---------- */
  function initTestimonials() {
    var track = qs('#testiTrack');
    var dotsWrap = qs('#testiDots');
    var prev = qs('#testiPrev');
    var next = qs('#testiNext');
    if (!track) return;
    var cards = qsa('.testi-card', track);
    var dots = dotsWrap ? qsa('.testi-dot', dotsWrap) : [];
    var index = 0;

    function isMobileSlider() {
      return window.innerWidth <= 700;
    }

    function goTo(i) {
      if (!cards.length) return;
      index = (i + cards.length) % cards.length;
      if (isMobileSlider()) {
        track.style.transform = 'translateX(-' + (index * 100) + '%)';
      } else {
        track.style.transform = '';
      }
      dots.forEach(function (d, di) { d.classList.toggle('active', di === index); });
    }

    if (prev) prev.addEventListener('click', function () { goTo(index - 1); });
    if (next) next.addEventListener('click', function () { goTo(index + 1); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goTo(i); });
    });

    // Touch swipe
    var startX = 0, dx = 0, touching = false;
    track.addEventListener('touchstart', function (e) {
      if (!isMobileSlider()) return;
      touching = true;
      startX = e.touches[0].clientX;
      dx = 0;
    }, { passive: true });
    track.addEventListener('touchmove', function (e) {
      if (!touching) return;
      dx = e.touches[0].clientX - startX;
    }, { passive: true });
    track.addEventListener('touchend', function () {
      if (!touching) return;
      touching = false;
      if (Math.abs(dx) > 45) {
        if (dx < 0) goTo(index + 1);
        else goTo(index - 1);
      }
      dx = 0;
    });

    window.addEventListener('resize', function () { goTo(index); });
    goTo(0);
  }

  /* ---------- FAQ Accordion ---------- */
  function initFaq() {
    var items = qsa('.faq-item');
    items.forEach(function (item) {
      var btn = qs('.faq-q', item);
      var panel = qs('.faq-a', item);
      if (!btn || !panel) return;

      btn.addEventListener('click', function () {
        var isOpen = btn.getAttribute('aria-expanded') === 'true';

        // close others
        items.forEach(function (other) {
          var b = qs('.faq-q', other);
          var p = qs('.faq-a', other);
          if (!b || !p) return;
          b.setAttribute('aria-expanded', 'false');
          other.classList.remove('active');
          p.style.maxHeight = '0px';
        });

        if (!isOpen) {
          btn.setAttribute('aria-expanded', 'true');
          item.classList.add('active');
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      });
    });

    // Open first by default for usability
    if (items.length) {
      var firstBtn = qs('.faq-q', items[0]);
      var firstPanel = qs('.faq-a', items[0]);
      if (firstBtn && firstPanel) {
        firstBtn.setAttribute('aria-expanded', 'true');
        items[0].classList.add('active');
        firstPanel.style.maxHeight = firstPanel.scrollHeight + 'px';
      }
    }

    // Recalculate heights on resize
    window.addEventListener('resize', function () {
      var open = qs('.faq-item.active .faq-a');
      if (open) open.style.maxHeight = open.scrollHeight + 'px';
    });
  }
  /* ---------- Form validation & submission ---------- */
  function initForm() {
    var form = qs('#enquiryForm');
    if (!form) return;
    var feedback = qs('#formFeedback');
    var submitBtn = qs('#submitBtn');

    var fields = {
      fullName: {
        el: qs('#fullName'),
        validate: function (v) {
          v = v.trim();
          if (!v) return 'Please enter your full name.';
          if (v.length < 2) return 'Please enter a valid name.';
          return '';
        }
      },
      mobile: {
        el: qs('#mobile'),
        validate: function (v) {
          var digits = v.replace(/\D/g, '');
          if (!digits) return 'Please enter your mobile number.';
          // Accept 10-digit Indian mobile, optionally prefixed with 91 / 0
          if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
          if (digits.length === 11 && digits.indexOf('0') === 0) digits = digits.slice(1);
          if (!/^[6-9]\d{9}$/.test(digits)) return 'Please enter a valid 10-digit Indian mobile number.';
          return '';
        },
        normalize: function (v) {
          var digits = v.replace(/\D/g, '');
          if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
          if (digits.length === 11 && digits.indexOf('0') === 0) digits = digits.slice(1);
          return digits;
        }
      },
      service: {
        el: qs('#service'),
        validate: function (v) {
          if (!v || !v.trim()) return 'Please select the service you need.';
          return '';
        }
      },
      location: {
        el: qs('#location'),
        validate: function (v) {
          v = v.trim();
          if (!v) return 'Please enter your location in Gurugram.';
          if (v.length < 3) return 'Please enter a valid location.';
          return '';
        }
      },
      message: {
        el: qs('#message'),
        validate: function (v) {
          v = v.trim();
          if (!v) return 'Please describe your requirement.';
          if (v.length < 10) return 'Please add a bit more detail (at least 10 characters).';
          return '';
        }
      }
    };

    function showError(name, msg) {
      var f = fields[name];
      if (!f || !f.el) return;
      var wrap = f.el.closest('.field');
      var err = qs('#err-' + name);
      if (wrap) wrap.classList.toggle('has-error', !!msg);
      if (err) err.textContent = msg;
    }

    function clearFeedback() {
      if (!feedback) return;
      feedback.className = 'form-feedback';
      feedback.textContent = '';
    }

    function setFeedback(type, msg) {
      if (!feedback) return;
      feedback.className = 'form-feedback show ' + type;
      feedback.textContent = msg;
    }

    function validateField(name) {
      var f = fields[name];
      if (!f || !f.el) return true;
      var msg = f.validate(f.el.value);
      showError(name, msg);
      return !msg;
    }

    function validateAll() {
      var ok = true;
      Object.keys(fields).forEach(function (name) {
        if (!validateField(name)) ok = false;
      });
      return ok;
    }

    // Live validation
    Object.keys(fields).forEach(function (name) {
      var f = fields[name];
      if (!f.el) return;
      f.el.addEventListener('blur', function () { validateField(name); });
      f.el.addEventListener('input', function () {
        if (f.el.closest('.field').classList.contains('has-error')) validateField(name);
        clearFeedback();
      });
      f.el.addEventListener('change', function () { validateField(name); clearFeedback(); });
    });

    // Track form start once
    var formStarted = false;
    form.addEventListener('focusin', function () {
      if (formStarted) return;
      formStarted = true;
      trackEvent('quote_form_start', 'contact_form');
    });

    function getFormData() {
      return {
        name: fields.fullName.el.value.trim(),
        mobile: fields.mobile.normalize ? fields.mobile.normalize(fields.mobile.el.value) : fields.mobile.el.value.trim(),
        service: fields.service.el.value.trim(),
        location: fields.location.el.value.trim(),
        message: fields.message.el.value.trim()
      };
    }

    function buildWhatsAppMessage(data) {
      var lines = [
        'Hello ' + CONFIG.businessName + ', I would like to request a sofa repair quote.',
        '',
        'Name: ' + data.name,
        'Mobile: ' + data.mobile,
        'Service Required: ' + data.service,
        'Location in Gurugram: ' + data.location,
        'Requirement: ' + data.message,
        '',
        'Please contact me. Thank you.'
      ];
      return lines.join('\n');
    }

    function openWhatsApp(data) {
      var text = buildWhatsAppMessage(data);
      var url = 'https://wa.me/' + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(text);
      window.open(url, '_blank', 'noopener');
    }

    function setSubmitting(isSubmitting) {
      if (!submitBtn) return;
      submitBtn.disabled = isSubmitting;
      submitBtn.style.opacity = isSubmitting ? '0.75' : '';
      submitBtn.style.cursor = isSubmitting ? 'wait' : '';
      var label = qs('.btn-submit-text', submitBtn);
      if (label) label.textContent = isSubmitting ? 'Sending...' : 'Request a Callback';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearFeedback();

      if (!validateAll()) {
        setFeedback('error', 'Please correct the highlighted fields and try again.');
        var firstInvalid = qs('.field.has-error input, .field.has-error select, .field.has-error textarea', form);
        if (firstInvalid) firstInvalid.focus({ preventScroll: false });
        return;
      }

      var data = getFormData();
      trackEvent('quote_form_submit', 'contact_form');

      // If a real form endpoint is configured, POST to it.
      if (CONFIG.formEndpoint) {
        setSubmitting(true);
        fetch(CONFIG.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name: data.name,
            mobile: data.mobile,
            service: data.service,
            location: data.location,
            message: data.message,
            source: 'Website enquiry form',
            business: CONFIG.businessName
          })
        })
        .then(function (res) {
          if (!res.ok) throw new Error('Network response was not ok');
          return res.json().catch(function () { return { ok: true }; });
        })
        .then(function () {
          setSubmitting(false);
          form.reset();
          Object.keys(fields).forEach(function (n) { showError(n, ''); });
          setFeedback('success', 'Thank you! Your enquiry has been sent. We will contact you soon.');
          trackEvent('quote_form_submit_success', 'contact_form');
        })
        .catch(function () {
          setSubmitting(false);
          setFeedback('error', 'We could not send your enquiry right now. Please call or WhatsApp us directly for a quick response.');
          trackEvent('quote_form_submit_error', 'contact_form');
        });
        return;
      }

      // No backend configured: WhatsApp fallback (honest handoff).
      setFeedback('info', 'WhatsApp will open with your enquiry details. Please press Send to complete your request.');
      openWhatsApp(data);
      // Do not reset immediately so the user can see what was sent; reset after a moment.
      setTimeout(function () {
        form.reset();
        Object.keys(fields).forEach(function (n) { showError(n, ''); });
      }, 800);
    });
  }
  /* ---------- Click tracking ---------- */
  function initTracking() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-track]');
      if (!el) return;
      var name = el.getAttribute('data-track');
      var label = el.getAttribute('data-track-label') || '';
      if (name) trackEvent(name, label);
    });
  }

  /* ---------- Footer year ---------- */
  function initFooterYear() {
    var y = qs('#footerYear');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- Init ---------- */
  function init() {
    initHeader();
    initNav();
    initSmoothLinks();
    initActiveNav();
    initTestimonials();
    initFaq();
    initForm();
    initTracking();
    initFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
