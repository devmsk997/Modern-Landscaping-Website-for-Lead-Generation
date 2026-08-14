(function () {
  'use strict';

  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      const open = header.classList.toggle('nav-active');
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('nav-active');
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  window.dataLayer = window.dataLayer || [];
  function track(eventName, params) {
    const payload = Object.assign({ event: eventName }, params || {});
    window.dataLayer.push(payload);
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params || {});
    }
  }

  document.querySelectorAll('[data-track]').forEach(function (element) {
    element.addEventListener('click', function () {
      track(element.getAttribute('data-track'), {
        link_text: (element.textContent || '').trim().slice(0, 80),
        link_url: element.getAttribute('href') || ''
      });
    });
  });

  const quoteForm = document.querySelector('[data-quote-form]');
  let formStarted = false;
  if (quoteForm) {
    quoteForm.addEventListener('focusin', function () {
      if (!formStarted) {
        formStarted = true;
        track('quote_form_start', { form_name: 'website_quote' });
      }
    });

    const urlParams = new URLSearchParams(window.location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(function (key) {
      const incoming = urlParams.get(key);
      if (incoming) {
        try { sessionStorage.setItem('dawson_' + key, incoming.slice(0, 180)); } catch (e) {}
      }
      let value = incoming || '';
      if (!value) {
        try { value = sessionStorage.getItem('dawson_' + key) || ''; } catch (e) {}
      }
      const field = quoteForm.querySelector('[name="' + key + '"]');
      if (field) field.value = value;
    });
    const landing = quoteForm.querySelector('[name="landing_page"]');
    if (landing) landing.value = window.location.href.slice(0, 500);

    if (quoteForm.hasAttribute('data-preview-form')) {
      quoteForm.addEventListener('submit', function (event) {
        event.preventDefault();
        track('generate_lead', { method: 'preview_quote_form' });
        const message = document.querySelector('.demo-success');
        if (message) message.style.display = 'block';
        quoteForm.reset();
      });
    }
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('quote') === 'sent') {
    track('generate_lead', { method: 'website_quote_form' });
  }
})();
