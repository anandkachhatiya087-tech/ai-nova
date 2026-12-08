// AI NOVA ULTRA PRO MAX — 4 PRO MODULES: SMART HOME IOT, STUDY LAB, BUSINESS CRM/GST, GAMES (v6.3)
(function () {
  const loadS = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const saveS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // --- MODULE 1: SMART HOME & IOT CONTROL (#53) ---
  const DEFAULT_IOT = [
    { id: 'light', name: 'Living Room Light', guj: 'લાઈટ', on: false, urlOn: '', urlOff: '' },
    { id: 'fan', name: 'Bedroom Fan', guj: 'પંખો', on: false, urlOn: '', urlOff: '' },
    { id: 'ac', name: 'Room AC (24°C)', guj: 'એસી', on: false, urlOn: '', urlOff: '' },
    { id: 'tv', name: 'Smart TV', guj: 'ટીવી', on: false, urlOn: '', urlOff: '' }
  ];

  async function toggleIotDevice(idOrName, forceState) {
    const devs = loadS('ai_nova_iot_v1', DEFAULT_IOT);
    const q = String(idOrName || '').toLowerCase();
    const dev = devs.find((d) => d.id === q || d.name.toLowerCase().includes(q) || q.includes(d.guj));
    if (!dev) return null;
    dev.on = typeof forceState === 'boolean' ? forceState : !dev.on;
    saveS('ai_nova_iot_v1', devs);
    const hook = dev.on ? dev.urlOn : dev.urlOff;
    if (hook && /^https?:\/\//i.test(hook)) {
      try { fetch(hook, { mode: 'no-cors' }).catch(() => {}); } catch (e) {}
    }
    return `🏠 ${dev.name} ${dev.on ? 'ON (ચાલુ)' : 'OFF (બંધ)'} કરી દીધું છે!`;
  }
  window.novaToggleIot = toggleIotDevice;

  window.renderSmartHomeIot = function (showFn) {
    const devs = loadS('ai_nova_iot_v1', DEFAULT_IOT);
    showFn(`
      <div class="flex justify-between items-center mb-1.5">
        <span class="font-semibold text-cyan-300">🏠 Smart Home Max</span>
        <div class="flex gap-1 text-[10px]">
          <button id="iotAllOn" class="px-2 py-0.5 rounded bg-emerald-500/25 text-emerald-200">All ON</button>
          <button id="iotAllOff" class="px-2 py-0.5 rounded bg-rose-500/25 text-rose-200">Sleep OFF</button>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-1.5 mb-2">
        ${devs.map((d) => `
          <button data-id="${d.id}" class="iot-tog p-2 rounded-xl border text-left ${d.on ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-300'}">
            <div class="font-bold text-xs">${d.name}</div>
            <div class="text-[10px]">${d.on ? '● ON' : '○ OFF'}</div>
          </button>
        `).join('')}
      </div>
      <div class="flex gap-1 text-[10px]">
        <select id="iotSel" class="bg-slate-800 rounded px-1.5 py-1">${devs.map((d) => `<option value="${d.id}">${d.name}</option>`).join('')}</select>
        <input id="iotOnUrl" placeholder="ON Webhook URL (https://...)" class="flex-1 bg-slate-800 rounded px-2 py-1" />
        <button id="iotSaveUrl" class="px-2 py-1 rounded bg-cyan-500 text-slate-950 font-bold">Save</button>
      </div>
    `);
    document.querySelectorAll('.iot-tog').forEach((b) => {
      b.onclick = async () => {
        await toggleIotDevice(b.dataset.id);
        window.renderSmartHomeIot(showFn);
      };
    });
    document.getElementById('iotSaveUrl').onclick = () => {
      const id = document.getElementById('iotSel').value;
      const u = document.getElementById('iotOnUrl').value.trim();
      const list = loadS('ai_nova_iot_v1', DEFAULT_IOT);
      const hit = list.find((x) => x.id === id);
      if (hit && u) { hit.urlOn = u; saveS('ai_nova_iot_v1', list); }
    };
    document.getElementById('iotAllOn').onclick = async () => {
      const list = loadS('ai_nova_iot_v1', DEFAULT_IOT);
      for (const d of list) await toggleIotDevice(d.id, true);
      window.renderSmartHomeIot(showFn);
    };
    document.getElementById('iotAllOff').onclick = async () => {
      const list = loadS('ai_nova_iot_v1', DEFAULT_IOT);
      for (const d of list) await toggleIotDevice(d.id, false);
      window.renderSmartHomeIot(showFn);
    };
  };

  // --- MODULE 2: ADVANCED STUDY & EXAM LAB (#54) ---
  window.renderStudyLab = function (showFn) {
    showFn(`
      <div class="font-semibold text-amber-300 mb-1.5">🎓 Advanced Study & Live Coding Lab</div>
      <div class="flex gap-1.5 mb-2 text-[11px]">
        <button id="slHtmlBtn" class="px-2 py-1 rounded bg-cyan-500/20 border border-cyan-400 text-cyan-200">Live HTML Lab</button>
        <button id="slNotesBtn" class="px-2 py-1 rounded bg-purple-500/20 border border-purple-400 text-purple-200">Export Study Notes</button>
      </div>
      <div id="slBody">
        <textarea id="slHtmlCode" rows="3" class="w-full font-mono bg-slate-950 rounded p-2 text-[11px] text-emerald-300 mb-1.5"><h2 style="color:#22d3ee;font-family:sans-serif;">Hello from Nova Lab!</h2></textarea>
        <button id="slRunHtml" class="px-3 py-1 rounded bg-emerald-500 text-slate-950 font-bold text-xs mb-1.5">Run HTML</button>
        <iframe id="slFrame" class="w-full h-24 rounded bg-slate-900 border border-slate-700"></iframe>
      </div>
    `);
    document.getElementById('slRunHtml').onclick = () => {
      document.getElementById('slFrame').srcdoc = document.getElementById('slHtmlCode').value;
    };
    document.getElementById('slNotesBtn').onclick = () => {
      const txt = (document.getElementById('notesPad') && document.getElementById('notesPad').value) || 'No study notes yet.';
      const w = window.open('', '_blank');
      if (w) { w.document.write('<pre style="font-family:sans-serif;padding:24px;">' + txt.replace(/</g, '&lt;') + '</pre>'); w.print(); }
    };
  };

  // --- MODULE 3: BUSINESS CRM & GST BILLING SUITE (#55) ---
  window.renderBusinessSuite = function (showFn) {
    let crm = loadS('ai_nova_crm_v1', []);
    const draw = () => {
      showFn(`
        <div class="font-semibold text-emerald-300 mb-1.5">💼 Business CRM & Udhar Reminder (${crm.length})</div>
        <div class="flex flex-wrap gap-1 mb-2">
          <input id="crmN" placeholder="Customer Name" class="w-28 bg-slate-800 rounded px-2 py-1 text-xs" />
          <input id="crmP" placeholder="Phone" class="w-24 bg-slate-800 rounded px-2 py-1 text-xs" />
          <input id="crmD" type="number" placeholder="Due ₹" class="w-20 bg-slate-800 rounded px-2 py-1 text-xs" />
          <button id="crmAdd" class="px-2.5 py-1 rounded bg-emerald-500 text-slate-950 font-bold text-xs">+ Add</button>
        </div>
        <div class="space-y-1 max-h-28 overflow-y-auto">
          ${crm.map((c, i) => `
            <div class="flex items-center justify-between p-1.5 bg-slate-800 rounded text-[11px]">
              <span><b>${c.name}</b> • ₹${c.due}</span>
              <div class="flex gap-1.5">
                ${c.phone ? `<a target="_blank" href="https://wa.me/91${c.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('નમસ્તે ' + c.name + ', ₹' + c.due + ' બાકી રકમ માટે યાદ અપાવું છું.')}" class="text-emerald-300 underline">WhatsApp</a>` : ''}
                <button data-i="${i}" class="crm-del text-rose-400">×</button>
              </div>
            </div>
          `).join('')}
        </div>
      `);
      document.getElementById('crmAdd').onclick = () => {
        const name = document.getElementById('crmN').value.trim();
        const phone = document.getElementById('crmP').value.trim();
        const due = Number(document.getElementById('crmD').value || 0);
        if (name) { crm.push({ name, phone, due }); saveS('ai_nova_crm_v1', crm); draw(); }
      };
      document.querySelectorAll('.crm-del').forEach((b) => {
        b.onclick = () => { crm.splice(Number(b.dataset.i), 1); saveS('ai_nova_crm_v1', crm); draw(); };
      });
    };
    draw();
  };

  // --- MODULE 4: OFFLINE GAMES (SNAKE ARCADE PRO WITH SWIPE, HIGH SCORE & SOUND) (#56) ---
  let snakeTimer = null;
  function playGameBeep(freq, dur) {
    try {
      const ctx = typeof getAudioCtx === 'function' ? getAudioCtx() : null;
      if (!ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) {}
  }

  window.renderGamesArcade = function (showFn) {
    if (snakeTimer) clearInterval(snakeTimer);
    let bestScore = loadS('ai_nova_snake_best_v1', 0);
    showFn(`
      <div class="flex items-center justify-between mb-1.5">
        <span class="font-semibold text-purple-300">🐍 Snake Pro</span>
        <span id="snkScore" class="text-amber-300 text-[11px] font-bold">Score: 0 | Best: ${bestScore}</span>
      </div>
      <div class="flex items-center gap-3">
        <canvas id="snkCan" width="195" height="195" class="bg-slate-950 border border-cyan-500/50 rounded-xl touch-none"></canvas>
        <div class="flex flex-col items-center gap-2">
          <div class="grid grid-cols-3 gap-1 w-24 text-xs">
            <div></div><button data-d="U" class="snk-d p-2 bg-slate-800 rounded active:bg-cyan-500/40">▲</button><div></div>
            <button data-d="L" class="snk-d p-2 bg-slate-800 rounded active:bg-cyan-500/40">◀</button><button data-d="D" class="snk-d p-2 bg-slate-800 rounded active:bg-cyan-500/40">▼</button><button data-d="R" class="snk-d p-2 bg-slate-800 rounded active:bg-cyan-500/40">▶</button>
          </div>
          <button id="snkPauseBtn" class="w-full py-1 rounded bg-slate-800 border border-slate-600 text-[10px] text-slate-200">⏸ Pause</button>
        </div>
      </div>
      <div class="text-[10px] text-slate-400 mt-1">Swipe on board or tap arrows • Gold Orb = +30 pts!</div>
    `);
    const can = document.getElementById('snkCan');
    const ctx = can.getContext('2d');
    const G = 15, C = 13;
    let snake = [{ x: 6, y: 6 }], dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 };
    let food = { x: 9, y: 6, gold: false }, score = 0, paused = false, tickMs = 165;

    const setDir = (d) => {
      if (d === 'U' && dir.y === 0) nextDir = { x: 0, y: -1 };
      if (d === 'D' && dir.y === 0) nextDir = { x: 0, y: 1 };
      if (d === 'L' && dir.x === 0) nextDir = { x: -1, y: 0 };
      if (d === 'R' && dir.x === 0) nextDir = { x: 1, y: 0 };
    };
    document.querySelectorAll('.snk-d').forEach((b) => { b.onclick = () => setDir(b.dataset.d); });
    document.getElementById('snkPauseBtn').onclick = (e) => {
      paused = !paused;
      e.target.textContent = paused ? '▶ Resume' : '⏸ Pause';
    };

    // Touch swipe support on canvas
    let tx = 0, ty = 0;
    can.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    can.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
      if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 'R' : 'L');
      else setDir(dy > 0 ? 'D' : 'U');
    }, { passive: true });

    const stepLoop = () => {
      if (!document.getElementById('snkCan')) { clearInterval(snakeTimer); return; }
      if (paused) return;
      dir = nextDir;
      const head = { x: (snake[0].x + dir.x + C) % C, y: (snake[0].y + dir.y + C) % C };
      if (snake.some((s) => s.x === head.x && s.y === head.y)) {
        playGameBeep(180, 0.25);
        snake = [{ x: 6, y: 6 }]; dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 }; score = 0; tickMs = 165;
      } else {
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score += food.gold ? 30 : 10;
          playGameBeep(food.gold ? 980 : 660, 0.08);
          if (score > bestScore) { bestScore = score; saveS('ai_nova_snake_best_v1', bestScore); }
          food = { x: Math.floor(Math.random() * C), y: Math.floor(Math.random() * C), gold: Math.random() < 0.2 };
          if (tickMs > 95) { tickMs -= 4; clearInterval(snakeTimer); snakeTimer = setInterval(stepLoop, tickMs); }
        } else snake.pop();
      }
      document.getElementById('snkScore').textContent = `Score: ${score} | Best: ${bestScore}`;
      ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, 195, 195);
      ctx.fillStyle = food.gold ? '#fde047' : '#f43f5e';
      ctx.beginPath();
      ctx.arc(food.x * G + G / 2, food.y * G + G / 2, food.gold ? 6.5 : 5.5, 0, Math.PI * 2);
      ctx.fill();
      snake.forEach((s, idx) => {
        ctx.fillStyle = idx === 0 ? '#67e8f9' : '#06b6d4';
        ctx.fillRect(s.x * G + 1, s.y * G + 1, G - 2, G - 2);
      });
    };
    snakeTimer = setInterval(stepLoop, tickMs);
  };

  // --- MODULE 5: COMPLETE PRO GAMING SUITE (#57: BOOST, FPS/PING, AIM, DPI/SENS, WIN LOG, ZONE TIMER, CALLOUTS, LAUNCHER) ---
  window.novaGamingMode = false;
  let zoneTimerInt = null;

  window.renderGamingSuite = function (showFn) {
    let matches = loadS('ai_nova_game_matches_v1', []);
    let sens = loadS('ai_nova_game_sens_v1', { general: 95, redDot: 88, scope2x: 78, scope4x: 65, awm: 50, gyro: 120 });

    showFn(`
      <div class="font-semibold text-amber-300 mb-1.5">🎮 All-in-One Pro Gaming Suite</div>
      <div class="flex flex-wrap gap-1 mb-2 text-[10px]">
        <button id="gmAutoPilotBtn" class="px-2 py-1 rounded-lg bg-slate-800 border border-emerald-400/40 text-emerald-200 font-bold">🤖 Auto-Talk: OFF</button>
        <button id="gmBoostBtn" class="px-2 py-1 rounded-lg ${window.novaGamingMode ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 border border-emerald-400/40 text-emerald-200'} font-bold">${window.novaGamingMode ? 'Gaming: ON' : '⚡ Boost'}</button>
        <button id="gmPingBtn" class="px-2 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200">📡 FPS/Ping</button>
        <button id="gmAimBtn" class="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200">🎯 Aim</button>
        <button id="gmReactBtn" class="px-2 py-1 rounded-lg bg-yellow-500/20 border border-yellow-400/40 text-yellow-200">⚡ Reflex</button>
        <button id="gmSensBtn" class="px-2 py-1 rounded-lg bg-purple-500/20 border border-purple-400/40 text-purple-200">⚙️ Sens/DPI</button>
        <button id="gmLogBtn" class="px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200">🏆 K/D Log</button>
        <button id="gmZoneBtn" class="px-2 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200">⏱️ Zone</button>
        <button id="gmCallBtn" class="px-2 py-1 rounded-lg bg-pink-500/20 border border-pink-400/40 text-pink-200">🔊 Callouts</button>
        <button id="gmLaunchBtn" class="px-2 py-1 rounded-lg bg-orange-500/20 border border-orange-400/40 text-orange-200">🚀 Launch</button>
      </div>
      <div id="gmBody" class="rounded-lg bg-slate-950/90 border border-slate-800 p-2 text-xs text-slate-200">
        Tap any gaming tool above (Boost, FPS/Ping, Aim, Sens/DPI, K/D Log, Zone Timer, Callouts, or Game Launcher)!
      </div>
    `);

    const gmBody = document.getElementById('gmBody');

    document.getElementById('gmAutoPilotBtn').onclick = () => { if (typeof window.toggleAutoPilotTalk === 'function') window.toggleAutoPilotTalk(); };
    document.getElementById('gmBoostBtn').onclick = () => {
      window.novaGamingMode = !window.novaGamingMode;
      if (typeof set5gMode === 'function' && window.novaGamingMode) set5gMode(true);
      if (typeof setFocusMode === 'function') setFocusMode(window.novaGamingMode);
      window.renderGamingSuite(showFn);
    };

    document.getElementById('gmPingBtn').onclick = async () => {
      gmBody.textContent = '📡 Measuring FPS & 5G Ping...';
      let frames = 0;
      const t0 = performance.now();
      const countFps = () => new Promise((res) => {
        const step = () => {
          frames++;
          if (performance.now() - t0 >= 1000) res(frames);
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      const p0 = performance.now();
      let pingMs = 'N/A';
      try {
        await fetch('https://1.1.1.1/cdn-cgi/trace', { mode: 'no-cors', cache: 'no-store' });
        pingMs = Math.round(performance.now() - p0) + ' ms';
      } catch (e) { pingMs = 'Offline'; }
      const fps = await countFps();
      gmBody.innerHTML = `🚀 <b>Live Telemetry:</b> ${fps} FPS &nbsp;|&nbsp; Ping: <b>${pingMs}</b> &nbsp;|&nbsp; Cores: ${navigator.hardwareConcurrency || 4}`;
    };

    document.getElementById('gmAimBtn').onclick = () => {
      let bestAim = loadS('ai_nova_aim_best_v1', 0);
      let hits = 0, misses = 0, combo = 0, totalMs = 0, timeLeft = 30, proMode = false, lastT = performance.now();
      let aimClock = null, proMoveInt = null;

      const renderAim = () => {
        gmBody.innerHTML = `
          <div class="flex justify-between items-center mb-1 text-[11px]">
            <span>🎯 <b>30s Ranked</b> | <button id="aimModeBtn" class="underline text-amber-300">${proMode ? 'Pro: Moving' : 'Normal'}</button></span>
            <span id="aimStat" class="text-cyan-300">Hits: 0 | 30s | Best: ${bestAim}</span>
          </div>
          <div id="aimArena" class="relative w-full h-36 bg-slate-900 rounded-lg border border-cyan-500/30 overflow-hidden cursor-crosshair">
            <button id="aimTarget" class="absolute w-7 h-7 rounded-full bg-rose-500 border-2 border-amber-300 shadow-[0_0_12px_rgba(244,63,94,0.9)]"></button>
          </div>
        `;
        const arena = document.getElementById('aimArena');
        const tgt = document.getElementById('aimTarget');
        const moveTgt = () => {
          if (!arena) return;
          const x = Math.floor(Math.random() * Math.max(20, arena.clientWidth - 32));
          const y = Math.floor(Math.random() * Math.max(20, arena.clientHeight - 32));
          tgt.style.left = x + 'px';
          tgt.style.top = y + 'px';
          lastT = performance.now();
        };
        moveTgt();

        document.getElementById('aimModeBtn').onclick = () => {
          proMode = !proMode;
          if (aimClock) clearInterval(aimClock);
          if (proMoveInt) clearInterval(proMoveInt);
          hits = 0; misses = 0; combo = 0; totalMs = 0; timeLeft = 30;
          renderAim();
        };

        if (proMode) proMoveInt = setInterval(moveTgt, 950);
        aimClock = setInterval(() => {
          if (!document.getElementById('aimArena')) { clearInterval(aimClock); clearInterval(proMoveInt); return; }
          timeLeft--;
          const stat = document.getElementById('aimStat');
          if (stat) stat.textContent = `Hits: ${hits} (x${combo}) | ${timeLeft}s | Best: ${bestAim}`;
          if (timeLeft <= 0) {
            clearInterval(aimClock); clearInterval(proMoveInt);
            if (hits > bestAim) { bestAim = hits; saveS('ai_nova_aim_best_v1', bestAim); }
            const acc = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 0;
            gmBody.innerHTML = `<div class="text-center py-3"><div class="text-sm font-bold text-amber-300">🏆 Round Over! Hits: ${hits} | Accuracy: ${acc}% | Best: ${bestAim}</div><button id="aimRetry" class="mt-2 px-3 py-1 rounded bg-cyan-500 text-slate-950 font-bold">Play Again</button></div>`;
            document.getElementById('aimRetry').onclick = () => document.getElementById('gmAimBtn').click();
          }
        }, 1000);

        arena.onclick = (e) => { if (e.target === arena) { misses++; combo = 0; } };
        tgt.onclick = (e) => {
          e.stopPropagation();
          const dt = Math.round(performance.now() - lastT);
          hits++; combo++; totalMs += dt;
          playGameBeep(740 + Math.min(combo * 30, 400), 0.05);
          const stat = document.getElementById('aimStat');
          if (stat) stat.textContent = `Hits: ${hits} (x${combo}) | ${Math.round(totalMs / hits)}ms | ${timeLeft}s`;
          moveTgt();
        };
      };
      renderAim();
    };


    document.getElementById('gmReactBtn').onclick = () => {
      let bestMs = loadS('ai_nova_react_best_v1', 9999);
      let state = 'idle', startT = 0, waitTimer = null;
      gmBody.innerHTML = `
        <div class="flex justify-between mb-1 text-[11px]"><span>⚡ Reflex Speed Test</span><span id="rxBest" class="text-amber-300">Best: ${bestMs === 9999 ? '--' : bestMs + 'ms'}</span></div>
        <button id="rxBox" class="w-full h-24 rounded-xl bg-slate-800 border border-cyan-500/40 font-bold text-sm text-white transition">Tap to Start!</button>
      `;
      const box = document.getElementById('rxBox');
      box.onclick = () => {
        if (state === 'idle' || state === 'done') {
          state = 'waiting';
          box.className = 'w-full h-24 rounded-xl bg-rose-600 font-bold text-sm text-white';
          box.textContent = 'Wait for GREEN...';
          waitTimer = setTimeout(() => {
            state = 'ready';
            startT = performance.now();
            box.className = 'w-full h-24 rounded-xl bg-emerald-500 font-bold text-base text-slate-950';
            box.textContent = 'TAP NOW!';
          }, 1200 + Math.random() * 2200);
        } else if (state === 'waiting') {
          clearTimeout(waitTimer);
          state = 'done';
          box.className = 'w-full h-24 rounded-xl bg-amber-500 font-bold text-sm text-slate-950';
          box.textContent = 'Too Early! Tap to Retry';
        } else if (state === 'ready') {
          const ms = Math.round(performance.now() - startT);
          state = 'done';
          playGameBeep(880, 0.08);
          if (ms < bestMs) { bestMs = ms; saveS('ai_nova_react_best_v1', bestMs); }
          const rank = ms < 200 ? '🔥 Pro Reflex!' : ms < 280 ? '⚡ Fast!' : '👍 Good!';
          box.className = 'w-full h-24 rounded-xl bg-cyan-500 font-bold text-sm text-slate-950';
          box.textContent = `${ms} ms (${rank}) — Tap Again`;
          document.getElementById('rxBest').textContent = `Best: ${bestMs}ms`;
        }
      };
    };

    document.getElementById('gmSensBtn').onclick = () => {
      gmBody.innerHTML = `
        <div class="grid grid-cols-3 gap-1.5 mb-2 text-[11px]">
          <label>Gen <input id="sGen" type="number" value="${sens.general}" class="w-12 bg-slate-800 rounded px-1" /></label>
          <label>RedDot <input id="sRed" type="number" value="${sens.redDot}" class="w-12 bg-slate-800 rounded px-1" /></label>
          <label>2x <input id="s2x" type="number" value="${sens.scope2x}" class="w-12 bg-slate-800 rounded px-1" /></label>
          <label>4x <input id="s4x" type="number" value="${sens.scope4x}" class="w-12 bg-slate-800 rounded px-1" /></label>
          <label>AWM <input id="sAwm" type="number" value="${sens.awm}" class="w-12 bg-slate-800 rounded px-1" /></label>
          <label>Gyro <input id="sGyr" type="number" value="${sens.gyro}" class="w-12 bg-slate-800 rounded px-1" /></label>
        </div>
        <div class="flex items-center gap-2">
          <button id="sSave" class="px-2.5 py-1 rounded bg-purple-500 text-white font-bold">Save</button>
          <span class="text-[10px] text-cyan-300">Vivo Y51 Recommended DPI: 420–480</span>
        </div>
      `;
      document.getElementById('sSave').onclick = () => {
        sens = {
          general: Number(document.getElementById('sGen').value),
          redDot: Number(document.getElementById('sRed').value),
          scope2x: Number(document.getElementById('s2x').value),
          scope4x: Number(document.getElementById('s4x').value),
          awm: Number(document.getElementById('sAwm').value),
          gyro: Number(document.getElementById('sGyr').value)
        };
        saveS('ai_nova_game_sens_v1', sens);
        gmBody.textContent = '✓ Sensitivity & Gyro preset saved!';
      };
    };

    document.getElementById('gmLogBtn').onclick = () => {
      const drawLog = () => {
        const wins = matches.filter((m) => m.win).length;
        const kills = matches.reduce((s, m) => s + (m.kills || 0), 0);
        const deaths = Math.max(1, matches.length - wins);
        const kd = (kills / deaths).toFixed(2);
        gmBody.innerHTML = `
          <div class="mb-1.5 text-amber-300">🏆 Matches: ${matches.length} | Wins: ${wins} | Kills: ${kills} | K/D: ${kd}</div>
          <div class="flex gap-1 mb-1.5">
            <input id="mKills" type="number" placeholder="Kills" class="w-16 bg-slate-800 rounded px-2 py-1" />
            <label class="flex items-center gap-1"><input id="mWin" type="checkbox" /> Booyah/Win</label>
            <button id="mAdd" class="px-2 py-1 rounded bg-amber-400 text-slate-950 font-bold">+ Log</button>
          </div>
        `;
        document.getElementById('mAdd').onclick = () => {
          matches.push({ kills: Number(document.getElementById('mKills').value || 0), win: document.getElementById('mWin').checked, d: new Date().toLocaleDateString() });
          saveS('ai_nova_game_matches_v1', matches);
          drawLog();
        };
      };
      drawLog();
    };

    document.getElementById('gmZoneBtn').onclick = () => {
      const startZone = (sec) => {
        if (zoneTimerInt) clearInterval(zoneTimerInt);
        let rem = sec;
        const lbl = document.getElementById('znLbl');
        zoneTimerInt = setInterval(() => {
          rem--;
          if (lbl) lbl.textContent = `⏱️ Zone closing in: ${rem}s`;
          if (rem <= 0) {
            clearInterval(zoneTimerInt);
            if (typeof playChime === 'function') playChime();
            if (typeof speak === 'function') speak('ઝોન બંધ થઈ રહ્યો છે, સેફ ઝોનમાં જાઓ!');
          }
        }, 1000);
      };
      gmBody.innerHTML = `
        <div id="znLbl" class="mb-2 text-sky-300 font-semibold">⏱️ Zone / Match Timer: Ready</div>
        <div class="flex gap-1.5">
          <button data-s="30" class="zn-b px-2 py-1 rounded bg-slate-800 border border-sky-400/40">30s</button>
          <button data-s="60" class="zn-b px-2 py-1 rounded bg-slate-800 border border-sky-400/40">60s</button>
          <button data-s="120" class="zn-b px-2 py-1 rounded bg-slate-800 border border-sky-400/40">2m</button>
        </div>
      `;
      gmBody.querySelectorAll('.zn-b').forEach((b) => { b.onclick = () => startZone(Number(b.dataset.s)); });
    };

    document.getElementById('gmCallBtn').onclick = () => {
      const lines = ['રશ કરો! (Rush Now)', 'કવર લો! (Take Cover)', 'રિવાઈવ આપો! (Revive Me)', 'બૂયાહ! (GG Victory)'];
      gmBody.innerHTML = `<div class="grid grid-cols-2 gap-1.5">${lines.map((l) => `<button class="co-b p-1.5 rounded bg-slate-800 border border-pink-400/30 text-pink-200 text-left">${l}</button>`).join('')}</div>`;
      gmBody.querySelectorAll('.co-b').forEach((b) => { b.onclick = () => { if (typeof speak === 'function') speak(b.textContent); }; });
    };

    document.getElementById('gmLaunchBtn').onclick = () => {
      const games = [
        { name: 'Free Fire India', url: 'https://play.google.com/store/apps/details?id=com.garena.game.ffi&hl=en_IN' },
        { name: 'BGMI', url: 'https://play.google.com/store/apps/details?id=com.pubg.imobile' },
        { name: 'COD Mobile', url: 'https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter' }
      ];
      gmBody.innerHTML = `<div class="flex flex-wrap gap-1.5">${games.map((g) => `<button data-n="${g.name}" data-u="${g.url}" class="gl-b px-2.5 py-1.5 rounded bg-orange-500/20 border border-orange-400/40 text-orange-200 font-semibold">🚀 ${g.name}</button>`).join('')}</div>`;
      gmBody.querySelectorAll('.gl-b').forEach((b) => {
        b.onclick = () => {
          if (window.NovaAndroid && window.NovaAndroid.launchApp(b.dataset.n)) return;
          window.open(b.dataset.u, '_blank', 'noopener,noreferrer');
        };
      });
    };
  };


  // --- MODULE 6: COMMAND CHEAT-SHEET (#58) & MAX SYSTEM DIAGNOSTICS (#59) ---
  window.renderCommandGuide = function (showFn) {
    const cmds = [
      'હેલો નોવા', 'મારું લોકેશન', 'કેમેરા ખોલ', 'આ શું છે?',
      'પેટ્રોલ 500 રૂપિયા લખ', 'આજનો ખર્ચ', '6:30 નું એલાર્મ મૂક',
      'ટોર્ચ ચાલુ કર', 'લાઈટ ચાલુ કર', 'ગેમિંગ મોડ ચાલુ કર',
      'મારી જગ્યાએ વાત કર', 'ફેક કોલ ચાલુ કર', 'SOS', 'બધા ફીચર્સ બંધ કર'
    ];
    showFn(`
      <div class="font-semibold text-cyan-300 mb-1.5">📜 Gujarati &amp; English Voice Commands (Tap to Run)</div>
      <div class="flex flex-wrap gap-1.5">
        ${cmds.map((c) => `<button class="cg-chip px-2 py-1 rounded-lg bg-slate-800 border border-cyan-500/30 text-cyan-200 text-[11px]">${c}</button>`).join('')}
      </div>
    `);
    document.querySelectorAll('.cg-chip').forEach((b) => {
      b.onclick = () => {
        const sm = document.getElementById('novaSuiteModal');
        if (sm) sm.classList.add('hidden');
        if (typeof handleCommand === 'function') handleCommand(b.textContent);
      };
    });
  };

  window.renderMaxDiagnostics = async function (showFn) {
    showFn('🛡️ Scanning all Nova v7.0 MAX subsystems...');
    const checks = [
      ['5G / Network', navigator.onLine ? 'ONLINE ✓' : 'OFFLINE'],
      ['Offline Cache (SW)', ('serviceWorker' in navigator) ? 'READY ✓' : 'N/A'],
      ['Owner PIN Shield', localStorage.getItem('ai_nova_pin_hash_v2') ? 'LOCKED ✓' : 'NOT SET'],
      ['GPS Sensor', ('geolocation' in navigator) ? 'AVAILABLE ✓' : 'N/A'],
      ['Camera & Mic', (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ? 'AVAILABLE ✓' : 'N/A'],
      ['24×7 WakeLock', ('wakeLock' in navigator) ? 'SUPPORTED ✓' : 'STANDARD']
    ];
    let batTxt = 'N/A';
    try {
      if (navigator.getBattery) {
        const b = await navigator.getBattery();
        batTxt = Math.round(b.level * 100) + '% ' + (b.charging ? '⚡' : '');
      }
    } catch (e) {}
    checks.push(['Battery Health', batTxt]);
    showFn(`
      <div class="font-semibold text-emerald-300 mb-1.5">🛡️ Nova v7.0 MAX Diagnostics</div>
      <div class="grid grid-cols-2 gap-1.5 text-[11px]">
        ${checks.map(([k, v]) => `<div class="p-1.5 rounded bg-slate-800 flex justify-between"><span class="text-slate-400">${k}</span><span class="text-emerald-300 font-bold">${v}</span></div>`).join('')}
      </div>
    `);
  };


  // --- MODULE 7: LIVE GPS SPEEDOMETER, STEP SENSOR (#60) & MAX POWER ALL-IN-ONE ---
  window.renderMaxSensors = function (showFn) {
    showFn(`
      <div class="font-semibold text-cyan-300 mb-1.5">🧭 Live Speedometer &amp; Motion Sensors</div>
      <div id="spdOut" class="text-lg font-bold text-amber-300 mb-1">0 km/h • Waiting GPS...</div>
      <div id="motOut" class="text-xs text-emerald-300 mb-2">Motion Steps: Ready</div>
      <button id="maxAllBtn" class="w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 via-cyan-400 to-purple-500 text-slate-950 font-bold text-xs">⚡ ACTIVATE MAX POWER (5G + 24×7 + Auto-Chat + Voice)</button>
    `);
    if ('geolocation' in navigator) {
      navigator.geolocation.watchPosition(
        (pos) => {
          const el = document.getElementById('spdOut');
          if (!el) return;
          const kmh = pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : 0;
          el.textContent = `${kmh} km/h • Accuracy: ${Math.round(pos.coords.accuracy || 0)}m`;
        },
        () => {},
        { enableHighAccuracy: true }
      );
    }
    let stepLive = loadS('ai_nova_steps_v1', 0);
    let lastAcc = 0;
    window.addEventListener('devicemotion', (ev) => {
      const a = ev.accelerationIncludingGravity;
      const el = document.getElementById('motOut');
      if (!a || !el) return;
      const mag = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2);
      if (Math.abs(mag - lastAcc) > 6.5) {
        stepLive++;
        saveS('ai_nova_steps_v1', stepLive);
        el.textContent = `Motion Steps: ${stepLive}`;
      }
      lastAcc = mag;
    }, { passive: true });

    document.getElementById('maxAllBtn').onclick = () => {
      if (typeof set5gMode === 'function') set5gMode(true);
      window.nova247Active = true;
      window.novaAutoListen = true;
      const ab = document.getElementById('autoListenBtn');
      if (ab) ab.textContent = 'Auto-Chat: ON';
      if (typeof addMessage === 'function') addMessage('nova', '⚡ MAX POWER ACTIVATED! 5G Lock + 24×7 Live + Auto-Chat + Human Brain ON!');
      if (typeof speak === 'function') speak('મેક્સ પાવર એક્ટિવેટ થઈ ગયો છે! બધા જ ફીચર્સ ફુલ સ્પીડમાં ચાલુ છે.');
    };
  };

})();
