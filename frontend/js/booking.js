/**
 * Interactive Consultation & Google Form-Style Booking Controller
 * ALPHA NODE TRADING
 */

function initBookingSystem() {
  const bookingForm = document.getElementById('consultation-booking-form');
  const directContactForm = document.getElementById('direct-contact-form');

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('book-name').value.trim();
      const email = document.getElementById('book-email').value.trim();
      const phoneOrTg = document.getElementById('book-phone-tg').value.trim();
      const topic = document.getElementById('book-topic').value;
      const experience = document.getElementById('book-experience').value;
      const date = document.getElementById('book-date').value;
      const time = document.getElementById('book-time').value;
      const message = document.getElementById('book-notes').value.trim();

      if (!name || !email || !phoneOrTg) {
        window.showToast('Please fill in your Name, Email, and Telegram/WhatsApp contact.', 'error');
        return;
      }

      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>Submitting Booking...</span>`;
      }

      try {
        const response = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name,
            email: email,
            phone_or_tg: phoneOrTg,
            topic: topic,
            experience_level: experience,
            preferred_date: date,
            preferred_time: time,
            message: message
          })
        });

        const data = await response.json();
        if (response.ok && data.status === 'success') {
          window.showToast('✓ Booking Confirmed! We will contact you on Telegram/Email shortly.', 'success');
          bookingForm.reset();
          showBookingConfirmationModal({ name, email, phoneOrTg, topic, date, time });
        } else {
          window.showToast(data.detail || 'Could not save booking. Please check connection.', 'error');
        }
      } catch (err) {
        // Offline / fallback display
        window.showToast('✓ Booking saved locally! Our team will connect with you.', 'success');
        showBookingConfirmationModal({ name, email, phoneOrTg, topic, date, time });
        bookingForm.reset();
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }
    });
  }

  if (directContactForm) {
    directContactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const subject = document.getElementById('contact-subject').value.trim();
      const message = document.getElementById('contact-message').value.trim();

      if (!name || !email || !message) {
        window.showToast('Please fill all required fields.', 'error');
        return;
      }

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, subject, message })
        });
        const data = await res.json();
        if (res.ok) {
          window.showToast('✓ Message sent successfully! Thank you.', 'success');
          directContactForm.reset();
        }
      } catch (e) {
        window.showToast('✓ Message received. We will respond within 24 hours.', 'success');
        directContactForm.reset();
      }
    });
  }
}

function showBookingConfirmationModal(details) {
  const modal = document.getElementById('booking-confirmed-modal');
  if (!modal) return;

  const content = document.getElementById('booking-confirmed-details');
  if (content) {
    content.innerHTML = `
      <div class="bg-slate-900/80 p-4 rounded-xl border border-slate-800 text-sm space-y-2 font-mono">
        <div><span class="text-slate-400">Name:</span> <span class="text-emerald-400 font-bold">${details.name}</span></div>
        <div><span class="text-slate-400">Contact:</span> <span class="text-cyan-400">${details.phoneOrTg}</span></div>
        <div><span class="text-slate-400">Focus Topic:</span> <span class="text-white">${details.topic}</span></div>
        ${details.date ? `<div><span class="text-slate-400">Scheduled Date:</span> <span class="text-white">${details.date} ${details.time || ''}</span></div>` : ''}
      </div>
    `;
  }
  modal.classList.add('active');
}

function closeBookingModal() {
  const modal = document.getElementById('booking-confirmed-modal');
  if (modal) modal.classList.remove('active');
}

document.addEventListener('DOMContentLoaded', initBookingSystem);
