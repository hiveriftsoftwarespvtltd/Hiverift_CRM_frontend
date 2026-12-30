(function () {
  if (window.__HIVERIFT_LIVE_INTEL_LOADED__) return;
  window.__HIVERIFT_LIVE_INTEL_LOADED__ = true;

  var IS_LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var API_BASE = IS_LOCAL
    ? 'http://localhost:5000/api/v1'
    : 'https://api.hiveriftdesk.online/api/v1';
  var TRACK_URL = API_BASE + '/telegram-intel/track';
  var SESSION_KEY = 'hr_live_intel_sid';

  function getSessionId() {
    var sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = 'sid_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  }

  function getToken() {
    return localStorage.getItem('hiverift_token') || '';
  }

  function parseJwtRole(token) {
    try {
      if (!token) return '';
      var parts = token.split('.');
      if (parts.length !== 3) return '';
      var payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload.exp && (Date.now() / 1000) >= Number(payload.exp)) return '';
      return String(payload.role || '').toLowerCase();
    } catch (e) {
      return '';
    }
  }

  function isPublicPage(pathname) {
    var p = (pathname || location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
    return p === '/' || p === '/login' || p === '/signin' || p.indexOf('/proposals/view') === 0;
  }

  function inferModuleFromPath(pathname) {
    var p = (pathname || '/').toLowerCase();
    if (p.indexOf('/leads') === 0) return 'leads';
    if (p.indexOf('/dashboard') === 0 || p === '/') return 'dashboard';
    if (p.indexOf('/quotations') === 0) return 'quotations';
    if (p.indexOf('/deals') === 0) return 'deals';
    if (p.indexOf('/reports') === 0) return 'reports';
    if (p.indexOf('/settings') === 0) return 'settings';
    if (p.indexOf('/employees') === 0 || p.indexOf('/users') === 0) return 'employees';
    if (p.indexOf('/calling') === 0) return 'calling';
    if (p.indexOf('/whatsapp') === 0) return 'whatsapp';
    if (p.indexOf('/followups') === 0) return 'followups';
    var seg = p.split('/').filter(Boolean)[0];
    return seg || 'crm';
  }

  var lastTrackedKey = '';
  var lastTrackedAt = 0;

  function sendTrack(payload) {
    var token = getToken();
    if (!token) return;
    var key =
      (payload.eventType || '') + '|' +
      (payload.module || '') + '|' +
      (payload.tabName || '') + '|' +
      (payload.route || '') + '|' +
      (payload.leadId || '');
    var now = Date.now();
    if (key === lastTrackedKey && now - lastTrackedAt < 2500) return;
    lastTrackedKey = key;
    lastTrackedAt = now;

    try {
      fetch(TRACK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token,
        },
        body: JSON.stringify({
          eventType: payload.eventType || 'nav_tab_opened',
          module: payload.module || inferModuleFromPath(location.pathname),
          tabName: payload.tabName || undefined,
          leadId: payload.leadId || undefined,
          route: payload.route || (location.pathname + location.search),
          sessionId: getSessionId(),
        }),
        keepalive: true,
      }).catch(function () {});
    } catch (e) {}
  }

  // 1. Instrument SPA route transitions
  function onRouteChange() {
    var path = location.pathname;
    ensureWidgetVisibility();
    if (isPublicPage(path)) return;
    var mod = inferModuleFromPath(path);
    var leadMatch = path.match(/\/leads\/([A-Za-z0-9_-]+)/i);
    if (leadMatch) {
      sendTrack({ eventType: 'nav_lead_opened', module: 'leads', tabName: 'lead_detail', leadId: leadMatch[1], route: path });
    } else {
      sendTrack({ eventType: 'nav_tab_opened', module: mod, tabName: mod, route: path });
    }
  }

  var origPush = history.pushState;
  history.pushState = function () {
    var res = origPush.apply(this, arguments);
    setTimeout(onRouteChange, 50);
    return res;
  };
  var origReplace = history.replaceState;
  history.replaceState = function () {
    var res = origReplace.apply(this, arguments);
    setTimeout(onRouteChange, 50);
    return res;
  };
  window.addEventListener('popstate', function () { setTimeout(onRouteChange, 50); });

  // 2. Instrument meaningful CRM tab clicks (never inputs/passwords/keystrokes)
  var MONITORED_TABS = {
    'dashboard': 'dashboard',
    'leads': 'leads',
    'all leads': 'leads',
    'interested': 'interested',
    'contacted': 'contacted',
    'not connected': 'not_connected',
    'not picked': 'not_picked',
    'follow-ups': 'followups',
    'followups': 'followups',
    'quotation': 'quotation',
    'quotations': 'quotation',
    'won': 'won',
    'lost': 'lost',
    'employees': 'employees',
    'reports': 'reports',
    'settings': 'settings',
  };

  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    if (e.target.closest('#hr-intel-root')) return;
    var el = e.target.closest('button, a, [role="tab"]');
    if (!el) return;
    var rawText = (el.innerText || '').trim().toLowerCase().replace(/\s*\(\d+\)\s*$/, '').replace(/\s+\d+$/, '');
    if (MONITORED_TABS[rawText]) {
      sendTrack({
        eventType: 'nav_tab_opened',
        module: inferModuleFromPath(location.pathname),
        tabName: MONITORED_TABS[rawText],
        route: location.pathname,
      });
    }
  }, true);

  // 3. Admin / Management Live Intelligence & Telegram Bot Drawer
  var ALL_EVENTS = [
    'lead_created', 'lead_edited', 'lead_status_changed', 'lead_assigned', 'lead_reassigned',
    'lead_sla_reassigned', 'lead_deleted', 'lead_imported', 'followup_created', 'followup_completed',
    'followup_due', 'remark_added', 'call_outcome_recorded', 'whatsapp_sent', 'email_sent',
    'quotation_created', 'quotation_updated', 'quotation_approval_pending', 'quotation_approved',
    'quotation_rejected', 'quotation_accepted', 'invoice_created', 'invoice_updated',
    'invoice_payment_received', 'payment_recorded', 'deal_won', 'deal_lost',
    'meeting_scheduled', 'nav_tab_opened', 'nav_lead_opened', 'employee_action',
  ];

  async function apiFetch(path, opts) {
    var token = getToken();
    var res = await fetch(API_BASE + path, Object.assign({
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
      },
    }, opts || {}));
    var data = await res.json();
    if (!res.ok) {
      throw new Error((data && data.message) || ('HTTP ' + res.status));
    }
    return data;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function extractPayload(res) {
    if (!res) return {};
    if (res.data && res.data.data !== undefined) return res.data.data;
    if (res.data !== undefined) return res.data;
    return res;
  }

  var rootEl = null;
  var fabWrapEl = null;
  var backdropEl = null;
  var drawerEl = null;
  var activeTab = 'overview';
  var feedFilters = { from: '', to: '', eventType: 'all', module: 'all', leadId: '' };
  var FAB_POS_KEY = 'hr_live_intel_fab_pos';

  function ensureWidgetVisibility() {
    var token = getToken();
    var role = parseJwtRole(token);
    var allowed =
      !isPublicPage() &&
      Boolean(token) &&
      (role === 'admin' || role === 'management' || role === 'super_admin' || role === 'superadmin');
    if (!allowed) {
      if (rootEl) rootEl.style.display = 'none';
      if (backdropEl) backdropEl.style.display = 'none';
      if (drawerEl) drawerEl.style.display = 'none';
      return;
    }
    if (!rootEl) mountWidget();
    rootEl.style.display = 'block';
  }

  function clampFabPos(left, top) {
    var pad = 10;
    var size = 46;
    var maxL = Math.max(pad, window.innerWidth - size - pad);
    var maxT = Math.max(pad, window.innerHeight - size - pad);
    return {
      left: Math.min(maxL, Math.max(pad, left)),
      top: Math.min(maxT, Math.max(pad, top)),
    };
  }

  function applyFabPos(left, top) {
    if (!fabWrapEl) return;
    var p = clampFabPos(left, top);
    fabWrapEl.style.left = p.left + 'px';
    fabWrapEl.style.top = p.top + 'px';
    return p;
  }

  function mountWidget() {
    if (!document.getElementById('hr-intel-style')) {
      var st = document.createElement('style');
      st.id = 'hr-intel-style';
      st.textContent =
        '@keyframes hrPulseDot{0%{transform:scale(.95);opacity:1;box-shadow:0 0 0 0 rgba(34,211,238,.95)}50%{transform:scale(1.22);opacity:.35;box-shadow:0 0 0 9px rgba(34,211,238,.25)}100%{transform:scale(.95);opacity:1;box-shadow:0 0 0 0 rgba(34,211,238,0)}}' +
        '@keyframes hrRingPing{0%{transform:scale(1);opacity:.85}75%{transform:scale(1.42);opacity:0}100%{transform:scale(1.42);opacity:0}}' +
        '@keyframes hrFabBlink{0%,100%{transform:scale(1);border-color:rgba(191,219,254,.9);box-shadow:0 8px 24px rgba(37,99,235,.55),0 0 14px rgba(56,189,248,.45),inset 0 1px 1px rgba(255,255,255,.5)}50%{transform:scale(1.06);border-color:#ffffff;box-shadow:0 12px 34px rgba(37,99,235,.85),0 0 28px rgba(34,211,238,.85),inset 0 1px 2px rgba(255,255,255,.75)}}' +
        '@keyframes hrShine{0%{transform:translateX(-150%) rotate(25deg)}45%,100%{transform:translateX(180%) rotate(25deg)}}' +
        '@keyframes hrDrawerIn{from{transform:translateX(32px);opacity:0}to{transform:translateX(0);opacity:1}}' +
        '#hr-intel-fab:hover{transform:scale(1.1)!important;filter:brightness(1.12);}' +
        '#hr-intel-fab-wrap:hover #hr-intel-tip{opacity:1;transform:translateY(-50%) scale(1);}' +
        '#hr-intel-drawer *{box-sizing:border-box;font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif;}' +
        '#hr-intel-body::-webkit-scrollbar{width:6px;height:6px;}' +
        '#hr-intel-body::-webkit-scrollbar-track{background:#070b14;}' +
        '#hr-intel-body::-webkit-scrollbar-thumb{background:#1e293b;border-radius:999px;}' +
        '#hr-intel-body::-webkit-scrollbar-thumb:hover{background:#334155;}' +
        '#hr-intel-drawer input,#hr-intel-drawer select{color-scheme:dark;outline:none;transition:border-color .15s ease;}' +
        '#hr-intel-drawer input:focus,#hr-intel-drawer select:focus{border-color:#3b82f6!important;}' +
        '#hr-intel-drawer .hr-row-hover:hover{background:rgba(30,41,59,0.45)!important;}' +
        '@media(max-width:640px){#hr-intel-drawer{width:100vw!important;}#hr-intel-drawer .hr-3col{grid-template-columns:1fr!important;}#hr-intel-drawer .hr-flt-grid{grid-template-columns:1fr 1fr!important;}}';
      document.head.appendChild(st);
    }

    rootEl = document.createElement('div');
    rootEl.id = 'hr-intel-root';
    rootEl.style.cssText = 'font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif;';

    fabWrapEl = document.createElement('div');
    fabWrapEl.id = 'hr-intel-fab-wrap';
    fabWrapEl.style.cssText = 'position:fixed;z-index:99998;width:48px;height:48px;touch-action:none;user-select:none;';

    var savedPos = null;
    try {
      savedPos = JSON.parse(localStorage.getItem(FAB_POS_KEY) || 'null');
    } catch (e) {}
    if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
      applyFabPos(savedPos.left, savedPos.top);
    } else {
      applyFabPos(window.innerWidth - 70, window.innerHeight - 70);
    }

    var pulseRing = document.createElement('span');
    pulseRing.style.cssText =
      'position:absolute;inset:-2px;border-radius:17px;border:2px solid rgba(56,189,248,0.85);' +
      'background:radial-gradient(circle,rgba(56,189,248,0.28) 0%,rgba(37,99,235,0) 72%);' +
      'pointer-events:none;animation:hrRingPing 1.6s cubic-bezier(0,0,0.2,1) infinite;';
    fabWrapEl.appendChild(pulseRing);

    var btn = document.createElement('button');
    btn.id = 'hr-intel-fab';
    btn.type = 'button';
    btn.title = 'Telegram & Live Intel (Drag to move)';
    btn.setAttribute('aria-label', 'Open Telegram and Live Intel');
    btn.style.cssText =
      'position:relative;width:48px;height:48px;border-radius:15px;' +
      'background:linear-gradient(135deg,#3b82f6 0%,#2563eb 48%,#0ea5e9 100%);' +
      'color:#ffffff;border:1.5px solid rgba(191,219,254,0.9);padding:0;' +
      'display:flex;align-items:center;justify-content:center;cursor:grab;' +
      'animation:hrFabBlink 1.8s ease-in-out infinite;' +
      'transition:filter .18s ease;outline:none;overflow:visible;';

    btn.innerHTML =
      '<span style="position:absolute;inset:0;border-radius:14px;overflow:hidden;pointer-events:none;">' +
        '<span style="position:absolute;top:-40%;left:-20%;width:55%;height:180%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent);animation:hrShine 2.6s ease-in-out infinite;"></span>' +
      '</span>' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:relative;z-index:1;margin-left:-2px;filter:drop-shadow(0 2px 5px rgba(7,9,15,0.35));">' +
        '<path d="M21.2 4.4L2.9 11.4c-1.25.5-1.24 1.2-.23 1.51l4.7 1.47 10.87-6.86c.51-.31.98-.14.6.2L10.03 15.7l-.34 4.9c.5 0 .72-.23 1-.5l2.4-2.33 4.99 3.68c.92.51 1.58.25 1.81-.85l3.27-15.42c.33-1.34-.51-1.95-1.96-1.38z" fill="#ffffff"/>' +
      '</svg>' +
      '<span style="position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:999px;background:#22d3ee;border:2px solid #ffffff;box-shadow:0 0 10px rgba(34,211,238,1);animation:hrPulseDot 1.2s ease-in-out infinite;z-index:2;"></span>';

    var tip = document.createElement('div');
    tip.id = 'hr-intel-tip';
    tip.textContent = 'Telegram & Live Intel';
    tip.style.cssText =
      'position:absolute;right:54px;top:50%;transform:translateY(-50%) scale(0.95);opacity:0;pointer-events:none;' +
      'white-space:nowrap;background:#07090F;color:#f8fafc;border:1px solid #1e293b;border-radius:8px;' +
      'padding:5px 10px;font-size:11px;font-weight:600;box-shadow:0 6px 18px rgba(0,0,0,0.35);' +
      'transition:opacity .15s ease,transform .15s ease;';

    fabWrapEl.appendChild(btn);
    fabWrapEl.appendChild(tip);
    rootEl.appendChild(fabWrapEl);

    function syncTipSide(leftPx) {
      if (leftPx < window.innerWidth / 2) {
        tip.style.right = 'auto';
        tip.style.left = '54px';
      } else {
        tip.style.left = 'auto';
        tip.style.right = '54px';
      }
    }
    syncTipSide(parseFloat(fabWrapEl.style.left || '0'));

    var dragging = false;
    var hasMoved = false;
    var startX = 0;
    var startY = 0;
    var startLeft = 0;
    var startTop = 0;

    btn.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      hasMoved = false;
      startX = e.clientX;
      startY = e.clientY;
      var rect = fabWrapEl.getBoundingClientRect();
      startLeft = rect.left;
      startTop = rect.top;
      btn.style.cursor = 'grabbing';
      if (btn.setPointerCapture && e.pointerId !== undefined) {
        try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });

    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!hasMoved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        hasMoved = true;
        tip.style.opacity = '0';
      }
      if (hasMoved) {
        var pos = applyFabPos(startLeft + dx, startTop + dy);
        if (pos) syncTipSide(pos.left);
      }
    });

    function finishDrag(e) {
      if (!dragging) return;
      dragging = false;
      btn.style.cursor = 'grab';
      tip.style.opacity = '';
      if (btn.releasePointerCapture && e && e.pointerId !== undefined) {
        try { btn.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      if (hasMoved) {
        var rect = fabWrapEl.getBoundingClientRect();
        try { localStorage.setItem(FAB_POS_KEY, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) })); } catch (err) {}
      } else {
        openDrawer();
      }
    }

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    window.addEventListener('resize', function () {
      if (!fabWrapEl) return;
      var rect = fabWrapEl.getBoundingClientRect();
      var pos = applyFabPos(rect.left, rect.top);
      if (pos) syncTipSide(pos.left);
    });

    backdropEl = document.createElement('div');
    backdropEl.id = 'hr-intel-backdrop';
    backdropEl.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(3,7,18,0.68);backdrop-filter:blur(4px);z-index:99999;';
    backdropEl.onclick = closeDrawer;
    rootEl.appendChild(backdropEl);

    drawerEl = document.createElement('div');
    drawerEl.id = 'hr-intel-drawer';
    drawerEl.style.cssText = 'display:none;position:fixed;top:0;right:0;width:min(880px,96vw);height:100vh;background:linear-gradient(180deg,#060b16 0%,#080e1c 100%);color:#e2e8f0;border-left:1px solid #1e293b;box-shadow:-16px 0 48px rgba(0,0,0,0.75);z-index:100000;flex-direction:column;overflow:hidden;animation:hrDrawerIn .18s ease-out;';
    rootEl.appendChild(drawerEl);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawerEl && drawerEl.style.display === 'flex') closeDrawer();
    });

    document.body.appendChild(rootEl);
  }

  function openDrawer() {
    if (backdropEl) backdropEl.style.display = 'block';
    drawerEl.style.display = 'flex';
    renderDrawerShell();
    loadActiveTab();
  }

  function closeDrawer() {
    if (backdropEl) backdropEl.style.display = 'none';
    drawerEl.style.display = 'none';
  }

  function renderDrawerShell() {
    var brandIcon =
      '<div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#2563eb,#0ea5e9);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(37,99,235,0.45);flex-shrink:0;">' +
        '<svg width="19" height="19" viewBox="0 0 24 24" fill="none"><path d="M21.2 4.4L2.9 11.4c-1.25.5-1.24 1.2-.23 1.51l4.7 1.47 10.87-6.86c.51-.31.98-.14.6.2L10.03 15.7l-.34 4.9c.5 0 .72-.23 1-.5l2.4-2.33 4.99 3.68c.92.51 1.58.25 1.81-.85l3.27-15.42c.33-1.34-.51-1.95-1.96-1.38z" fill="#fff"/></svg>' +
      '</div>';

    drawerEl.innerHTML =
      '<div style="padding:16px 22px;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;gap:12px;background:linear-gradient(90deg,#0b1324 0%,#0f1930 100%);">' +
        '<div style="display:flex;align-items:center;gap:12px;min-width:0;">' +
          brandIcon +
          '<div style="min-width:0;">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<span style="font-size:15px;font-weight:700;color:#ffffff;letter-spacing:-0.01em;">HiveRift Live Intelligence &amp; Telegram Bots</span>' +
              '<span style="display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.14);border:1px solid rgba(52,211,153,0.35);color:#34d399;font-size:10px;font-weight:700;letter-spacing:0.04em;"><span style="width:6px;height:6px;border-radius:999px;background:#34d399;"></span>LIVE IST</span>' +
            '</div>' +
            '<div style="font-size:11.5px;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Management: <span style="color:#cbd5e1;font-weight:500;">@HIVERIFTCRMALERTBOT</span> &bull; Sales: <span style="color:#cbd5e1;font-weight:500;">@hiveriftsalesbot</span></div>' +
          '</div>' +
        '</div>' +
        '<button id="hr-intel-close" style="background:#151f33;color:#e2e8f0;border:1px solid #293548;border-radius:9px;padding:7px 13px;cursor:pointer;font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:6px;flex-shrink:0;"><span>Close</span><span style="opacity:.75;">&#x2715;</span></button>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;padding:11px 22px;border-bottom:1px solid #1e293b;background:#09101f;">' +
        tabBtn('overview', 'Live Overview &amp; Feed', '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 12h4l3-9 4 18 3-9h4"/></svg>') +
        tabBtn('sales', 'Sales Bot &amp; Mappings', '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>') +
        tabBtn('config', 'Management Config', '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>') +
        tabBtn('deliveries', 'Delivery Logs', '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>') +
      '</div>' +
      '<div id="hr-intel-body" style="flex:1;overflow-y:auto;padding:18px 22px;">Loading...</div>';

    document.getElementById('hr-intel-close').onclick = closeDrawer;
    drawerEl.querySelectorAll('[data-hr-tab]').forEach(function (b) {
      b.onclick = function () {
        activeTab = b.getAttribute('data-hr-tab');
        renderDrawerShell();
        loadActiveTab();
      };
    });
  }

  function tabBtn(id, label, iconSvg) {
    var active = activeTab === id;
    var style = active
      ? 'padding:7px 14px;border-radius:9px;border:1px solid #3b82f6;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 4px 14px rgba(37,99,235,0.38);'
      : 'padding:7px 14px;border-radius:9px;border:1px solid #1e293b;background:#0f172a;color:#94a3b8;font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;';
    return '<button data-hr-tab="' + id + '" style="' + style + '">' + (iconSvg || '') + '<span>' + label + '</span></button>';
  }

  async function loadActiveTab() {
    var body = document.getElementById('hr-intel-body');
    if (!body) return;
    body.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:center;padding:48px 16px;color:#94a3b8;font-size:13px;gap:10px;">' +
        '<span style="width:16px;height:16px;border-radius:999px;border:2px solid #2563eb;border-top-color:transparent;display:inline-block;animation:hrSpin .7s linear infinite;"></span>' +
        '<span>Loading live CRM &amp; Telegram telemetry...</span>' +
      '</div>';
    if (!document.getElementById('hr-spin-kf')) {
      var kf = document.createElement('style');
      kf.id = 'hr-spin-kf';
      kf.textContent = '@keyframes hrSpin{to{transform:rotate(360deg)}}';
      document.head.appendChild(kf);
    }
    try {
      if (activeTab === 'overview') await renderOverview(body);
      else if (activeTab === 'sales') await renderSalesBot(body);
      else if (activeTab === 'config') await renderConfig(body);
      else if (activeTab === 'deliveries') await renderDeliveries(body);
    } catch (e) {
      body.innerHTML = '<div style="background:#1f1215;border:1px solid #7f1d1d;color:#fca5a5;padding:14px;border-radius:12px;font-size:13px;">Failed to load data: ' + esc(e.message) + '</div>';
    }
  }

  function buildActivityQuery() {
    var params = new URLSearchParams();
    params.set('limit', '40');
    if (feedFilters.from) params.set('from', feedFilters.from);
    if (feedFilters.to) params.set('to', feedFilters.to);
    if (feedFilters.eventType && feedFilters.eventType !== 'all') params.set('eventType', feedFilters.eventType);
    if (feedFilters.module && feedFilters.module !== 'all') params.set('module', feedFilters.module);
    if (feedFilters.leadId) params.set('leadId', feedFilters.leadId.trim());
    return '/telegram-intel/activity?' + params.toString();
  }

  function eventBadgeHtml(evType) {
    var t = String(evType || 'activity');
    var palette = { bg: '#172554', bd: '#1d4ed8', fg: '#93c5fd' };
    if (t === 'lead_created' || t === 'lead_imported' || t === 'deal_won') palette = { bg: 'rgba(16,185,129,0.14)', bd: 'rgba(52,211,153,0.4)', fg: '#34d399' };
    else if (t === 'lead_status_changed' || t === 'quotation_created' || t === 'quotation_updated') palette = { bg: 'rgba(139,92,246,0.14)', bd: 'rgba(167,139,250,0.4)', fg: '#c4b5fd' };
    else if (t === 'followup_created' || t === 'followup_completed' || t === 'meeting_scheduled' || t === 'remark_added') palette = { bg: 'rgba(245,158,11,0.14)', bd: 'rgba(251,191,36,0.4)', fg: '#fbbf24' };
    else if (t === 'lead_deleted' || t === 'deal_lost') palette = { bg: 'rgba(244,63,94,0.14)', bd: 'rgba(251,113,133,0.4)', fg: '#fda4af' };
    else if (t === 'lead_assigned' || t === 'lead_reassigned') palette = { bg: 'rgba(14,165,233,0.14)', bd: 'rgba(56,189,248,0.4)', fg: '#38bdf8' };
    return '<span style="display:inline-block;background:' + palette.bg + ';border:1px solid ' + palette.bd + ';color:' + palette.fg + ';padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:600;white-space:nowrap;">' + esc(t) + '</span>';
  }

  function initials(name) {
    var parts = String(name || '?').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || '?').slice(0, 2).toUpperCase();
  }

  function roleBadge(role) {
    var r = String(role || '').toLowerCase();
    var bg = '#1e293b', fg = '#cbd5e1';
    if (r === 'admin' || r === 'super_admin' || r === 'superadmin') { bg = 'rgba(37,99,235,0.22)'; fg = '#93c5fd'; }
    else if (r === 'sales') { bg = 'rgba(14,165,233,0.18)'; fg = '#38bdf8'; }
    else if (r.indexOf('marketing') !== -1) { bg = 'rgba(168,85,247,0.18)'; fg = '#d8b4fe'; }
    return '<span style="background:' + bg + ';color:' + fg + ';padding:1px 6px;border-radius:999px;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;">' + esc(r || 'staff') + '</span>';
  }

  async function renderOverview(body) {
    var results = await Promise.all([
      apiFetch('/telegram-intel/dashboard'),
      apiFetch(buildActivityQuery()),
    ]);
    var d = extractPayload(results[0]) || {};
    var feedPayload = extractPayload(results[1]) || {};
    var feed = feedPayload.items || [];

    var kpi = function (label, sub, val, accent, barBg) {
      return '<div style="position:relative;overflow:hidden;background:linear-gradient(160deg,#0d1527 0%,#0a1120 100%);border:1px solid #1e293b;border-radius:12px;padding:13px 14px;">' +
        '<div style="position:absolute;top:0;left:0;right:0;height:2.5px;background:' + barBg + ';"></div>' +
        '<div style="font-size:11px;font-weight:600;color:#94a3b8;">' + label + '</div>' +
        '<div style="font-size:23px;font-weight:800;color:' + (accent || '#fff') + ';margin-top:5px;letter-spacing:-0.02em;font-variant-numeric:tabular-nums;">' + esc(val == null ? 0 : val) + '</div>' +
        '<div style="font-size:10px;color:#64748b;margin-top:2px;">' + sub + '</div>' +
      '</div>';
    };

    var empList = d.employeeActivity || [];
    var empMax = Math.max(1, empList.reduce(function (m, x) { return Math.max(m, x.count || 0); }, 1));
    var empRows = empList.map(function (e) {
      var pct = Math.max(6, Math.round(((e.count || 0) / empMax) * 100));
      return '<div style="padding:6px 0;border-bottom:1px solid rgba(30,41,59,0.6);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;margin-bottom:4px;">' +
          '<div style="display:flex;align-items:center;gap:7px;min-width:0;">' +
            '<span style="width:22px;height:22px;border-radius:7px;background:rgba(37,99,235,0.2);border:1px solid rgba(59,130,246,0.35);color:#93c5fd;font-size:10px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">' + esc(initials(e._id)) + '</span>' +
            '<span style="color:#e2e8f0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(e._id) + '</span>' +
            roleBadge(e.role) +
          '</div>' +
          '<strong style="color:#fff;font-variant-numeric:tabular-nums;">' + esc(e.count) + '</strong>' +
        '</div>' +
        '<div style="height:4px;border-radius:999px;background:#070c17;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#2563eb,#38bdf8);border-radius:999px;"></div></div>' +
      '</div>';
    }).join('') || '<div style="color:#64748b;font-size:12px;padding:10px 0;">No activity yet today</div>';

    var modListData = d.moduleActivity || [];
    var modMax = Math.max(1, modListData.reduce(function (m, x) { return Math.max(m, x.count || 0); }, 1));
    var modRows = modListData.map(function (m) {
      var pct = Math.max(6, Math.round(((m.count || 0) / modMax) * 100));
      return '<div style="padding:6px 0;border-bottom:1px solid rgba(30,41,59,0.6);">' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;"><span style="color:#e2e8f0;font-weight:500;text-transform:capitalize;">' + esc(m._id) + '</span><strong style="color:#fff;font-variant-numeric:tabular-nums;">' + esc(m.count) + '</strong></div>' +
        '<div style="height:4px;border-radius:999px;background:#070c17;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#6366f1,#38bdf8);border-radius:999px;"></div></div>' +
      '</div>';
    }).join('') || '<div style="color:#64748b;font-size:12px;padding:10px 0;">No module data yet</div>';

    var srcListData = (d.sourceAnalytics || []).slice(0, 8);
    var srcMax = Math.max(1, srcListData.reduce(function (m, x) { return Math.max(m, x.total || 0); }, 1));
    var srcRows = srcListData.map(function (s) {
      var pct = Math.max(6, Math.round(((s.total || 0) / srcMax) * 100));
      return '<div style="padding:6px 0;border-bottom:1px solid rgba(30,41,59,0.6);">' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;"><span style="color:#e2e8f0;font-weight:500;">' + esc(s._id) + '</span><strong style="color:#fff;font-variant-numeric:tabular-nums;">' + esc(s.total) + '</strong></div>' +
        '<div style="height:4px;border-radius:999px;background:#070c17;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#0284c7,#22d3ee);border-radius:999px;"></div></div>' +
      '</div>';
    }).join('') || '<div style="color:#64748b;font-size:12px;padding:10px 0;">No source stats</div>';

    var evOpts = '<option value="all">All Events</option>' + ALL_EVENTS.map(function (ev) {
      return '<option value="' + ev + '"' + (feedFilters.eventType === ev ? ' selected' : '') + '>' + ev + '</option>';
    }).join('');

    var modList = ['leads', 'calling', 'quotations', 'deals', 'dashboard', 'whatsapp', 'employees', 'attendance'];
    var modOpts = '<option value="all">All Modules</option>' + modList.map(function (m) {
      return '<option value="' + m + '"' + (feedFilters.module === m ? ' selected' : '') + '>' + m + '</option>';
    }).join('');

    var feedRows = feed.map(function (it) {
      var detail = it.leadId || (it.newValue && it.newValue.status ? (it.previousValue && it.previousValue.status ? it.previousValue.status + ' -> ' + it.newValue.status : it.newValue.status) : '') || it.tabName || it.module;
      return '<tr class="hr-row-hover" style="border-bottom:1px solid rgba(30,41,59,0.7);transition:background .12s ease;">' +
        '<td style="padding:8px 8px;font-size:11px;color:#94a3b8;white-space:nowrap;">' + esc(it.istTimestamp) + '</td>' +
        '<td style="padding:8px 8px;font-size:12px;font-weight:600;color:#f1f5f9;">' + esc(it.userName) + '</td>' +
        '<td style="padding:8px 8px;">' + eventBadgeHtml(it.eventType) + '</td>' +
        '<td style="padding:8px 8px;font-size:12px;color:#cbd5e1;">' + esc(detail) + '</td>' +
      '</tr>';
    }).join('') || '<tr><td colspan="4" style="padding:18px;color:#64748b;text-align:center;">No events match current filters</td></tr>';

    var delivSent = d.deliverySummary ? d.deliverySummary.sent : 0;
    var delivFailed = d.deliverySummary ? d.deliverySummary.failed : 0;

    body.innerHTML =
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:16px;">' +
        kpi('Events Today', 'Logged telemetry', d.totalEventsToday, '#60a5fa', 'linear-gradient(90deg,#2563eb,#60a5fa)') +
        kpi('New Leads Today', 'IST calendar day', d.leadsCreatedToday, '#38bdf8', 'linear-gradient(90deg,#0284c7,#38bdf8)') +
        kpi('Interested Today', 'Hot pipeline', d.interestedToday, '#fbbf24', 'linear-gradient(90deg,#d97706,#fbbf24)') +
        kpi('Status Changes', 'Stage transitions', d.statusChangesToday, '#a78bfa', 'linear-gradient(90deg,#7c3aed,#a78bfa)') +
        kpi('TG Sent / Failed', 'Delivery queue', delivSent + ' / ' + delivFailed, delivFailed > 0 ? '#f87171' : '#34d399', delivFailed > 0 ? 'linear-gradient(90deg,#ef4444,#f87171)' : 'linear-gradient(90deg,#059669,#34d399)') +
      '</div>' +
      '<div class="hr-3col" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px;">' +
        '<div style="background:#0c1426;border:1px solid #1e293b;border-radius:12px;padding:13px;"><div style="font-size:12px;font-weight:700;margin-bottom:8px;color:#93c5fd;display:flex;justify-content:space-between;"><span>Employee Activity</span><span style="color:#64748b;font-weight:500;">Today</span></div>' + empRows + '</div>' +
        '<div style="background:#0c1426;border:1px solid #1e293b;border-radius:12px;padding:13px;"><div style="font-size:12px;font-weight:700;margin-bottom:8px;color:#a5b4fc;display:flex;justify-content:space-between;"><span>Active Modules</span><span style="color:#64748b;font-weight:500;">Today</span></div>' + modRows + '</div>' +
        '<div style="background:#0c1426;border:1px solid #1e293b;border-radius:12px;padding:13px;"><div style="font-size:12px;font-weight:700;margin-bottom:8px;color:#38bdf8;display:flex;justify-content:space-between;"><span>Lead Sources</span><span style="color:#64748b;font-weight:500;">All Time</span></div>' + srcRows + '</div>' +
      '</div>' +
      '<div style="background:#0c1426;border:1px solid #1e293b;border-radius:12px;padding:14px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
          '<div><span style="font-size:13.5px;font-weight:700;color:#fff;">Live Activity Feed</span> <span style="margin-left:6px;padding:2px 8px;border-radius:999px;background:#172554;color:#93c5fd;font-size:11px;font-weight:700;">' + esc(feedPayload.total || feed.length) + '</span></div>' +
          '<div style="display:flex;gap:6px;">' +
            '<button id="hr-intel-reset" style="background:#151f33;color:#94a3b8;border:1px solid #293548;border-radius:7px;padding:6px 11px;font-size:11px;font-weight:600;cursor:pointer;">Reset</button>' +
            '<button id="hr-intel-refresh" style="background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;border:none;border-radius:7px;padding:6px 13px;font-size:11px;font-weight:600;cursor:pointer;box-shadow:0 4px 12px rgba(37,99,235,0.35);">Apply / Refresh</button>' +
          '</div>' +
        '</div>' +
        '<div class="hr-flt-grid" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:12px;">' +
          '<input id="hr-flt-lead" type="text" value="' + esc(feedFilters.leadId) + '" placeholder="Filter Lead ID (LEAD-...)" style="padding:7px 10px;border-radius:8px;border:1px solid #293548;background:#070b14;color:#f1f5f9;font-size:11.5px;" />' +
          '<select id="hr-flt-event" style="padding:7px 10px;border-radius:8px;border:1px solid #293548;background:#070b14;color:#f1f5f9;font-size:11.5px;">' + evOpts + '</select>' +
          '<select id="hr-flt-mod" style="padding:7px 10px;border-radius:8px;border:1px solid #293548;background:#070b14;color:#f1f5f9;font-size:11.5px;">' + modOpts + '</select>' +
          '<input id="hr-flt-from" type="date" value="' + esc(feedFilters.from) + '" style="padding:7px 10px;border-radius:8px;border:1px solid #293548;background:#070b14;color:#f1f5f9;font-size:11.5px;" />' +
        '</div>' +
        '<div style="overflow-x:auto;border:1px solid #1e293b;border-radius:9px;background:#070b14;"><table style="width:100%;border-collapse:collapse;"><thead><tr style="text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;color:#64748b;background:#0b1222;border-bottom:1px solid #1e293b;"><th style="padding:9px 8px;">IST Time</th><th style="padding:9px 8px;">Employee</th><th style="padding:9px 8px;">Event</th><th style="padding:9px 8px;">Lead / Detail</th></tr></thead><tbody>' + feedRows + '</tbody></table></div>' +
      '</div>';

    document.getElementById('hr-intel-refresh').onclick = function () {
      feedFilters.leadId = document.getElementById('hr-flt-lead').value || '';
      feedFilters.eventType = document.getElementById('hr-flt-event').value || 'all';
      feedFilters.module = document.getElementById('hr-flt-mod').value || 'all';
      feedFilters.from = document.getElementById('hr-flt-from').value || '';
      loadActiveTab();
    };
    document.getElementById('hr-intel-reset').onclick = function () {
      feedFilters = { from: '', to: '', eventType: 'all', module: 'all', leadId: '' };
      loadActiveTab();
    };
  }

  async function renderSalesBot(body) {
    var results = await Promise.all([
      apiFetch('/sales-telegram/mappings'),
      apiFetch('/sales-telegram/deliveries'),
    ]);
    var mappings = extractPayload(results[0]) || [];
    var deliveries = extractPayload(results[1]) || [];

    var mapRows = mappings.map(function (m) {
      var badge = m.telegramChatId
        ? '<span style="background:rgba(16,185,129,0.14);color:#34d399;border:1px solid rgba(52,211,153,0.4);padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;">LINKED</span>'
        : '<span style="background:rgba(245,158,11,0.14);color:#fbbf24;border:1px solid rgba(251,191,36,0.4);padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;">PENDING</span>';
      return '<tr class="hr-row-hover" style="border-bottom:1px solid rgba(30,41,59,0.7);">' +
        '<td style="padding:9px 8px;font-size:12px;"><div style="display:flex;align-items:center;gap:8px;">' +
          '<span style="width:26px;height:26px;border-radius:8px;background:rgba(37,99,235,0.22);border:1px solid rgba(59,130,246,0.35);color:#93c5fd;font-size:10.5px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">' + esc(initials(m.name)) + '</span>' +
          '<div><div style="font-weight:600;color:#f1f5f9;">' + esc(m.name) + ' ' + roleBadge(m.role) + '</div><div style="font-size:10.5px;color:#64748b;">' + esc(m.email) + '</div></div>' +
        '</div></td>' +
        '<td style="padding:9px 8px;font-size:11.5px;"><code style="background:#070b14;border:1px solid #1e293b;padding:2px 6px;border-radius:5px;color:#cbd5e1;">' + esc(m.telegramChatId || 'Not set') + '</code>' + (m.telegramUsername ? ' <span style="color:#38bdf8;font-weight:600;">@' + esc(String(m.telegramUsername).replace(/^@+/, '')) + '</span>' : '') + '</td>' +
        '<td style="padding:9px 8px;">' + badge + '</td>' +
        '<td style="padding:9px 8px;text-align:right;white-space:nowrap;">' +
          '<button class="hr-map-edit" data-uid="' + esc(m.userId) + '" data-name="' + esc(m.name) + '" data-cid="' + esc(m.telegramChatId || '') + '" data-uname="' + esc(m.telegramUsername || '') + '" style="background:#151f33;color:#e2e8f0;border:1px solid #293548;border-radius:7px;padding:5px 10px;font-size:11px;font-weight:600;cursor:pointer;margin-right:5px;">Edit</button>' +
          (m.telegramChatId ? '<button class="hr-map-test" data-uid="' + esc(m.userId) + '" style="background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;border:none;border-radius:7px;padding:5px 10px;font-size:11px;font-weight:600;cursor:pointer;">Test DM</button>' : '') +
        '</td>' +
      '</tr>';
    }).join('') || '<tr><td colspan="4" style="padding:14px;color:#64748b;text-align:center;">No active employees found</td></tr>';

    var delRows = (Array.isArray(deliveries) ? deliveries : []).slice(0, 20).map(function (d) {
      var badge = d.status === 'sent'
        ? '<span style="background:rgba(16,185,129,0.14);color:#34d399;border:1px solid rgba(52,211,153,0.35);padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;">SENT (' + esc(d.attempts) + ')</span>'
        : d.status === 'failed'
        ? '<span style="background:rgba(244,63,94,0.14);color:#fda4af;border:1px solid rgba(251,113,133,0.35);padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;">FAILED (' + esc(d.attempts) + ')</span>'
        : '<span style="background:rgba(245,158,11,0.14);color:#fbbf24;border:1px solid rgba(251,191,36,0.35);padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;">PENDING (' + esc(d.attempts) + ')</span>';
      return '<tr class="hr-row-hover" style="border-bottom:1px solid rgba(30,41,59,0.7);">' +
        '<td style="padding:7px 8px;font-size:11px;color:#94a3b8;white-space:nowrap;">' + esc(d.createdAt ? new Date(d.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : '-') + '</td>' +
        '<td style="padding:7px 8px;font-size:11px;color:#cbd5e1;">' + esc(d.recipientChatId) + '</td>' +
        '<td style="padding:7px 8px;font-size:11px;">' + eventBadgeHtml(d.eventType) + '</td>' +
        '<td style="padding:7px 8px;">' + badge + '</td>' +
        '<td style="padding:7px 8px;font-size:11px;color:#fda4af;max-width:220px;word-break:break-word;">' + esc(d.lastError || '-') + '</td>' +
      '</tr>';
    }).join('') || '<tr><td colspan="5" style="padding:14px;color:#64748b;text-align:center;">No Sales Bot deliveries yet</td></tr>';

    body.innerHTML =
      '<div style="background:#0c1426;border:1px solid #1e293b;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="font-size:13.5px;font-weight:700;color:#fff;margin-bottom:4px;">Sales Employee Telegram DM Mappings (@hiveriftsalesbot)</div>' +
        '<div style="font-size:11.5px;color:#94a3b8;margin-bottom:10px;">Employees self-link using <code style="background:#070b14;border:1px solid #1e293b;padding:1px 6px;border-radius:4px;color:#93c5fd;">/link email@hiverift.com</code> in @hiveriftsalesbot, or Admin can bind private Chat IDs below.</div>' +
        '<div id="hr-sales-editor" style="display:none;background:#070b14;border:1px solid #2563eb;border-radius:10px;padding:12px;margin-bottom:12px;">' +
          '<div style="font-size:12px;font-weight:700;color:#93c5fd;margin-bottom:8px;">Update Mapping: <span id="hr-ed-name"></span></div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr auto auto;gap:8px;align-items:center;">' +
            '<input id="hr-ed-cid" type="text" placeholder="Private Chat ID (digits)" style="padding:7px 10px;border-radius:7px;border:1px solid #334155;background:#0c1426;color:#fff;font-size:12px;" />' +
            '<input id="hr-ed-uname" type="text" placeholder="Telegram username (no @)" style="padding:7px 10px;border-radius:7px;border:1px solid #334155;background:#0c1426;color:#fff;font-size:12px;" />' +
            '<button id="hr-ed-save" style="background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;border:none;border-radius:7px;padding:7px 13px;font-size:11.5px;font-weight:600;cursor:pointer;">Save</button>' +
            '<button id="hr-ed-cancel" style="background:#1e293b;color:#cbd5e1;border:1px solid #334155;border-radius:7px;padding:7px 11px;font-size:11.5px;cursor:pointer;">Cancel</button>' +
          '</div>' +
        '</div>' +
        '<div id="hr-sales-msg" style="margin-bottom:8px;font-size:12px;color:#38bdf8;"></div>' +
        '<div style="overflow-x:auto;border:1px solid #1e293b;border-radius:9px;background:#070b14;"><table style="width:100%;border-collapse:collapse;"><thead><tr style="text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;color:#64748b;background:#0b1222;border-bottom:1px solid #1e293b;"><th style="padding:8px;">Employee</th><th style="padding:8px;">Private Chat ID</th><th style="padding:8px;">Status</th><th style="padding:8px;text-align:right;">Actions</th></tr></thead><tbody>' + mapRows + '</tbody></table></div>' +
      '</div>' +
      '<div style="background:#0c1426;border:1px solid #1e293b;border-radius:12px;padding:14px;">' +
        '<div style="font-size:13.5px;font-weight:700;color:#fff;margin-bottom:10px;">Recent Sales Bot DM Deliveries</div>' +
        '<div style="overflow-x:auto;border:1px solid #1e293b;border-radius:9px;background:#070b14;"><table style="width:100%;border-collapse:collapse;"><thead><tr style="text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;color:#64748b;background:#0b1222;border-bottom:1px solid #1e293b;"><th style="padding:8px;">IST Time</th><th style="padding:8px;">Chat ID</th><th style="padding:8px;">Event</th><th style="padding:8px;">Status</th><th style="padding:8px;">Error</th></tr></thead><tbody>' + delRows + '</tbody></table></div>' +
      '</div>';

    var msgEl = document.getElementById('hr-sales-msg');
    var editorEl = document.getElementById('hr-sales-editor');
    var editingUid = '';

    body.querySelectorAll('.hr-map-test').forEach(function (b) {
      b.onclick = async function () {
        var uid = b.getAttribute('data-uid');
        msgEl.style.color = '#38bdf8';
        msgEl.textContent = 'Sending test DM...';
        try {
          var r = await apiFetch('/sales-telegram/test/' + uid, { method: 'POST', body: '{}' });
          msgEl.style.color = '#34d399';
          msgEl.textContent = r.message || 'Test DM queued!';
        } catch (err) {
          msgEl.style.color = '#f87171';
          msgEl.textContent = 'Error: ' + err.message;
        }
      };
    });

    body.querySelectorAll('.hr-map-edit').forEach(function (b) {
      b.onclick = function () {
        editingUid = b.getAttribute('data-uid') || '';
        document.getElementById('hr-ed-name').textContent = b.getAttribute('data-name') || editingUid;
        document.getElementById('hr-ed-cid').value = b.getAttribute('data-cid') || '';
        document.getElementById('hr-ed-uname').value = b.getAttribute('data-uname') || '';
        editorEl.style.display = 'block';
      };
    });

    document.getElementById('hr-ed-cancel').onclick = function () {
      editorEl.style.display = 'none';
      editingUid = '';
    };

    document.getElementById('hr-ed-save').onclick = async function () {
      var nextCid = (document.getElementById('hr-ed-cid').value || '').trim();
      var nextUname = (document.getElementById('hr-ed-uname').value || '').trim();
      if (!nextCid) {
        msgEl.style.color = '#f87171';
        msgEl.textContent = 'Please enter a positive numeric private Telegram Chat ID.';
        return;
      }
      try {
        var r = await apiFetch('/sales-telegram/mappings', {
          method: 'PUT',
          body: JSON.stringify({ userId: editingUid, telegramChatId: nextCid, telegramUsername: nextUname || undefined }),
        });
        msgEl.style.color = '#34d399';
        msgEl.textContent = r.message || 'Mapping updated!';
        await renderSalesBot(body);
      } catch (err) {
        msgEl.style.color = '#f87171';
        msgEl.textContent = 'Error: ' + err.message;
      }
    };
  }

  async function renderConfig(body) {
    var res = await apiFetch('/telegram-intel/config');
    var cfg = extractPayload(res) || {};
    var enabledSet = new Set(cfg.enabledEventTypes || []);

    var evChecks = ALL_EVENTS.map(function (ev) {
      return '<label style="display:flex;align-items:center;gap:7px;font-size:11.5px;color:#cbd5e1;background:#070b14;padding:7px 9px;border-radius:8px;border:1px solid #1e293b;cursor:pointer;"><input type="checkbox" class="hr-ev-cb" value="' + ev + '" ' + (enabledSet.has(ev) ? 'checked' : '') + ' style="accent-color:#2563eb;" /> <span>' + ev + '</span></label>';
    }).join('');

    body.innerHTML =
      '<div style="background:#0c1426;border:1px solid #1e293b;border-radius:12px;padding:16px;margin-bottom:14px;">' +
        '<div style="font-size:13.5px;font-weight:700;color:#fff;margin-bottom:6px;">Management Bot Authorization &amp; Scheduling</div>' +
        '<div style="font-size:12px;color:#94a3b8;margin-bottom:12px;">Open <strong style="color:#e2e8f0;">@HIVERIFTCRMALERTBOT</strong> on Telegram and send <code style="background:#070b14;border:1px solid #1e293b;padding:1px 6px;border-radius:4px;color:#93c5fd;">/myid</code>, then add authorized Chat IDs below.</div>' +
        '<label style="display:block;font-size:11.5px;font-weight:600;color:#cbd5e1;margin-bottom:6px;">Allowed Chat IDs (comma-separated)</label>' +
        '<input id="hr-cfg-chats" type="text" value="' + esc((cfg.allowedChatIds || []).join(', ')) + '" placeholder="e.g. 8332130455" style="width:100%;padding:9px 11px;border-radius:8px;border:1px solid #293548;background:#070b14;color:#fff;font-size:12.5px;margin-bottom:14px;" />' +
        '<div style="display:flex;flex-wrap:wrap;gap:14px;margin-bottom:16px;font-size:12px;color:#e2e8f0;">' +
          '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input id="hr-cfg-enabled" type="checkbox" ' + (cfg.enabled ? 'checked' : '') + ' style="accent-color:#2563eb;" /> Enable Live Alerts</label>' +
          '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input id="hr-cfg-hourly" type="checkbox" ' + (cfg.hourlyReportEnabled ? 'checked' : '') + ' style="accent-color:#2563eb;" /> Hourly IST Summary</label>' +
          '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input id="hr-cfg-daily" type="checkbox" ' + (cfg.dailyReportEnabled ? 'checked' : '') + ' style="accent-color:#2563eb;" /> Daily 8:00 PM IST Summary</label>' +
        '</div>' +
        '<div style="font-size:12px;font-weight:700;color:#93c5fd;margin-bottom:8px;">Instant Telegram Notification Events</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:7px;margin-bottom:16px;">' + evChecks + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<button id="hr-cfg-save" style="background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;border:none;border-radius:8px;padding:8px 15px;font-weight:600;font-size:12px;cursor:pointer;box-shadow:0 4px 12px rgba(37,99,235,0.35);">Save Config</button>' +
          '<button id="hr-cfg-test" style="background:#0284c7;color:#fff;border:none;border-radius:8px;padding:8px 15px;font-weight:600;font-size:12px;cursor:pointer;">Send Test Alert</button>' +
          '<button id="hr-cfg-hourly-now" style="background:#151f33;color:#e2e8f0;border:1px solid #293548;border-radius:8px;padding:8px 13px;font-size:12px;font-weight:600;cursor:pointer;">Send Hourly Now</button>' +
          '<button id="hr-cfg-daily-now" style="background:#151f33;color:#e2e8f0;border:1px solid #293548;border-radius:8px;padding:8px 13px;font-size:12px;font-weight:600;cursor:pointer;">Send Daily Now</button>' +
        '</div>' +
        '<div id="hr-cfg-msg" style="margin-top:10px;font-size:12px;color:#34d399;"></div>' +
      '</div>';

    var msgEl = document.getElementById('hr-cfg-msg');
    document.getElementById('hr-cfg-save').onclick = async function () {
      var chats = document.getElementById('hr-cfg-chats').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var evs = Array.from(drawerEl.querySelectorAll('.hr-ev-cb:checked')).map(function (c) { return c.value; });
      var r = await apiFetch('/telegram-intel/config', {
        method: 'PUT',
        body: JSON.stringify({
          enabled: document.getElementById('hr-cfg-enabled').checked,
          hourlyReportEnabled: document.getElementById('hr-cfg-hourly').checked,
          dailyReportEnabled: document.getElementById('hr-cfg-daily').checked,
          allowedChatIds: chats,
          enabledEventTypes: evs,
        }),
      });
      msgEl.textContent = r.message || 'Configuration saved!';
    };
    document.getElementById('hr-cfg-test').onclick = async function () {
      var r = await apiFetch('/telegram-intel/test-notification', { method: 'POST', body: '{}' });
      msgEl.textContent = r.message || (r.data && r.data.message) || 'Test alert dispatched!';
    };
    document.getElementById('hr-cfg-hourly-now').onclick = async function () {
      var r = await apiFetch('/telegram-intel/trigger-report', { method: 'POST', body: JSON.stringify({ type: 'hourly' }) });
      msgEl.textContent = r.message || (r.data && r.data.message) || 'Hourly report dispatched';
    };
    document.getElementById('hr-cfg-daily-now').onclick = async function () {
      var r = await apiFetch('/telegram-intel/trigger-report', { method: 'POST', body: JSON.stringify({ type: 'daily' }) });
      msgEl.textContent = r.message || (r.data && r.data.message) || 'Daily report dispatched';
    };
  }

  async function renderDeliveries(body) {
    var res = await apiFetch('/telegram-intel/deliveries?limit=50');
    var items = extractPayload(res) || [];
    var rows = (Array.isArray(items) ? items : []).map(function (d) {
      var badge = d.status === 'sent'
        ? '<span style="background:rgba(16,185,129,0.14);color:#34d399;border:1px solid rgba(52,211,153,0.35);padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;">SENT (' + esc(d.attempts) + ')</span>'
        : d.status === 'failed'
        ? '<span style="background:rgba(244,63,94,0.14);color:#fda4af;border:1px solid rgba(251,113,133,0.35);padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;">FAILED (' + esc(d.attempts) + ')</span>'
        : '<span style="background:rgba(245,158,11,0.14);color:#fbbf24;border:1px solid rgba(251,191,36,0.35);padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;">PENDING (' + esc(d.attempts) + ')</span>';
      return '<tr class="hr-row-hover" style="border-bottom:1px solid rgba(30,41,59,0.7);">' +
        '<td style="padding:8px;font-size:11px;color:#94a3b8;white-space:nowrap;">' + esc(d.istTimestamp) + '</td>' +
        '<td style="padding:8px;font-size:11px;color:#cbd5e1;">' + esc(d.chatId) + '</td>' +
        '<td style="padding:8px;">' + eventBadgeHtml(d.eventType) + '</td>' +
        '<td style="padding:8px;">' + badge + '</td>' +
        '<td style="padding:8px;font-size:11px;color:#fda4af;max-width:220px;word-break:break-word;">' + esc(d.lastError || '-') + '</td>' +
      '</tr>';
    }).join('') || '<tr><td colspan="5" style="padding:14px;color:#64748b;text-align:center;">No Telegram deliveries yet</td></tr>';

    body.innerHTML =
      '<div style="background:#0c1426;border:1px solid #1e293b;border-radius:12px;padding:14px;">' +
        '<div style="font-size:13.5px;font-weight:700;color:#fff;margin-bottom:10px;">Recent Management Bot Deliveries (@HIVERIFTCRMALERTBOT)</div>' +
        '<div style="overflow-x:auto;border:1px solid #1e293b;border-radius:9px;background:#070b14;"><table style="width:100%;border-collapse:collapse;"><thead><tr style="text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;color:#64748b;background:#0b1222;border-bottom:1px solid #1e293b;"><th style="padding:8px;">IST Time</th><th style="padding:8px;">Chat ID</th><th style="padding:8px;">Event</th><th style="padding:8px;">Status</th><th style="padding:8px;">Error</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</div>';
  }

  // Initialize on load + watch auth/route changes
  window.addEventListener('storage', ensureWidgetVisibility);
  setTimeout(function () {
    ensureWidgetVisibility();
    onRouteChange();
  }, 500);
  setInterval(ensureWidgetVisibility, 1500);
})();
