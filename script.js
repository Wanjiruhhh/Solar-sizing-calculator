'use strict';

'use strict';

// ════════════════════════════════════════════════════════════
//  DOM READY — page init, mobile menu, scroll, contact form
// ════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', function () {

    enafriUpdateNav();

    // Mobile menu
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu       = document.getElementById('nav-menu');
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', function () {
            navMenu.classList.toggle('open');
        });
        navMenu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () { navMenu.classList.remove('open'); });
        });
    }

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            const id = this.getAttribute('href');
            if (id === '#') return;
            const target = document.querySelector(id);
            if (target) {
                e.preventDefault();
                window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
            }
        });
    });

    // Scroll animations
    const toAnimate = document.querySelectorAll(
        '.service-card,.feature-item,.benefit-item,.stat-box,.contact-item,.section-header,.about-content'
    );
    toAnimate.forEach(el => el.classList.add('animate-on-scroll'));
    const animObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) { entry.target.classList.add('visible'); animObs.unobserve(entry.target); }
        });
    }, { threshold: 0.15 });
    toAnimate.forEach(el => animObs.observe(el));

    // Active nav link on scroll
    const sections  = document.querySelectorAll('section[id]');
    const navLinks  = document.querySelectorAll('#nav-menu a');
    const secObs    = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(l => l.classList.remove('active-link'));
                const match = document.querySelector(`#nav-menu a[href="#${id}"]`);
                if (match) match.classList.add('active-link');
            }
        });
    }, { rootMargin: '-40% 0px -40% 0px' });
    sections.forEach(s => secObs.observe(s));

    // Contact form
    const submitBtn = document.querySelector('.submit-btn');
    if (submitBtn) {
        submitBtn.addEventListener('click', async function () {
            const nameEl    = document.getElementById('contact-name');
            const emailEl   = document.getElementById('contact-email');
            const messageEl = document.getElementById('contact-message');
            const name      = nameEl    ? nameEl.value.trim()    : '';
            const email     = emailEl   ? emailEl.value.trim()   : '';
            const message   = messageEl ? messageEl.value.trim() : '';

            if (!name)    { showFormMsg('Please enter your name.',          'error'); nameEl.focus();    return; }
            if (!email)   { showFormMsg('Please enter your email.',         'error'); emailEl.focus();   return; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showFormMsg('Please enter a valid email.', 'error'); emailEl.focus(); return; }
            if (!message) { showFormMsg('Please write your message.',       'error'); messageEl.focus(); return; }

            submitBtn.textContent = 'Sending...';
            submitBtn.disabled    = true;
            try {
                const res  = await fetch('/api/contact', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message })
                });
                const data = await res.json();
                showFormMsg(data.message || '✅ Message sent!', 'success');
                if (nameEl)    nameEl.value    = '';
                if (emailEl)   emailEl.value   = '';
                if (messageEl) messageEl.value = '';
            } catch { showFormMsg('❌ Could not send. Please try again.', 'error'); }
            finally   { submitBtn.textContent = 'Send Message'; submitBtn.disabled = false; }
        });
    }

    function showFormMsg(text, type) {
        let box = document.getElementById('form-feedback');
        if (!box) {
            box = document.createElement('p');
            box.id = 'form-feedback';
            box.style.cssText = 'margin-top:1rem;padding:.8rem 1rem;border-radius:8px;font-weight:600;font-size:.95rem;';
            submitBtn.parentNode.insertBefore(box, submitBtn.nextSibling);
        }
        box.style.background = type === 'success' ? '#d4edda' : '#f8d7da';
        box.style.color      = type === 'success' ? '#155724' : '#721c24';
        box.style.border     = type === 'success' ? '1px solid #c3e6cb' : '1px solid #f5c6cb';
        box.textContent = text;
        setTimeout(() => { if (box) box.remove(); }, 5000);
    }
});

// Preloader
window.addEventListener('load', function () {
    const p = document.querySelector('.preloader');
    if (p) p.classList.add('hide');
});

// Navbar shadow on scroll
window.addEventListener('scroll', function () {
    const nav = document.getElementById('navbar');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
});


// ════════════════════════════════════════════════════════════
//  USER SESSION
// ════════════════════════════════════════════════════════════

function enafriGetUser() {
    try { return JSON.parse(localStorage.getItem('enafri_user')); }
    catch { return null; }
}
function enafriSaveUser(u)  { localStorage.setItem('enafri_user', JSON.stringify(u)); }
function enafriClearUser()  { localStorage.removeItem('enafri_user'); }

function enafriUpdateNav() {
    const user     = enafriGetUser();
    const authBtns = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');
    const nameEl   = document.getElementById('user-name-display');
    const avatarEl = document.getElementById('user-avatar');

    if (!authBtns || !userMenu) return;

    if (user) {
        authBtns.style.display = 'none';
        userMenu.style.display = 'flex';
        if (nameEl)   nameEl.textContent   = user.name;
        if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
    } else {
        authBtns.style.display = 'flex';
        userMenu.style.display = 'none';
    }
}

function handleLogout() {
    enafriClearUser();
    enafriUpdateNav();
    hideMyOrders();
}


// ════════════════════════════════════════════════════════════
//  AUTH MODAL
// ════════════════════════════════════════════════════════════

function openAuthModal(tab) {
    const overlay = document.getElementById('auth-modal-overlay');
    if (overlay) {
        overlay.style.display        = 'flex';
        document.body.style.overflow = 'hidden';
        switchAuthTab(tab || 'login');
    }
}

function closeAuthModal(event) {
    if (event && event.target !== document.getElementById('auth-modal-overlay')) return;
    const overlay = document.getElementById('auth-modal-overlay');
    if (overlay) { overlay.style.display = 'none'; document.body.style.overflow = ''; }
}

function switchAuthTab(tab) {
    const lf  = document.getElementById('form-login');
    const rf  = document.getElementById('form-register');
    const tl  = document.getElementById('tab-login');
    const tr  = document.getElementById('tab-register');
    const lFb = document.getElementById('login-feedback');
    const rFb = document.getElementById('register-feedback');

    if (lFb) { lFb.style.display = 'none'; lFb.textContent = ''; }
    if (rFb) { rFb.style.display = 'none'; rFb.textContent = ''; }

    if (tab === 'login') {
        if (lf) lf.style.display = 'block';
        if (rf) rf.style.display = 'none';
        if (tl) tl.classList.add('active');
        if (tr) tr.classList.remove('active');
    } else {
        if (lf) lf.style.display = 'none';
        if (rf) rf.style.display = 'block';
        if (tl) tl.classList.remove('active');
        if (tr) tr.classList.add('active');
    }
}

function togglePassword(inputId, btn) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.type         = el.type === 'password' ? 'text' : 'password';
    btn.textContent = el.type === 'password' ? '👁' : '🙈';
}

function showAuthFeedback(id, msg, type) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent   = msg;
    el.className     = 'auth-feedback ' + type;
    el.style.display = 'block';
}

async function handleLogin() {
    const email    = (document.getElementById('login-email')    || {}).value.trim();
    const password = (document.getElementById('login-password') || {}).value;

    if (!email || !password) {
        showAuthFeedback('login-feedback', '⚠️ Please enter your email and password.', 'error');
        return;
    }

    const btn = document.querySelector('#form-login .auth-submit-btn');
    if (btn) { btn.textContent = 'Logging in…'; btn.disabled = true; }

    try {
        const res  = await fetch('/api/login', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok && data.user) {
            enafriSaveUser(data.user);
            enafriUpdateNav();
            const overlay = document.getElementById('auth-modal-overlay');
            if (overlay) { overlay.style.display = 'none'; document.body.style.overflow = ''; }
            const calc = document.getElementById('calculator');
            if (calc) calc.scrollIntoView({ behavior: 'smooth' });
        } else {
            showAuthFeedback('login-feedback', data.message || '❌ Invalid email or password.', 'error');
        }
    } catch {
        showAuthFeedback('login-feedback', '❌ Could not connect. Please try again.', 'error');
    } finally {
        if (btn) { btn.textContent = 'Login & Calculate →'; btn.disabled = false; }
    }
}

async function handleRegister() {
    const name  = (document.getElementById('reg-name')      || {}).value.trim();
    const phone = (document.getElementById('reg-phone')     || {}).value.trim();
    const email = (document.getElementById('reg-email')     || {}).value.trim();
    const pw    = (document.getElementById('reg-password')  || {}).value;
    const pw2   = (document.getElementById('reg-password2') || {}).value;

    if (!name)  { showAuthFeedback('register-feedback', '⚠️ Please enter your full name.', 'error'); return; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showAuthFeedback('register-feedback', '⚠️ Please enter a valid email address.', 'error'); return; }
    if (pw.length < 6) { showAuthFeedback('register-feedback', '⚠️ Password must be at least 6 characters.', 'error'); return; }
    if (pw !== pw2)    { showAuthFeedback('register-feedback', '⚠️ Passwords do not match.', 'error'); return; }

    const btn = document.querySelector('#form-register .auth-submit-btn');
    if (btn) { btn.textContent = 'Creating account…'; btn.disabled = true; }

    try {
        const res  = await fetch('/api/register', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ full_name: name, email, password: pw, phone })
        });
        const data = await res.json();

        if (res.ok && data.user) {
            enafriSaveUser(data.user);
            enafriUpdateNav();
            const overlay = document.getElementById('auth-modal-overlay');
            if (overlay) { overlay.style.display = 'none'; document.body.style.overflow = ''; }
        } else {
            showAuthFeedback('register-feedback', data.message || '❌ Registration failed.', 'error');
        }
    } catch {
        showAuthFeedback('register-feedback', '❌ Could not connect. Please try again.', 'error');
    } finally {
        if (btn) { btn.textContent = 'Create Account →'; btn.disabled = false; }
    }
}


// ════════════════════════════════════════════════════════════
//  SOLAR CALCULATOR
// ════════════════════════════════════════════════════════════

function calculateSolar() {
    const monthlyBill   = parseFloat(document.getElementById('monthly-bill').value);
    const roofArea      = parseFloat(document.getElementById('roof-area').value);
    const sunlightHours = parseFloat(document.getElementById('sunlight-hours').value);
    const batteryType   = (document.getElementById('battery-type')  || {}).value || 'lithium';
    const autonomyDays  = parseFloat((document.getElementById('autonomy-days') || {}).value) || 1;

    if (isNaN(monthlyBill)   || monthlyBill   <= 0) return showCalcError('Please enter a valid monthly electricity bill.');
    if (isNaN(roofArea)      || roofArea      <= 0) return showCalcError('Please enter a valid roof area.');
    if (isNaN(sunlightHours) || sunlightHours <= 0) return showCalcError('Please select your daily sunlight hours.');

    // Energy
    const kwhPerMonth   = monthlyBill / 22;
    const dailyKwh      = kwhPerMonth / 30;
    const systemKw      = dailyKwh / sunlightHours;

    // Panels
    const panelWatts    = 400;
    const panelSqFt     = 18;
    const panelsByPower = Math.ceil((systemKw * 1000) / panelWatts);
    const panelsByRoof  = Math.floor(roofArea / panelSqFt);
    const numPanels     = Math.min(panelsByPower, panelsByRoof);
    const roofLimited   = panelsByRoof < panelsByPower;
    const totalPanelKw  = (numPanels * panelWatts) / 1000;

    // Battery
    let dod, battLabel, pricePerAh;
    if (batteryType === 'lithium') { dod = 0.80; battLabel = 'Lithium LiFePO4'; pricePerAh = 200; }
    else if (batteryType === 'agm') { dod = 0.50; battLabel = 'AGM Lead-Acid';  pricePerAh = 80;  }
    else                            { dod = 0.50; battLabel = 'Gel Lead-Acid';  pricePerAh = 100; }

    const batteryKwh  = (dailyKwh * autonomyDays) / dod;
    const batteryAh   = Math.ceil((batteryKwh * 1000) / 48);
    const battUnits   = Math.ceil(batteryAh / 100);
    const totalBattAh = battUnits * 100;

    // Inverter
    const inverterSizes = [1, 1.5, 2, 3, 5, 8, 10, 15, 20];
    const inverterKva   = inverterSizes.find(s => s >= systemKw * 1.25) || 20;

    // Pricing
    const pricePerPanel       = 18000;
    const pricePerInverterKva = 12000;
    const installationFee     = 10000;
    const panelCost           = numPanels  * pricePerPanel;
    const batteryCost         = totalBattAh * pricePerAh;
    const inverterCost        = inverterKva  * pricePerInverterKva;
    const totalCost           = panelCost + batteryCost + inverterCost + installationFee;

    // Auto-save if logged in
    const user = enafriGetUser();
    if (user) {
        fetch('/api/save-calculation', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: user.id, monthlyBill, roofArea, sunlightHours,
                recommended_watts:  totalPanelKw * 1000,
                battery_capacity:   totalBattAh,
                inverter_sizewatts: inverterKva * 1000,
                number_ofpanels:    numPanels
            })
        }).catch(err => console.error('Auto-save failed:', err));
    }

    const paybackYears = ((Math.round(totalCost / monthlyBill)) / 12).toFixed(1);
    const roofWarning  = roofLimited
        ? `<div class="calc-warning">⚠️ Your roof (${roofArea} sq ft) fits max <strong>${panelsByRoof} panels</strong>. 
           Ideal system needs ${panelsByPower} — consider a larger roof area or higher-wattage panels.</div>`
        : '';

    const placeholder = document.getElementById('results-placeholder');
    const results     = document.getElementById('calculation-results');
    if (placeholder) placeholder.style.display = 'none';
    if (!results) return;

    results.style.display = 'block';
    results.innerHTML = `
        <div class="results-header">
            <div class="results-icon">⚡</div>
            <h4>Your Solar System Estimate</h4>
            <p class="results-sub">Based on a KES ${monthlyBill.toLocaleString()} monthly bill</p>
        </div>

        ${roofWarning}

        <div class="results-grid">
            <div class="result-metric">
                <span class="result-value">${numPanels}</span>
                <span class="result-label">Solar Panels</span>
                <span class="result-detail">${panelWatts}W each · ${totalPanelKw.toFixed(2)} kW total</span>
            </div>
            <div class="result-metric">
                <span class="result-value">${battUnits}</span>
                <span class="result-label">Batteries</span>
                <span class="result-detail">${battLabel} · ${totalBattAh}Ah @ 48V</span>
            </div>
            <div class="result-metric">
                <span class="result-value">${inverterKva} kVA</span>
                <span class="result-label">Inverter Size</span>
                <span class="result-detail">With 25% safety buffer</span>
            </div>
            <div class="result-metric">
                <span class="result-value">${dailyKwh.toFixed(1)} kWh</span>
                <span class="result-label">Daily Usage</span>
                <span class="result-detail">${kwhPerMonth.toFixed(0)} kWh/month</span>
            </div>
        </div>

        <div class="results-cost-section">
            <h5>💰 Cost Breakdown</h5>
            <table class="cost-table">
                <tr><td>Solar Panels (${numPanels} × ${fmt(pricePerPanel)})</td><td>${fmt(panelCost)}</td></tr>
                <tr><td>Battery Bank (${battUnits} × 100Ah ${battLabel})</td><td>${fmt(batteryCost)}</td></tr>
                <tr><td>Inverter (${inverterKva} kVA)</td><td>${fmt(inverterCost)}</td></tr>
                <tr><td>Installation &amp; Wiring</td><td>${fmt(installationFee)}</td></tr>
                <tr class="total-row"><td>TOTAL ESTIMATE</td><td>${fmt(totalCost)}</td></tr>
            </table>
        </div>

        <div class="pay-deposit-section">
            <div class="pay-deposit-top">
                <div class="pay-deposit-info">
                    <span class="pay-deposit-label">30% Deposit Required to Begin</span>
                    <span class="pay-deposit-amount">KES ${Math.round(totalCost * 0.3).toLocaleString('en-KE')}</span>
                    <span class="pay-deposit-sub">Balance of KES ${Math.round(totalCost * 0.7).toLocaleString('en-KE')} paid on installation day</span>
                </div>
                <button class="btn-pay-deposit"
                    onclick="initiateMpesaPayment(${totalCost},${numPanels},${totalBattAh},${inverterKva * 1000},${totalPanelKw * 1000})">
                    <span class="pay-btn-icon">📱</span>
                    <span class="pay-btn-text">
                        <strong>Pay Deposit via M-Pesa</strong>
                        <small>KES ${Math.round(totalCost * 0.3).toLocaleString('en-KE')} · Instant STK Push</small>
                    </span>
                    <span class="pay-btn-arrow">→</span>
                </button>
            </div>
            <div class="pay-deposit-note">
                🔒 Secure payment via Safaricom M-Pesa · You will receive a prompt on your phone
            </div>
        </div>
    `;
}

function showCalcError(msg) {
    const results     = document.getElementById('calculation-results');
    const placeholder = document.getElementById('results-placeholder');
    if (placeholder) placeholder.style.display = 'none';
    if (results) {
        results.style.display = 'block';
        results.innerHTML = `<div class="calc-warning" style="background:#fff3cd;color:#856404;border:1px solid #ffc107;">⚠️ ${msg}</div>`;
    }
}


// ════════════════════════════════════════════════════════════
//  M-PESA PAYMENT  (from calculator results)
// ════════════════════════════════════════════════════════════

async function initiateMpesaPayment(totalCost, numPanels, battery_capacity, inverter_sizewatts, recommended_watts) {
    const user = enafriGetUser();
    if (!user) { openAuthModal('login'); return; }

    const deposit = Math.round(totalCost * 0.3);
    const phone   = prompt('Enter your M-Pesa number (e.g. 0712345678):');
    if (!phone || !phone.trim()) return;

    const btn = document.querySelector('.btn-pay-deposit');
    if (btn) { btn.disabled = true; btn.querySelector('strong').textContent = 'Sending prompt…'; }

    try {
        const res  = await fetch('/api/mpesa/stk-push', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone:              phone.trim(),
                amount:             deposit,
                user_id:            user.id,
                number_ofpanels:    numPanels,
                battery_capacity,
                inverter_sizewatts,
                recommended_watts
            })
        });
        const data = await res.json();

        if (data.success) {
            if (btn) {
                btn.querySelector('strong').textContent = '✅ Check your phone!';
                btn.style.background = 'linear-gradient(135deg,#00c853,#69f0ae)';
            }
            // Go to My Orders after 2.5s so user can see their new order
            setTimeout(() => showMyOrders(), 2500);
        } else {
            if (btn) { btn.disabled = false; btn.querySelector('strong').textContent = 'Pay Deposit via M-Pesa'; }
            alert('❌ Payment failed: ' + (data.message || 'Please try again.'));
        }
    } catch {
        if (btn) { btn.disabled = false; btn.querySelector('strong').textContent = 'Pay Deposit via M-Pesa'; }
        alert('❌ Could not connect. Check your internet and try again.');
    }
}


// ════════════════════════════════════════════════════════════
//  MY ORDERS — show / hide
// ════════════════════════════════════════════════════════════

function showMyOrders() {
    // Hide all main page sections
    const mainSections = ['home', 'services', 'calculator', 'about', 'contact'];
    mainSections.forEach(id => {
        const el = document.getElementById(id) || document.querySelector('section.' + id);
        if (el) el.style.display = 'none';
    });
    document.querySelectorAll('.calc-hero,.calc-info-section,.why-choose,.features-bar')
        .forEach(el => { el.style.display = 'none'; });

    // Show My Orders
    const section = document.getElementById('my-orders-section');
    if (section) { section.style.display = 'block'; window.scrollTo({ top: 0, behavior: 'smooth' }); }

    loadOrders();
}

function hideMyOrders() {
    const section = document.getElementById('my-orders-section');
    if (section) section.style.display = 'none';

    const mainSections = ['home', 'services', 'calculator', 'about', 'contact'];
    mainSections.forEach(id => {
        const el = document.getElementById(id) || document.querySelector('section.' + id);
        if (el) el.style.display = '';
    });
    document.querySelectorAll('.calc-hero,.calc-info-section,.why-choose,.features-bar')
        .forEach(el => { el.style.display = ''; });
}


// ════════════════════════════════════════════════════════════
//  HELPERS  (used by Orders + Calculator)
// ════════════════════════════════════════════════════════════

function fmt(n) {
    return 'KES ' + Number(n || 0).toLocaleString('en-KE');
}

function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });
}

function safeEl(id)           { return document.getElementById(id); }
function normalizeStatus(s)   { return (s || '').toLowerCase(); }
function toNum(v)             { return Number(v) || 0; }

function statusInfo(s) {
    const m = {
        paid:       { cls: 'paid',       label: 'Installed'   },
        installed:  { cls: 'paid',       label: 'Installed'   },
        processing: { cls: 'processing', label: 'In Progress' },
        pending:    { cls: 'pending',    label: 'Pending'     },
        canceled:   { cls: 'canceled',   label: 'Cancelled'   },
        cancelled:  { cls: 'canceled',   label: 'Cancelled'   },
    };
    return m[s] || { cls: 'pending', label: s || 'Unknown' };
}

function accentClass(s) {
    if (s === 'paid' || s === 'installed')       return 'green';
    if (s === 'processing')                       return 'blue';
    if (s === 'canceled' || s === 'cancelled')    return 'gray';
    return '';
}

function progressInfo(s) {
    const m = {
        pending:    { pct: 10,  left: 'Awaiting Deposit',        right: 'Step 1 of 5' },
        processing: { pct: 60,  left: 'Installation In Progress', right: 'Step 4 of 5' },
        paid:       { pct: 100, left: 'Installation Complete',    right: 'All Steps Done ✓' },
        installed:  { pct: 100, left: 'Installation Complete',    right: 'All Steps Done ✓' },
        canceled:   { pct: 0,   left: 'Order Cancelled',          right: '—' },
        cancelled:  { pct: 0,   left: 'Order Cancelled',          right: '—' },
    };
    return m[s] || { pct: 0, left: '—', right: '—' };
}

function buildSteps(status) {
    const labels = ['Paid', 'Confirmed', 'Sourced', 'Delivery', 'Installed'];
    let doneUpTo = -1, activeIdx = -1;
    if (status === 'pending')                             { activeIdx = 0; }
    else if (status === 'processing')                     { doneUpTo = 2; activeIdx = 3; }
    else if (status === 'paid' || status === 'installed') { doneUpTo = 4; }

    return labels.map((lbl, i) => {
        const done   = i <= doneUpTo;
        const active = i === activeIdx && !done;
        const cls    = done ? 'done' : active ? 'active' : '';
        return `<div class="step-item ${cls}">
                    <div class="step-dot">${done ? '✓' : i + 1}</div>
                    <div class="step-label">${lbl}</div>
                </div>`;
    }).join('');
}

function deriveCosts(order) {
    const panels   = toNum(order.number_ofpanels)   * 18000;
    const battery  = toNum(order.battery_capacity)  * 200;
    const inverter = (toNum(order.inverter_sizewatts) / 1000) * 12000;
    const install  = 10000;
    return { panels, battery, inverter, install, total: panels + battery + inverter + install };
}

function applyFilter(btn, status) {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.order-card').forEach(card => {
        card.style.display = (status === 'all' || card.dataset.status === status) ? 'block' : 'none';
    });
}


// ════════════════════════════════════════════════════════════
//  RENDER ONE ORDER CARD
// ════════════════════════════════════════════════════════════

function renderCard(order) {
    const status     = normalizeStatus(order.status);
    const si         = statusInfo(status);
    const accent     = accentClass(status);
    const pi         = progressInfo(status);
    const c          = deriveCosts(order);
    const refNum     = `ENF-${String(order.order_id).padStart(5, '0')}`;
    const kw         = order.recommended_watts ? (order.recommended_watts / 1000).toFixed(1) + ' kW' : '';
    const isInstalled  = status === 'paid' || status === 'installed';
    const isProcessing = status === 'processing';
    const isPending    = status === 'pending';
    const deposit      = Math.round(c.total * 0.3);

    const specs = `
        <div class="spec-chip">☀️ <strong>${order.number_ofpanels || '—'}</strong> Panels (400W)</div>
        <div class="spec-chip">🔋 <strong>${order.battery_capacity ? order.battery_capacity + ' Ah' : '—'}</strong> Battery</div>
        <div class="spec-chip">⚡ <strong>${order.inverter_sizewatts ? (order.inverter_sizewatts / 1000) + ' kVA' : '—'}</strong> Inverter</div>`;

    const mpesaChip = order.mpesa_ref
        ? `<div class="mpesa-chip">🟢 M-Pesa · ${order.mpesa_ref} · Confirmed</div>` : '';

    let amountBlock = '';
    if (isInstalled)  amountBlock = `<div class="order-amount-label">TOTAL PAID</div>
        <div class="order-amount-value">${fmt(c.total)}</div>
        <div class="order-amount-sub">Deposit: ${fmt(deposit)} + Balance: ${fmt(c.total - deposit)}</div>`;
    else if (isProcessing) amountBlock = `<div class="order-amount-label">DEPOSIT PAID</div>
        <div class="order-amount-value">${fmt(deposit)}</div>
        <div class="order-amount-sub">Total: ${fmt(c.total)} · Balance due on installation</div>`;
    else if (isPending) amountBlock = `<div class="order-amount-label">TOTAL ESTIMATE</div>
        <div class="order-amount-value">${fmt(c.total)}</div>
        <div class="order-amount-sub">30% deposit = ${fmt(deposit)} via M-Pesa</div>`;
    else amountBlock = `<div class="order-amount-label">REFUNDED</div>
        <div class="order-amount-value" style="color:#aaa;">KES 0</div>
        <div class="order-amount-sub">Order cancelled before deposit</div>`;

    let actions = '';
    if (isInstalled)  actions = `<button class="btn-action ghost view-receipt" data-id="${order.order_id}">📄 View Receipt</button>
        <button class="btn-action primary">⭐ Rate Service</button>`;
    else if (isProcessing) actions = `<button class="btn-action ghost view-receipt" data-id="${order.order_id}">📄 View Receipt</button>
        <button class="btn-action primary">📞 Contact Team</button>`;
    else if (isPending) actions = `<button class="btn-action ghost">✕ Cancel</button>
        <button class="btn-action primary" onclick="payDeposit(${order.order_id},${c.total})">📱 Pay Deposit Now</button>`;
    else actions = `<button class="btn-action ghost">🔁 Reorder</button>`;

    return `
    <div class="order-card" data-status="${status}" data-id="${order.order_id}">
        <div class="order-card-accent ${accent}"></div>
        <div class="order-card-body">
            <div class="order-card-top">
                <div>
                    <div class="order-ref">${refNum}</div>
                    <div class="order-title">${kw} Solar System</div>
                    <div class="order-date">📅 ${formatDate(order.created_at)}</div>
                </div>
                <div class="status-badge ${si.cls}">${si.label}</div>
            </div>
            <div class="order-specs">${specs}</div>
            <div class="order-progress-wrap">
                <div class="order-progress-label">
                    <span>${pi.left}</span><span>${pi.right}</span>
                </div>
                <div class="order-progress-bar">
                    <div class="order-progress-bar-fill ${isProcessing ? 'blue' : ''}"
                         data-width="${pi.pct}%" style="width:0"></div>
                </div>
            </div>
            <div class="order-steps">${buildSteps(status)}</div>
            ${mpesaChip}
        </div>
        <div class="order-card-footer">
            <div class="order-amount-block">${amountBlock}</div>
            <div class="order-actions">${actions}</div>
        </div>
    </div>`;
}


// ════════════════════════════════════════════════════════════
//  LOAD ORDERS FROM API
// ════════════════════════════════════════════════════════════

async function loadOrders() {
    const user = enafriGetUser();
    if (!user) { openAuthModal('login'); return; }

    const loadingEl = safeEl('orders-loading');
    const errorEl   = safeEl('orders-error');
    const listEl    = safeEl('orders-list');
    const emptyEl   = safeEl('orders-empty');

    if (loadingEl) loadingEl.style.display = 'block';
    if (errorEl)   errorEl.style.display   = 'none';
    if (listEl)    listEl.style.display    = 'none';
    if (emptyEl)   emptyEl.style.display   = 'none';

    try {
        const res = await fetch(`/api/orders/${user.id}`);

        // Guard: if server returns HTML instead of JSON the route order is wrong
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json'))
            throw new Error('Server returned HTML instead of JSON — check server.js route order.');

        if (!res.ok) throw new Error(`Server error ${res.status}`);

        let orders = await res.json();
        if (!Array.isArray(orders)) orders = [];

        if (loadingEl) loadingEl.style.display = 'none';

        if (!orders.length) {
            if (emptyEl) emptyEl.style.display = 'block';
            updateSummary([]);
            return;
        }

        if (listEl) { listEl.innerHTML = orders.map(renderCard).join(''); listEl.style.display = 'flex'; }
        updateSummary(orders);

        // Receipt button listeners
        document.querySelectorAll('.view-receipt').forEach(btn => {
            btn.addEventListener('click', () => {
                const order = orders.find(o => String(o.order_id) === btn.dataset.id);
                if (order) openReceipt(order);
            });
        });

        // Animate progress bars
        requestAnimationFrame(() => {
            setTimeout(() => {
                document.querySelectorAll('.order-progress-bar-fill').forEach(bar => {
                    if (bar.dataset.width) bar.style.width = bar.dataset.width;
                });
            }, 150);
        });

    } catch (err) {
        if (loadingEl) loadingEl.style.display = 'none';
        if (errorEl)   errorEl.style.display   = 'block';
        const msgEl = safeEl('error-msg');
        if (msgEl) msgEl.textContent = '❌ ' + err.message;
        console.error('loadOrders error:', err);
    }
}


// ════════════════════════════════════════════════════════════
//  SUMMARY STRIP
// ════════════════════════════════════════════════════════════

function updateSummary(orders) {
    const isInstalled = o => ['paid', 'installed'].includes(normalizeStatus(o.status));
    const totalPaid   = orders.reduce((sum, o) => {
        const c = deriveCosts(o);
        if (isInstalled(o))                             return sum + c.total;
        if (normalizeStatus(o.status) === 'processing') return sum + Math.round(c.total * 0.3);
        return sum;
    }, 0);

    const el = safeEl('stat-total');     if (el) el.textContent = orders.length;
    const e2 = safeEl('stat-installed'); if (e2) e2.textContent = orders.filter(isInstalled).length;
    const e3 = safeEl('stat-progress'); if (e3) e3.textContent = orders.filter(o => normalizeStatus(o.status) === 'processing').length;
    const e4 = safeEl('stat-paid');
    if (e4) e4.textContent = totalPaid >= 1000 ? 'KES ' + (totalPaid / 1000).toFixed(0) + 'K' : fmt(totalPaid);
}


// ════════════════════════════════════════════════════════════
//  RECEIPT MODAL
// ════════════════════════════════════════════════════════════

function openReceipt(order) {
    const user   = enafriGetUser();
    const c      = deriveCosts(order);
    const refNum = `ENF-${String(order.order_id).padStart(5, '0')}`;
    const kw     = order.recommended_watts ? (order.recommended_watts / 1000).toFixed(1) + ' kW' : '—';
    const kva    = order.inverter_sizewatts ? (order.inverter_sizewatts / 1000) : '—';
    const si     = statusInfo(normalizeStatus(order.status));

    const set = (id, val) => { const el = safeEl(id); if (el) el.textContent = val; };

    set('modal-subtitle', `${refNum} · ${si.label}`);
    set('r-ref',    refNum);
    set('r-name',   user ? user.name  : '—');
    set('r-email',  user ? user.email : '—');
    set('r-system', `${kw} · ${order.number_ofpanels || '—'} panels · ${kva} kVA inverter`);
    set('r-date',   formatDate(order.created_at));
    set('r-panels-lbl',  `Solar Panels (${order.number_ofpanels || '—'} × KES 18,000)`);
    set('r-panels-cost', fmt(c.panels));
    set('r-batt-cost',   fmt(c.battery));
    set('r-inv-lbl',     `Inverter (${kva} kVA)`);
    set('r-inv-cost',    fmt(c.inverter));
    set('r-total',       fmt(c.total));

    const mpesaBlock = safeEl('r-mpesa-block');
    if (mpesaBlock) {
        if (order.mpesa_ref) {
            mpesaBlock.style.display = 'block';
            set('r-mpesa-ref', `Ref: ${order.mpesa_ref} · ${formatDate(order.created_at)}`);
        } else {
            mpesaBlock.style.display = 'none';
        }
    }

    const overlay = safeEl('modal-overlay');
    if (overlay) overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal(e) {
    if (e && e.target !== safeEl('modal-overlay')) return;
    const overlay = safeEl('modal-overlay');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
}


// ════════════════════════════════════════════════════════════
//  PAY DEPOSIT  (from My Orders — for pending orders)
// ════════════════════════════════════════════════════════════

async function payDeposit(orderId, totalCost) {
    const user = enafriGetUser();
    if (!user) { openAuthModal('login'); return; }

    const deposit = Math.round(totalCost * 0.3);
    const phone   = prompt(`Enter your M-Pesa number to pay ${fmt(deposit)}:\n(e.g. 0712345678)`);
    if (!phone || !phone.trim()) return;

    const card = document.querySelector(`[data-id="${orderId}"]`);
    const btn  = card ? card.querySelector('.btn-action.primary') : null;
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Sending…'; }

    try {
        const res  = await fetch('/api/mpesa/stk-push', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: phone.trim(), amount: deposit, user_id: user.id, order_id: orderId })
        });
        const data = await res.json();

        if (data.success) {
            if (btn) { btn.textContent = '✅ Check your phone!'; btn.style.background = 'linear-gradient(135deg,#00c853,#69f0ae)'; }
            setTimeout(() => loadOrders(), 3000);
        } else {
            if (btn) { btn.disabled = false; btn.textContent = '📱 Pay Deposit Now'; }
            alert('❌ ' + (data.message || 'Payment failed. Please try again.'));
        }
    } catch {
        if (btn) { btn.disabled = false; btn.textContent = '📱 Pay Deposit Now'; }
        alert('❌ Could not connect. Check your internet and try again.');
    }
}