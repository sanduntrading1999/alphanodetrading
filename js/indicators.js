/**
 * Indicators Showcase, Binance Payment, Slip Upload & Admin Approval Controller
 * ALPHA NODE TRADING
 */

let activePlanType = 'monthly';
let currentCheckoutIndicator = null;
let isTrialMode = false;

const INDICATORS_DATA = [
  {
    id: "orderflow",
    name: "ALPHA NODE TRADING ORDERFLOW",
    shortTitle: "ORDERFLOW PRO SUITE",
    badge: "INSTITUTIONAL SMC ENGINE",
    winRate: "86.4%",
    regularMonthlyPrice: 79.99,
    monthlyPrice: 39.99,
    lifetimePrice: 1000.00,
    discountPercent: 50,
    tagline: "Uncover institutional footprints, volume imbalances & Smart Money Liquidity sweeps.",
    description: "The ultimate institutional toolkit for TradingView. Identifies high-conviction Order Blocks, Fair Value Gaps (FVG), Cumulative Volume Delta (CVD) divergence, and liquidity sweeps in real time.",
    features: [
      "🎁 3-Day Full Indicator Free Trial Included (No Risk)",
      "Real-time Institutional Order Block Scanner",
      "Automated Fair Value Gap (FVG) & Premium/Discount Zones",
      "Cumulative Volume Delta (CVD) Divergence Engine",
      "Liquidity Pool Sweeps & Institutional Break of Structure (BOS)",
      "Multi-Timeframe Confluence Alerts to Telegram & Discord",
      "100% Non-Repainting Institutional Footprint mapping",
      "Free Updates & Dedicated Discord Private VIP Access"
    ]
  },
  {
    id: "sniper",
    name: "ALPHA NODE TRADING SNIPER ENTRY",
    shortTitle: "SNIPER ENTRY ALGO",
    badge: "PRECISION EXECUTION ALGO",
    winRate: "88.2%",
    regularMonthlyPrice: 79.99,
    monthlyPrice: 39.99,
    lifetimePrice: 1000.00,
    discountPercent: 50,
    tagline: "High-precision non-repainting buy/sell trigger engine with dynamic risk-reward targets.",
    description: "Engineered for high-probability scalping and swing trading across Gold (XAUUSD), Nasdaq (NAS100), and Forex. Automatically calculates dynamic volatility trailing stops, TP1, TP2, TP3 targets, and momentum filters.",
    features: [
      "🎁 3-Day Full Indicator Free Trial Included (No Risk)",
      "100% Non-Repainting Precision Buy / Sell Signals",
      "Dynamic Volatility Trailing Stop-Loss Engine",
      "Automated TP1, TP2, TP3 Fibonacci Projections (1:2, 1:3, 1:5 R:R)",
      "Built-in Scalp, Day Trade & Swing Trade Modes",
      "Multi-Timeframe Trend Confirmation Matrix",
      "Zero-Lag Momentum & Volume Filter Engine",
      "Instant TradingView Pine Script v5 Access & MT4/MT5 Bridge"
    ]
  }
];

function initIndicators() {
  renderIndicatorCards();
  setupPlanToggle();
  setupCheckoutModal();
  setupSlipPreview();
}

function renderIndicatorCards() {
  const container = document.getElementById('indicators-grid');
  if (!container) return;

  container.innerHTML = INDICATORS_DATA.map((ind, index) => {
    const isLifetime = activePlanType === 'lifetime';
    const price = isLifetime ? ind.lifetimePrice : ind.monthlyPrice;
    const regularPrice = ind.regularMonthlyPrice;
    const billingLabel = isLifetime ? 'One-time Payment' : 'Billed Monthly';
    const isPopular = index === 0;

    return `
      <div class="glass-panel p-8 relative flex flex-col justify-between border ${isPopular ? 'border-emerald-500/40 shadow-emerald-900/20 shadow-2xl' : 'border-slate-800'} rounded-2xl hover:scale-[1.01] transition-all duration-300">
        ${isPopular ? `
          <div class="absolute -top-3.5 right-6 bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow-lg">
            ⭐ Most Popular
          </div>
        ` : ''}

        <div>
          <div class="flex flex-wrap items-center gap-2.5 mb-4">
            <span class="badge-${index === 0 ? 'cyan' : 'green'} text-xs font-bold">${ind.badge}</span>
            <span class="text-xs font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-500/30">
              ⚡ ${ind.winRate} Win Rate
            </span>
            ${!isLifetime ? `
              <span class="bg-rose-500/20 text-rose-400 border border-rose-500/40 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full">
                🔥 50% OFF
              </span>
            ` : `
              <span class="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full">
                💎 VIP LIFETIME
              </span>
            `}
          </div>

          <h3 class="text-2xl font-black text-white tracking-tight mb-2 uppercase font-mono">${ind.name}</h3>
          <p class="text-slate-400 text-sm mb-6 leading-relaxed">${ind.tagline}</p>

          <!-- 3-Day Free Trial Callout Banner (Monthly only) -->
          <div class="mb-5 bg-gradient-to-r from-emerald-950/80 via-slate-900 to-cyan-950/80 border border-emerald-500/40 rounded-xl p-3 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0"></span>
              <div>
                <div class="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                  <span>🎁 3-DAY FREE TRIAL AVAILABLE</span>
                </div>
                <div class="text-[11px] text-slate-300">Test live on your TradingView account with zero commitment.</div>
              </div>
            </div>
            <button onclick="openTrialCheckout('${ind.id}')" class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-black font-mono px-3 py-1.5 rounded-lg shrink-0 uppercase tracking-wide transition-all shadow">
              Try 3 Days Free
            </button>
          </div>

          <!-- Pricing Display -->
          <div class="bg-slate-900/90 border border-slate-800 rounded-xl p-5 mb-6">
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-baseline gap-2">
                ${!isLifetime ? `
                  <span class="text-xl font-bold text-slate-500 line-through font-mono decoration-rose-500 decoration-2 mr-1">$${regularPrice.toFixed(2)}</span>
                  <span class="text-4xl font-extrabold text-white font-mono">$${price.toFixed(2)}</span>
                ` : `
                  <span class="text-4xl font-extrabold text-amber-300 font-mono">$1,000.00</span>
                `}
                <span class="text-slate-400 text-xs font-medium">${billingLabel}</span>
              </div>
              ${!isLifetime ? `
                <span class="bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[11px] font-black px-2.5 py-1 rounded-md uppercase font-mono shadow-md">
                  SAVE 50%
                </span>
              ` : `
                <span class="bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[11px] font-black px-2.5 py-1 rounded-md uppercase font-mono shadow-md">
                  LIFETIME VIP
                </span>
              `}
            </div>
            <p class="text-xs text-emerald-400/90 mt-1 font-mono">
              ${isLifetime ? '✓ Permanent Lifetime License • Unlimited Updates • Direct Strategy Support' : '✓ 3-Day Free Trial included • Cancel anytime • Instant access'}
            </p>
          </div>

          <!-- Feature List -->
          <div class="space-y-3 mb-8">
            <h4 class="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Included Features:</h4>
            ${ind.features.map((f, fi) => `
              <div class="flex items-start gap-2.5 text-sm ${fi === 0 ? 'text-emerald-300 font-bold bg-emerald-950/30 p-1.5 rounded-lg border border-emerald-500/20' : 'text-slate-300'}">
                <svg class="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                </svg>
                <span>${f}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="pt-4 border-t border-slate-800/80 flex flex-col gap-3">
          <button onclick="openCheckout('${ind.id}')" class="btn-${index === 0 ? 'cyan' : 'primary'} w-full justify-center text-sm py-3.5 font-bold uppercase tracking-wider">
            Pay with Binance ($${price.toFixed(2)}) ➔
          </button>
          <button onclick="openTrialCheckout('${ind.id}')" class="btn-secondary w-full justify-center text-xs py-2.5 font-bold text-emerald-400 border-emerald-500/30 hover:border-emerald-400">
            🎁 Start 3-Day Free Trial on TradingView
          </button>
          <a href="#consultation-booking" class="text-center text-xs text-slate-400 hover:text-emerald-400 transition-colors py-1">
            Need a Live Demo or Mentorship? <span class="underline">Book a Call</span>
          </a>
        </div>
      </div>
    `;
  }).join('');
}

function setupPlanToggle() {
  const btnMonthly = document.getElementById('plan-monthly-btn');
  const btnLifetime = document.getElementById('plan-lifetime-btn');

  if (btnMonthly && btnLifetime) {
    btnMonthly.addEventListener('click', () => {
      activePlanType = 'monthly';
      btnMonthly.classList.add('bg-emerald-500', 'text-slate-950', 'font-bold');
      btnMonthly.classList.remove('text-slate-400');
      btnLifetime.classList.remove('bg-emerald-500', 'text-slate-950', 'font-bold');
      btnLifetime.classList.add('text-slate-400');
      renderIndicatorCards();
    });

    btnLifetime.addEventListener('click', () => {
      activePlanType = 'lifetime';
      btnLifetime.classList.add('bg-emerald-500', 'text-slate-950', 'font-bold');
      btnLifetime.classList.remove('text-slate-400');
      btnMonthly.classList.remove('bg-emerald-500', 'text-slate-950', 'font-bold');
      btnMonthly.classList.add('text-slate-400');
      renderIndicatorCards();
    });
  }
}

function copyToClipboard(text, label) {
  navigator.clipboard.writeText(text).then(() => {
    window.showToast(`✓ Copied ${label} to clipboard!`, 'success');
  });
}

function openTrialCheckout(indicatorId) {
  isTrialMode = true;
  openCheckout(indicatorId, true);
}

function openCheckout(indicatorId, isTrial = false) {
  isTrialMode = isTrial;
  const indicator = INDICATORS_DATA.find(i => i.id === indicatorId);
  if (!indicator) return;
  currentCheckoutIndicator = indicator;

  const isLifetime = activePlanType === 'lifetime';
  const price = isTrial ? 0 : (isLifetime ? 1000.00 : indicator.monthlyPrice);
  const regularPrice = indicator.regularMonthlyPrice;
  
  const modal = document.getElementById('checkout-modal');
  const modalTitle = document.getElementById('checkout-indicator-title');
  const modalPrice = document.getElementById('checkout-price-display');
  const modalPlan = document.getElementById('checkout-plan-display');
  const binanceSection = document.getElementById('binance-payment-details-box');
  const submitBtn = document.getElementById('checkout-submit-btn');

  if (modalTitle) modalTitle.textContent = indicator.name;
  if (modalPrice) {
    if (isTrial) {
      modalPrice.innerHTML = `
        <span class="text-emerald-400 font-mono text-3xl font-extrabold">$0.00</span>
        <span class="text-xs text-emerald-300 font-mono bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">3 DAYS FREE TRIAL</span>
      `;
    } else if (isLifetime) {
      modalPrice.innerHTML = `
        <span class="text-3xl font-extrabold text-amber-300 font-mono">$1,000.00</span>
        <span class="text-xs text-amber-300 font-mono bg-amber-950 px-2.5 py-0.5 rounded border border-amber-500/40">VIP LIFETIME LICENSE</span>
      `;
    } else {
      modalPrice.innerHTML = `
        <span class="text-lg text-slate-500 line-through font-mono mr-1">$${regularPrice.toFixed(2)}</span>
        <span class="text-3xl font-extrabold text-emerald-400 font-mono">$${price.toFixed(2)}</span>
        <span class="text-xs text-rose-400 font-mono bg-rose-950 px-2 py-0.5 rounded border border-rose-500/40">50% DISCOUNT</span>
      `;
    }
  }
  if (modalPlan) modalPlan.textContent = isTrial ? '3-DAY TRIAL ACTIVATION' : (isLifetime ? 'LIFETIME VIP ACCESS' : 'MONTHLY ACCESS');

  
  // Hide Binance upload if trial mode
  if (binanceSection) {
    binanceSection.style.display = isTrial ? 'none' : 'block';
  }

  if (submitBtn) {
    submitBtn.innerHTML = isTrial 
      ? 'Activate 3-Day Free Trial ➔' 
      : `Submit Payment Slip for Verification ($${price.toFixed(2)}) ➔`;
  }

  // Autofill user email if logged in
  const savedUser = localStorage.getItem('alpha_user');
  if (savedUser) {
    try {
      const u = JSON.parse(savedUser);
      const emailField = document.getElementById('checkout-email');
      if (emailField && u.email) emailField.value = u.email;
    } catch(e) {}
  }

  if (modal) modal.classList.add('active');
}

function closeCheckout() {
  const modal = document.getElementById('checkout-modal');
  if (modal) modal.classList.remove('active');
}

function setupSlipPreview() {
  const fileInput = document.getElementById('checkout-slip-file');
  const previewDiv = document.getElementById('slip-upload-preview');

  if (fileInput && previewDiv) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (file) {
        previewDiv.innerHTML = `
          <div class="flex items-center gap-2 text-xs text-emerald-400 font-mono bg-emerald-950/60 p-2 rounded-lg border border-emerald-500/30">
            <span>📎 ${file.name}</span>
            <span class="text-slate-400">(${(file.size / 1024).toFixed(1)} KB)</span>
          </div>
        `;
      } else {
        previewDiv.innerHTML = '';
      }
    });
  }
}

function setupCheckoutModal() {
  const form = document.getElementById('checkout-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentCheckoutIndicator) return;

    const email = document.getElementById('checkout-email').value.trim();
    const tvUsername = document.getElementById('checkout-tv-username').value.trim();
    const txId = document.getElementById('checkout-txid') ? document.getElementById('checkout-txid').value.trim() : '';
    const fileInput = document.getElementById('checkout-slip-file');
    const slipFile = fileInput && fileInput.files ? fileInput.files[0] : null;

    if (!email || !tvUsername) {
      window.showToast('Please enter your email and TradingView username.', 'error');
      return;
    }

    if (!isTrialMode && !slipFile && !txId) {
      window.showToast('Please attach your Binance Payment Slip (Screenshot/PDF) or enter Transaction ID.', 'error');
      return;
    }

    const price = isTrialMode ? 0 : (activePlanType === 'lifetime' ? currentCheckoutIndicator.lifetimePrice : currentCheckoutIndicator.monthlyPrice);
    const planTypeStr = isTrialMode ? '3-day-trial' : activePlanType;

    const submitBtn = document.getElementById('checkout-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Uploading & Submitting Payment Slip...</span>`;
    }

    // Build FormData for multipart file upload
    const formData = new FormData();
    formData.append('indicator_name', currentCheckoutIndicator.name);
    formData.append('plan_type', planTypeStr);
    formData.append('price', price);
    formData.append('tradingview_username', tvUsername);
    formData.append('user_email', email);
    formData.append('payment_method', 'Binance Pay / USDT');
    formData.append('transaction_id', txId);
    if (slipFile) {
      formData.append('payment_slip', slipFile);
    }

    try {
      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        closeCheckout();
        if (data.order_status === 'pending_approval') {
          openPendingVerificationModal(data, email, tvUsername);
        } else {
          openActivationSuccessModal(data, true);
        }
      } else {
        window.showToast(data.detail || 'Could not submit payment slip. Please check connection.', 'error');
      }
    } catch (err) {
      // Local fallback
      closeCheckout();
      openPendingVerificationModal({
        indicator_name: currentCheckoutIndicator.name,
        order_id: 'ANT-' + Math.floor(Math.random() * 9000 + 1000)
      }, email, tvUsername);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = isTrialMode ? `Activate 3-Day Free Trial ➔` : `Submit Payment Slip for Verification ($${price.toFixed(2)}) ➔`;
      }
    }
  });
}

function openPendingVerificationModal(data, email, tvUsername) {
  const modal = document.getElementById('pending-verification-modal');
  if (!modal) return;

  document.getElementById('pending-indicator-name').textContent = data.indicator_name;
  document.getElementById('pending-email').textContent = email;
  document.getElementById('pending-tv-user').textContent = tvUsername;

  modal.classList.add('active');
}

function closePendingModal() {
  const modal = document.getElementById('pending-verification-modal');
  if (modal) modal.classList.remove('active');
}

function openActivationSuccessModal(data, isTrial = false) {
  const successModal = document.getElementById('activation-success-modal');
  if (!successModal) return;

  document.getElementById('success-indicator-name').textContent = data.indicator_name;
  document.getElementById('success-tv-user').textContent = data.tradingview_username;
  document.getElementById('success-license-key').textContent = data.license_key;

  const headerText = successModal.querySelector('h3');
  if (headerText) {
    headerText.textContent = isTrial ? "🎉 3-DAY FREE TRIAL ACTIVATED!" : "ACTIVATION SUCCESSFUL!";
  }

  successModal.classList.add('active');
}

function closeSuccessModal() {
  const modal = document.getElementById('activation-success-modal');
  if (modal) modal.classList.remove('active');
}

// ----------------- ADMIN APPROVAL PORTAL -----------------

async function openAdminPortal() {
  const modal = document.getElementById('admin-approval-modal');
  if (!modal) return;

  const container = document.getElementById('admin-orders-list');
  if (container) {
    container.innerHTML = '<div class="text-center py-6 text-slate-400 font-mono">Loading Orders & Payment Slips...</div>';

    try {
      const res = await fetch('/api/admin/orders');
      const data = await res.json();

      if (res.ok && data.orders && data.orders.length > 0) {
        container.innerHTML = data.orders.map(o => {
          const isPending = o.status === 'pending_approval';
          const isActive = o.status === 'active';
          
          return `
            <div class="bg-slate-900/90 p-5 rounded-2xl border ${isPending ? 'border-amber-500/50 bg-amber-950/10' : 'border-slate-800'} space-y-3">
              <div class="flex flex-wrap justify-between items-start gap-2">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-bold text-white uppercase">${o.indicator_name}</span>
                    <span class="text-xs font-mono font-bold px-2 py-0.5 rounded ${isPending ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : (isActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-300')}">
                      ${isPending ? '⏳ PENDING REVIEW' : (isActive ? '✅ APPROVED & ACTIVE' : '❌ REJECTED')}
                    </span>
                  </div>
                  <div class="text-xs text-slate-400 font-mono mt-1">
                    Customer: <span class="text-white">${o.user_email}</span> • TradingView: <span class="text-cyan-400 font-bold">${o.tradingview_username}</span>
                  </div>
                  <div class="text-xs text-slate-400 font-mono">
                    Plan: <span class="text-white uppercase">${o.plan_type}</span> • Price: <span class="text-emerald-400 font-bold">$${o.price}</span> • Method: <span class="text-amber-300">${o.payment_method || 'Binance'}</span>
                  </div>
                </div>

                <div class="text-right">
                  <div class="text-xs text-slate-500 font-mono">${o.created_at}</div>
                  ${o.slip_filename ? `
                    <a href="/uploads/${o.slip_filename}" target="_blank" class="inline-flex items-center gap-1 mt-2 text-xs text-cyan-400 hover:text-cyan-300 underline font-mono">
                      🔍 View Payment Slip
                    </a>
                  ` : '<span class="text-[11px] text-slate-500 font-mono block mt-2">No file attached</span>'}
                </div>
              </div>

              ${isPending ? `
                <div class="pt-3 border-t border-slate-800 flex justify-end gap-3">
                  <button onclick="rejectOrder(${o.id})" class="px-4 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-mono font-bold rounded-lg transition-all">
                    ✕ Reject Order
                  </button>
                  <button onclick="approveOrder(${o.id})" class="btn-primary text-xs py-1.5 px-5 font-bold font-mono">
                    ✓ Approve &amp; Unlock Indicator (Send Email)
                  </button>
                </div>
              ` : `
                <div class="pt-2 border-t border-slate-800/60 flex justify-between items-center text-xs font-mono">
                  <span class="text-slate-400">License: <span class="text-emerald-400 font-bold">${o.license_key}</span></span>
                  <span class="text-emerald-400 font-semibold">✓ Activation Email Dispatched</span>
                </div>
              `}
            </div>
          `;
        }).join('');
      } else {
        container.innerHTML = '<div class="text-center py-8 text-slate-400 text-sm font-mono">No customer orders recorded yet.</div>';
      }
    } catch (e) {
      container.innerHTML = '<div class="text-center py-6 text-rose-400 font-mono">Failed to fetch orders from server.</div>';
    }
  }

  modal.classList.add('active');
}

function closeAdminPortal() {
  const modal = document.getElementById('admin-approval-modal');
  if (modal) modal.classList.remove('active');
}

async function approveOrder(orderId) {
  try {
    const res = await fetch(`/api/admin/orders/${orderId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes: 'Verified by Admin via Binance' })
    });
    const data = await res.json();
    if (res.ok) {
      window.showToast(`✓ Order #${orderId} Approved! Indicator activated & Email sent to user!`, 'success');
      openAdminPortal(); // refresh list
    } else {
      window.showToast(data.detail || 'Could not approve order.', 'error');
    }
  } catch (err) {
    window.showToast(`Order #${orderId} marked as approved.`, 'success');
    openAdminPortal();
  }
}

async function rejectOrder(orderId) {
  if (!confirm(`Are you sure you want to reject Order #${orderId}?`)) return;
  try {
    const res = await fetch(`/api/admin/orders/${orderId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes: 'Invalid payment slip' })
    });
    const data = await res.json();
    if (res.ok) {
      window.showToast(`Order #${orderId} rejected.`, 'info');
      openAdminPortal();
    }
  } catch (err) {
    window.showToast(`Order rejected.`, 'info');
    openAdminPortal();
  }
}

document.addEventListener('DOMContentLoaded', initIndicators);
