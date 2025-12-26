// payment.js
// - Handles payment method selection, mpesa conversion, PayPal link update, and simulated processing.

(() => {
  function qs(id){ return document.getElementById(id); }

  function init(){
    bindPaymentOptions();
    bindMpesa();
    document.addEventListener('cart:updated', updatePaypalLink);
    updatePaypalLink();
  }

  function bindPaymentOptions(){
    document.querySelectorAll('.payment-option').forEach(el=>{
      el.addEventListener('click', ()=> selectPayment(el.dataset.method));
    });
    const stored = localStorage.getItem('selectedPaymentMethod') || 'card';
    selectPayment(stored);
  }

  function selectPayment(method){
    // Update payment option selection
    document.querySelectorAll('.payment-option').forEach(el => {
      el.classList.toggle('selected', el.dataset.method === method);
      el.setAttribute('aria-selected', el.dataset.method === method ? 'true' : 'false');
    });
    
    // Hide all payment details
    document.querySelectorAll('.payment-details').forEach(el => {
      el.classList.remove('active');
      el.style.display = 'none';
    });
    
    // Show only the selected payment method details
    if(method === 'card'){ 
      const cardDetails = qs('cardDetails');
      if(cardDetails) {
        cardDetails.classList.add('active');
        cardDetails.style.display = 'block';
      }
    }
    else if(method === 'paypal'){ 
      const paypalDetails = qs('paypalDetails');
      if(paypalDetails) {
        paypalDetails.classList.add('active');
        paypalDetails.style.display = 'block';
      }
    }
    else if(method === 'mpesa'){ 
      const mpesaDetails = qs('mpesaDetails');
      if(mpesaDetails) {
        mpesaDetails.classList.add('active');
        mpesaDetails.style.display = 'block';
      }
    }
    
    localStorage.setItem('selectedPaymentMethod', method);
    updateCompleteButtonText(method);
  }

  function updateCompleteButtonText(method){
    const btn = qs('completeOrderBtn');
    if(!btn) return;
    if(method==='paypal') btn.textContent='Proceed to PayPal';
    else if(method==='mpesa') btn.textContent='Complete with M-Pesa';
    else btn.textContent='Complete Order Securely';
  }

  function bindMpesa(){
    const btn = qs('mpesaRequestBtn');
    if(!btn) return;
    btn.addEventListener('click', () => {
      const phone = (qs('mpesaPhone')||{}).value || '';
      const phoneClean = phone.replace(/\s/g,'');
      const valid = /^(07\d{8}|2547\d{8}|\+2547\d{8})$/.test(phoneClean);
      if(!valid){ 
        window.showNotification && window.showNotification('Enter valid Safaricom number (07XXXXXXXX)','error'); 
        return; 
      }
      btn.disabled = true; 
      btn.textContent='Sending...';
      
      setTimeout(()=>{ 
        const ref = 'DF'+Date.now().toString().slice(-6); 
        if(qs('orderRef')) qs('orderRef').textContent = ref; 
        if(qs('mpesaInstructions')) qs('mpesaInstructions').style.display='block'; 
        window.showNotification && window.showNotification('M-Pesa request sent','success'); 
        btn.disabled=false; 
        btn.textContent='Request Payment'; 
      },1200);
    });
  }

  function updatePaypalLink(){
    const link = qs('paypalLink'), grand = qs('grandTotal');
    if(!link || !grand) return;
    const amount = (grand.textContent||'').replace('$','').trim() || '0.00';
    link.href = `https://www.paypal.com/donate/?hosted_button_id=FY56NAARMPLJ2?amount=${encodeURIComponent(amount)}`;
  }

  function onCheckoutProcess(){
    const method = localStorage.getItem('selectedPaymentMethod') || 'card';
    
    if(method === 'card'){ 
      if(!validateCard()){ 
        window.showNotification && window.showNotification('Please complete all card fields','error'); 
        return; 
      } 
      processOrder(method); 
    }
    else if(method === 'mpesa'){ 
      processOrder(method); 
    }
    else if(method === 'paypal'){ 
      const link = qs('paypalLink'); 
      if(link) window.location.href = link.href; 
    }
  }

  function validateCard(){
    const num = (qs('cardNumber')||{}).value || '';
    const exp = (qs('expiryDate')||{}).value || '';
    const cvv = (qs('cvv')||{}).value || '';
    const name = (qs('cardName')||{}).value || '';
    
    // Clear previous errors
    clearCardErrors();
    
    let valid = true;
    
    if(num.replace(/\s/g,'').length < 15) {
      showFieldError('cardNumber', 'Enter a valid card number');
      valid = false;
    }
    if(!/^\d{2}\/\d{2}$/.test(exp)) {
      showFieldError('expiryDate', 'Format: MM/YY');
      valid = false;
    }
    if(cvv.length < 3) {
      showFieldError('cvv', 'Enter CVV (3-4 digits)');
      valid = false;
    }
    if(!name.trim()) {
      showFieldError('cardName', 'Enter name on card');
      valid = false;
    }
    
    return valid;
  }

  function showFieldError(fieldId, message) {
    const field = qs(fieldId);
    if (!field) return;
    
    field.classList.add('invalid');
    let errorEl = field.nextElementSibling;
    if (!errorEl || !errorEl.classList.contains('error-message')) {
      errorEl = document.createElement('span');
      errorEl.className = 'error-message';
      field.parentNode.insertBefore(errorEl, field.nextSibling);
    }
    errorEl.textContent = message;
  }

  function clearCardErrors() {
    const fields = ['cardNumber', 'expiryDate', 'cvv', 'cardName'];
    fields.forEach(fieldId => {
      const field = qs(fieldId);
      if (field) {
        field.classList.remove('invalid');
        const errorEl = field.nextElementSibling;
        if (errorEl && errorEl.classList.contains('error-message')) {
          errorEl.remove();
        }
      }
    });
  }

  function processOrder(method){
    const btn = qs('completeOrderBtn'); 
    if(btn){ 
      btn.disabled=true; 
      btn.textContent='Processing...'; 
    }
    
    window.showNotification && window.showNotification('Processing order...','info');
    
    setTimeout(()=>{
      if(method==='mpesa') {
        window.showNotification && window.showNotification('M-Pesa payment confirmed. Order placed.','success');
      }
      else if(method==='card') {
        window.showNotification && window.showNotification('Card payment processed. Order confirmed.','success');
      }
      else {
        window.showNotification && window.showNotification('Payment processed. Order confirmed.','success');
      }
      
      localStorage.removeItem('diamondfashion-cart');
      document.querySelectorAll('.cart-count').forEach(el=>{ 
        el.textContent='0'; 
        el.style.display='none'; 
      });
      
      const form = qs('checkoutForm'), empty = qs('emptyCartMessage');
      if(form) form.reset(), form.style.display='none';
      if(empty) empty.style.display='block';
      
      if(btn){ 
        btn.disabled=false; 
        btn.textContent='Complete Order Securely'; 
      }
      
      document.dispatchEvent(new Event('cart:updated'));
    },1500);
  }

  document.addEventListener('DOMContentLoaded', () => {
    init();
    const checkoutForm = qs('checkoutForm');
    checkoutForm && checkoutForm.addEventListener('submit', (e) => { 
      e.preventDefault(); 
      onCheckoutProcess(); 
    });
    document.addEventListener('cart:updated', updatePaypalLink);
  });
})();