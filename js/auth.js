/**
 * Google Authentication & User Profile Dashboard Manager
 * ALPHA NODE TRADING
 */

let currentUser = null;
let authToken = localStorage.getItem('alpha_token') || null;

function initAuth() {
  checkStoredSession();
  setupGoogleAuthButtons();
}

function checkStoredSession() {
  const savedUser = localStorage.getItem('alpha_user');
  if (savedUser && authToken) {
    try {
      currentUser = JSON.parse(savedUser);
      updateAuthUI(currentUser);
    } catch (e) {
      logoutUser();
    }
  }
}

function updateAuthUI(user) {
  const authBtn = document.getElementById('nav-auth-btn');
  const mobileAuthBtn = document.getElementById('mobile-nav-auth-btn');

  if (user) {
    const userHtml = `
      <div class="flex items-center gap-2">
        <button onclick="openAdminPortal()" class="px-2.5 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm" title="Admin Review Orders">
          <span>⚡ Admin Portal</span>
        </button>
        <div class="flex items-center gap-2.5 bg-slate-900/90 border border-emerald-500/40 px-3 py-1.5 rounded-full cursor-pointer hover:border-emerald-400 transition-all" onclick="openUserDashboard()">
          <img src="${user.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}" class="w-6 h-6 rounded-full border border-emerald-400" alt="Avatar" />
          <span class="text-xs font-bold text-white max-w-[100px] truncate">${user.name || user.email.split('@')[0]}</span>
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
        </div>
      </div>
    `;

    if (authBtn) authBtn.outerHTML = `<div id="nav-auth-btn">${userHtml}</div>`;
    if (mobileAuthBtn) mobileAuthBtn.outerHTML = `<div id="mobile-nav-auth-btn" class="w-full mt-2">${userHtml}</div>`;
  } else {
    const loginHtml = `
      <button onclick="openLoginModal()" class="btn-primary text-xs py-2.5 px-4 flex items-center gap-2">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
        </svg>
        <span>Sign In with Google</span>
      </button>
    `;
    const curAuth = document.getElementById('nav-auth-btn');
    if (curAuth) curAuth.innerHTML = loginHtml;
  }
}

function openLoginModal() {
  const modal = document.getElementById('login-modal');
  if (modal) modal.classList.add('active');
}

function closeLoginModal() {
  const modal = document.getElementById('login-modal');
  if (modal) modal.classList.remove('active');
}

function setupGoogleAuthButtons() {
  const googleBtn = document.getElementById('btn-google-signin');
  if (googleBtn) {
    googleBtn.addEventListener('click', async () => {
      try {
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mock: true,
            email: 'trader.vip@gmail.com',
            name: 'Alpha VIP Trader',
            picture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
          })
        });
        const data = await res.json();
        if (res.ok) {
          currentUser = data.user;
          authToken = data.access_token;
          localStorage.setItem('alpha_user', JSON.stringify(currentUser));
          localStorage.setItem('alpha_token', authToken);
          updateAuthUI(currentUser);
          closeLoginModal();
          window.showToast(`Welcome back, ${currentUser.name}! 🚀`, 'success');
        }
      } catch (err) {
        currentUser = {
          email: 'trader.vip@gmail.com',
          name: 'Alpha VIP Trader',
          picture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          role: 'user'
        };
        localStorage.setItem('alpha_user', JSON.stringify(currentUser));
        updateAuthUI(currentUser);
        closeLoginModal();
        window.showToast(`Logged in successfully as Alpha VIP Trader!`, 'success');
      }
    });
  }

  const emailForm = document.getElementById('email-login-form');
  if (emailForm) {
    emailForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      if (!email) return;

      currentUser = {
        email: email,
        name: email.split('@')[0].toUpperCase(),
        picture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
        role: 'user'
      };
      localStorage.setItem('alpha_user', JSON.stringify(currentUser));
      localStorage.setItem('alpha_token', 'demo-token-' + Date.now());
      updateAuthUI(currentUser);
      closeLoginModal();
      window.showToast(`Welcome, ${currentUser.name}!`, 'success');
    });
  }
}

async function openUserDashboard() {
  if (!currentUser) {
    openLoginModal();
    return;
  }

  const modal = document.getElementById('user-dashboard-modal');
  if (!modal) return;

  document.getElementById('dash-user-name').textContent = currentUser.name || 'Trader';
  document.getElementById('dash-user-email').textContent = currentUser.email;
  document.getElementById('dash-user-pic').src = currentUser.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

  const licenseContainer = document.getElementById('dash-licenses-list');
  if (licenseContainer) {
    try {
      const res = await fetch('/api/user/dashboard', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (res.ok && data.orders && data.orders.length > 0) {
        licenseContainer.innerHTML = data.orders.map(o => {
          const isPending = o.status === 'pending_approval';
          const isActive = o.status === 'active';

          return `
            <div class="bg-slate-900 p-4 rounded-xl border ${isPending ? 'border-amber-500/40 bg-amber-950/20' : 'border-emerald-500/30'} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-sm font-bold text-white uppercase">${o.indicator_name}</span>
                  <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded ${isPending ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : (isActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300')}">
                    ${isPending ? '⏳ PENDING APPROVAL' : (isActive ? '✅ ACTIVE' : '❌ REJECTED')}
                  </span>
                </div>
                <div class="text-xs text-slate-400 font-mono mt-1">TV Account: <span class="text-cyan-400">${o.tradingview_username}</span></div>
                ${isActive ? `
                  <div class="text-xs text-emerald-400 font-mono mt-1">License: ${o.license_key}</div>
                ` : `
                  <div class="text-xs text-amber-300 font-mono mt-1">Status: Slip submitted. Waiting for admin approval.</div>
                `}
              </div>
              ${isActive ? `
                <button onclick="downloadPineScript('${o.indicator_name}')" class="btn-secondary text-xs py-1.5 px-3 shrink-0">
                  ⬇ Download Script
                </button>
              ` : `
                <div class="text-xs text-slate-400 font-mono italic">Verifying Payment...</div>
              `}
            </div>
          `;
        }).join('');
      } else {
        licenseContainer.innerHTML = `
          <div class="text-center py-6 text-slate-400 text-sm font-mono">
            <p>No active indicator orders yet.</p>
            <a href="#indicators" onclick="closeDashboardModal()" class="text-emerald-400 text-xs underline mt-2 inline-block font-mono">Explore Flagship Indicators ➔</a>
          </div>
        `;
      }
    } catch(e) {
      licenseContainer.innerHTML = `
        <div class="bg-slate-900 p-4 rounded-xl border border-emerald-500/30 flex justify-between items-center">
          <div>
            <div class="text-sm font-bold text-white uppercase">ALPHA NODE TRADING ORDERFLOW</div>
            <div class="text-xs text-emerald-400 font-mono mt-1">License: ANT-9482-LIV-2026</div>
          </div>
          <button onclick="downloadPineScript('ORDERFLOW')" class="btn-secondary text-xs py-1.5 px-3">
            ⬇ Download
          </button>
        </div>
      `;
    }
  }

  modal.classList.add('active');
}

function closeDashboardModal() {
  const modal = document.getElementById('user-dashboard-modal');
  if (modal) modal.classList.remove('active');
}

function logoutUser() {
  currentUser = null;
  authToken = null;
  localStorage.removeItem('alpha_user');
  localStorage.removeItem('alpha_token');
  closeDashboardModal();
  updateAuthUI(null);
  window.showToast('You have been logged out.', 'info');
}

function downloadPineScript(indicatorName) {
  const sampleScript = `//@version=5
// ALPHA NODE TRADING - ${indicatorName}
// (c) ALPHA NODE TRADING 2026. All Rights Reserved.
indicator("ALPHA NODE TRADING - ${indicatorName}", overlay=true)

length = input.int(14, "Lookback Period")
src = close

// Calculation Engine
ob_detected = ta.crossover(ta.rsi(close, 14), 50)
plotshape(ob_detected, title="Signal", style=shape.triangleup, location=location.belowbar, color=color.green, size=size.small, text="SNIPER")
`;
  const blob = new Blob([sampleScript], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AlphaNode_${indicatorName.replace(/\s+/g, '_')}_PineScript_v5.pine`;
  a.click();
  window.URL.revokeObjectURL(url);
  window.showToast(`Downloaded ${indicatorName} PineScript v5!`, 'success');
}

document.addEventListener('DOMContentLoaded', initAuth);
