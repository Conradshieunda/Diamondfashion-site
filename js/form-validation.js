// form-validation.js (contact form)
// - Validates contact form inline and shows success state.

(() => {
  function initContact() {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('contactFormStatus');
    if(!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(form);
      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      const message = form.querySelector('#message');
      let ok = true;
      if(!name.value.trim()){ showError(name,'Name is required'); ok=false; }
      if(!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)){ showError(email,'Valid email is required'); ok=false; }
      if(!message.value.trim() || message.value.trim().length < 10){ showError(message,'Message must be at least 10 characters'); ok=false; }
      if(!ok) return;
      const btn = form.querySelector('button[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending...';
      setTimeout(()=> {
        btn.disabled = false; btn.textContent = orig;
        form.style.display = 'none';
        const success = document.getElementById('formSuccess'); if(success) success.style.display='block';
        const messages = JSON.parse(localStorage.getItem('contact-messages')||'[]');
        messages.push({ name: name.value, email: email.value, message: message.value, ts: new Date().toISOString() });
        localStorage.setItem('contact-messages', JSON.stringify(messages));
        status && (status.textContent = 'Message sent — thanks!');
      },900);
    });
  }

  function showError(el,msg){ if(!el) return; el.classList.add('invalid'); let sp = el.parentNode.querySelector('.error-message'); if(!sp){ sp = document.createElement('span'); sp.className='error-message'; el.parentNode.appendChild(sp); } sp.textContent = msg; }

  function clearErrors(form){ form.querySelectorAll('.error-message').forEach(e=>e.remove()); form.querySelectorAll('.invalid').forEach(i=>i.classList.remove('invalid')); }

  document.addEventListener('DOMContentLoaded', initContact);
})();