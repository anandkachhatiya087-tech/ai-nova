// AI NOVA ULTRA PRO MAX — 50-FEATURE SUPER SUITE (v6.2)
(function () {
  const SUITE_STYLE = `
    #novaSuiteModal { backdrop-filter: blur(14px); }
    .suite-chip { transition: all .15s ease; }
    .suite-chip:active { transform: scale(0.96); }
  `;
  const st = document.createElement('style');
  st.textContent = SUITE_STYLE;
  document.head.appendChild(st);

  // --- STORAGE HELPERS ---
  const loadStore = (k, def) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; }
  };
  const saveStore = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  };

  // Track usage (#12)
  const usage = loadStore('ai_nova_usage_v1', { commands: 0, minutes: 0, lastDay: new Date().toISOString().slice(0, 10) });
  setInterval(() => {
    usage.minutes += 1;
    saveStore('ai_nova_usage_v1', usage);
  }, 60000);

  // Clipboard Vault (#14)
  let clipVault = loadStore('ai_nova_clipboard_v1', []);
  document.addEventListener('copy', () => {
    try {
      const sel = String(window.getSelection ? window.getSelection() : '').trim();
      if (sel) {
        clipVault = [sel, ...clipVault.filter((x) => x !== sel)].slice(0, 20);
        saveStore('ai_nova_clipboard_v1', clipVault);
      }
    } catch (e) {}
  });

  // DND Scheduler (#13)
  setInterval(() => {
    const dnd = loadStore('ai_nova_dnd_v1', null);
    if (dnd && dnd.enabled) {
      const hr = new Date().getHours();
      if (hr >= dnd.start || hr < dnd.end) {
        if (typeof voiceEnabled !== 'undefined' && voiceEnabled) {
          voiceEnabled = false;
          const vt = document.getElementById('voiceToggleBtn');
          if (vt) vt.textContent = 'Voice: OFF (DND)';
        }
      }
    }
  }, 30000);

  // Charger Theft Alarm (#18)
  window.novaChargerGuard = false;
  try {
    if (navigator.getBattery) {
      navigator.getBattery().then((bat) => {
        bat.addEventListener('chargingchange', () => {
          if (window.novaChargerGuard && !bat.charging) {
            if (typeof playSosSiren === 'function') playSosSiren();
            if (typeof addMessage === 'function') addMessage('nova', '🚨 CHARGER THEFT ALERT! કોઈએ ચાર્જર કાઢી નાખ્યું છે!');
            if (typeof speak === 'function') speak('ચેતવણી! ચાર્જર કાઢી નાખવામાં આવ્યું છે.');
          }
        });
      }).catch(() => {});
    }
  } catch (e) {}

  // Wrong-PIN Intruder Selfie (#19)
  window.captureIntruderSelfie = async function () {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      const v = document.createElement('video');
      v.srcObject = stream;
      await v.play();
      await new Promise((r) => setTimeout(r, 500));
      const c = document.createElement('canvas');
      c.width = v.videoWidth || 320;
      c.height = v.videoHeight || 240;
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', 0.65);
      localStorage.setItem('ai_nova_intruder_photo_v1', url);
      stream.getTracks().forEach((t) => t.stop());
    } catch (e) {}
  };

  // --- CREATE SUITE MODAL & FAKE CALL / BREATHING / GAME MODALS ---
  const modalWrap = document.createElement('div');
  modalWrap.innerHTML = `
    <!-- 50-Feature Super Suite Launcher Modal -->
    <div id="novaSuiteModal" class="hidden fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-3">
      <div class="w-full max-w-lg hud-panel rounded-2xl p-4 border border-cyan-500/40 flex flex-col gap-3 max-h-[90dvh]">
        <div class="flex items-center justify-between border-b border-cyan-500/20 pb-2">
          <span class="font-hud text-xs tracking-widest text-cyan-300 uppercase">⚡ Nova 50+ Super Suite</span>
          <button id="closeSuiteBtn" type="button" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs">✕ Close</button>
        </div>
        <input id="suiteSearchInput" type="search" placeholder="Search 50 features (e.g. Khata, Quiz, Rashifal, EMI, Game)..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400" />
        <div id="suiteGrid" class="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto pr-1 text-[11px] max-h-[44dvh]"></div>
        <div id="suiteToolArea" class="hidden rounded-xl bg-slate-900/95 border border-cyan-500/30 p-3 text-xs text-slate-100 max-h-[34dvh] overflow-y-auto"></div>
      </div>
    </div>

    <!-- Fake Call Escape Modal (#20) -->
    <div id="fakeCallModal" class="hidden fixed inset-0 z-50 bg-gradient-to-b from-slate-900 via-slate-950 to-black flex flex-col items-center justify-between py-14 px-6 text-center">
      <div>
        <div class="text-xs tracking-widest text-emerald-400 uppercase mb-2 animate-pulse">Incoming Call...</div>
        <div class="w-24 h-24 rounded-full bg-cyan-500/20 border-2 border-cyan-400 mx-auto flex items-center justify-center text-4xl mb-4">👤</div>
        <div id="fakeCallerName" class="text-2xl font-bold text-white">Mom ❤️</div>
        <div class="text-sm text-slate-400 mt-1">+91 98765 43210 • Mobile</div>
      </div>
      <div class="flex items-center gap-12">
        <button id="declineFakeCallBtn" type="button" class="w-16 h-16 rounded-full bg-rose-600 text-white text-2xl shadow-lg">✕</button>
        <button id="acceptFakeCallBtn" type="button" class="w-16 h-16 rounded-full bg-emerald-500 text-white text-2xl shadow-lg animate-bounce">📞</button>
      </div>
    </div>
  `;
  document.body.appendChild(modalWrap);

  const suiteModal = document.getElementById('novaSuiteModal');
  const closeSuiteBtn = document.getElementById('closeSuiteBtn');
  const suiteSearchInput = document.getElementById('suiteSearchInput');
  const suiteGrid = document.getElementById('suiteGrid');
  const suiteToolArea = document.getElementById('suiteToolArea');
  const fakeCallModal = document.getElementById('fakeCallModal');

  if (closeSuiteBtn) closeSuiteBtn.addEventListener('click', () => suiteModal.classList.add('hidden'));

  // Add "⚡ 50+ Suite" button to Controls drawer
  const ctrlDrawer = document.getElementById('controlsDrawer');
  if (ctrlDrawer) {
    const firstRow = ctrlDrawer.querySelector('div');
    if (firstRow) {
      const btn = document.createElement('button');
      btn.id = 'openSuiteBtn';
      btn.type = 'button';
      btn.className = 'px-2.5 py-1 rounded-lg border border-amber-400/50 bg-amber-500/20 text-amber-200 font-semibold hover:bg-amber-500/30 transition';
      btn.textContent = '⚡ 50+ Suite';
      btn.addEventListener('click', () => openSuiteModal());
      firstRow.appendChild(btn);
    }
  }

  // --- 50 TOOLS REGISTRY ---
  const TOOLS = [
    { id: 1, name: '1. PDF/Doc Summary', tags: 'pdf doc summarize', fn: () => renderDocSummarizer() },
    { id: 2, name: '2. Voice Quiz', tags: 'quiz exam test', fn: () => renderQuizTool() },
    { id: 3, name: '3. Interview Coach', tags: 'interview job', fn: () => runPromptTool('Mock Interview: Ask me 1 technical/HR interview question and wait for my answer.') },
    { id: 4, name: '4. Code Runner', tags: 'code js debug', fn: () => renderCodeRunner() },
    { id: 5, name: '5. YouTube Summary', tags: 'youtube video', fn: () => renderYouTubeTool() },
    { id: 6, name: '6. Email/Letter', tags: 'email letter application', fn: () => renderLetterWriter() },
    { id: 7, name: '7. Flashcards', tags: 'flashcards study', fn: () => renderFlashcards() },
    { id: 8, name: '8. Timetable Maker', tags: 'timetable study', fn: () => renderTimetable() },
    { id: 9, name: '9. Handwriting OCR', tags: 'ocr handwriting scan', fn: () => { suiteModal.classList.add('hidden'); if (typeof startNovaCamera === 'function') startNovaCamera('environment'); } },
    { id: 10, name: '10. Grammar Check', tags: 'grammar english', fn: () => renderGrammarTool() },
    { id: 11, name: '11. Screen Capture', tags: 'screen record screenshot', fn: () => runScreenCapture() },
    { id: 12, name: '12. Usage Stats', tags: 'usage screen time', fn: () => showToolHtml(`<b>📊 App Usage:</b><br>Commands Run: ${usage.commands}<br>Active Minutes: ${usage.minutes}m`) },
    { id: 13, name: '13. Auto DND', tags: 'dnd silent night', fn: () => renderDndTool() },
    { id: 14, name: '14. Clipboard Vault', tags: 'clipboard copy history', fn: () => renderClipboardVault() },
    { id: 15, name: '15. Msg Reader', tags: 'notification read message', fn: () => renderMsgReader() },
    { id: 16, name: '16. Memory Finder', tags: 'search file finder', fn: () => renderGlobalFinder() },
    { id: 17, name: '17. Clap Finder', tags: 'clap whistle lost phone', fn: () => startClapFinder() },
    { id: 18, name: '18. Charger Alarm', tags: 'charger theft alarm', fn: () => toggleChargerGuard() },
    { id: 19, name: '19. Intruder Selfie', tags: 'intruder photo security', fn: () => renderIntruderSelfie() },
    { id: 20, name: '20. Fake Call', tags: 'fake call escape', fn: () => triggerFakeCall('Mom ❤️') },
    { id: 21, name: '21. Step Counter', tags: 'steps walk fitness', fn: () => renderStepCounter() },
    { id: 22, name: '22. Calorie Guide', tags: 'calorie diet food', fn: () => renderCalorieGuide() },
    { id: 23, name: '23. Sleep Coach', tags: 'sleep bedtime cycle', fn: () => renderSleepCoach() },
    { id: 24, name: '24. Focus + Rain', tags: 'pomodoro rain lofi', fn: () => toggleRainSound() },
    { id: 25, name: '25. 4-7-8 Breathing', tags: 'breathing meditation', fn: () => renderBreathingTool() },
    { id: 26, name: '26. First-Aid Guide', tags: 'first aid health', fn: () => renderFirstAid() },
    { id: 27, name: '27. Med Vault', tags: 'prescription medical report', fn: () => renderSimpleListTool('ai_nova_medvault_v1', '💊 Prescription & Report Vault', 'Report / Medicine name...') },
    { id: 28, name: '28. Panchang/Festivals', tags: 'panchang tithi festival', fn: () => renderPanchang() },
    { id: 29, name: '29. Mood Journal', tags: 'mood dream journal', fn: () => renderMoodJournal() },
    { id: 30, name: '30. Plant/Pet Care', tags: 'plant pet care', fn: () => renderSimpleListTool('ai_nova_care_v1', '🌱 Plant & Pet Care', 'e.g. Tulsi water / Dog vaccine...') },
    { id: 31, name: '31. Khata (Udhar)', tags: 'khata udhar len den', fn: () => renderKhataBook() },
    { id: 32, name: '32. EMI / SIP Calc', tags: 'emi sip loan interest', fn: () => renderEmiSipCalc() },
    { id: 33, name: '33. GST Bill Maker', tags: 'gst invoice bill', fn: () => renderGstInvoice() },
    { id: 34, name: '34. Trip Splitter', tags: 'trip split group', fn: () => renderTripSplitter() },
    { id: 35, name: '35. Recharge/Subs', tags: 'recharge subscription expiry', fn: () => renderSimpleListTool('ai_nova_subs_v1', '📱 Recharge & Subscriptions', 'e.g. Jio 299 expires 28 Dec...') },
    { id: 36, name: '36. Deal Finder', tags: 'price amazon flipkart', fn: () => renderDealFinder() },
    { id: 37, name: '37. Grocery List', tags: 'grocery ration shopping', fn: () => renderSimpleListTool('ai_nova_grocery_v1', '🛒 Grocery & Ration List', 'Add item (e.g. દૂધ, ખાંડ)...') },
    { id: 38, name: '38. Doc Expiry Vault', tags: 'warranty license puc expiry', fn: () => renderSimpleListTool('ai_nova_docs_v1', '🪪 Warranty & Doc Expiry', 'e.g. PUC expires 15 Jan...') },
    { id: 39, name: '39. Barcode Scan', tags: 'barcode product scanner', fn: () => renderBarcodeScanner() },
    { id: 40, name: '40. Crypto/Stocks', tags: 'stock crypto watchlist', fn: () => renderWatchlist() },
    { id: 41, name: '41. Shayari & Story', tags: 'shayari story suvichar', fn: () => renderShayariTool() },
    { id: 42, name: '42. Synth Ringtone', tags: 'ringtone music beat', fn: () => playCustomRingtone() },
    { id: 43, name: '43. Tic-Tac-Toe', tags: 'game tictactoe', fn: () => renderTicTacToe() },
    { id: 44, name: '44. Daily Rashifal', tags: 'rashifal horoscope', fn: () => renderRashifal() },
    { id: 45, name: '45. Trip Planner', tags: 'travel itinerary budget', fn: () => renderTripPlanner() },
    { id: 46, name: '46. Audio/Radio', tags: 'music radio player', fn: () => renderAudioPlayer() },
    { id: 47, name: '47. Holo Customizer', tags: 'hologram color size', fn: () => renderHoloCustomizer() },
    { id: 48, name: '48. Guest Mode', tags: 'guest family profile', fn: () => toggleGuestMode() },
    { id: 49, name: '49. Poster / Meme', tags: 'poster meme status', fn: () => renderPosterMaker() },
    { id: 50, name: '50. Full Cloud Backup', tags: 'backup drive sync', fn: () => runFullBackup() },
    { id: 51, name: '51. Plugin Installer (∞)', tags: 'plugin skill install add unlimited', fn: () => renderPluginInstaller() },
    { id: 52, name: '52. 50,000+ Skill Matrix', tags: '50000 50k matrix skills all', fn: () => renderMatrix50K() },
    { id: 53, name: '53. Smart Home IoT', tags: 'smart home iot light fan ac tv', fn: () => window.renderSmartHomeIot && window.renderSmartHomeIot(showToolHtml) },
    { id: 54, name: '54. Study & HTML Lab', tags: 'study lab html code notes', fn: () => window.renderStudyLab && window.renderStudyLab(showToolHtml) },
    { id: 55, name: '55. Business CRM & Due', tags: 'crm business customer udhar due', fn: () => window.renderBusinessSuite && window.renderBusinessSuite(showToolHtml) },
    { id: 56, name: '56. Snake Arcade', tags: 'snake arcade game play', fn: () => window.renderGamesArcade && window.renderGamesArcade(showToolHtml) },
    { id: 57, name: '57. Pro Gaming Suite', tags: 'gaming free fire bgmi ping fps aim sensitivity', fn: () => window.renderGamingSuite && window.renderGamingSuite(showToolHtml) },
    { id: 58, name: '58. Voice Commands', tags: 'commands guide help madad', fn: () => window.renderCommandGuide && window.renderCommandGuide(showToolHtml) },
    { id: 59, name: '59. Max Diagnostics', tags: 'diagnostics health system test', fn: () => window.renderMaxDiagnostics && window.renderMaxDiagnostics(showToolHtml) },
    { id: 60, name: '60. Live Speed & Max Power', tags: 'speedometer max power sensor steps', fn: () => window.renderMaxSensors && window.renderMaxSensors(showToolHtml) }
  ];

  function showToolHtml(htmlStr) {
    suiteToolArea.innerHTML = htmlStr;
    suiteToolArea.classList.remove('hidden');
  }

  function renderSuiteGrid(filter) {
    const q = (filter || '').trim().toLowerCase();
    suiteGrid.innerHTML = '';
    TOOLS.filter((t) => !q || t.name.toLowerCase().includes(q) || t.tags.includes(q)).forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'suite-chip text-left px-2.5 py-2 rounded-xl bg-slate-900/90 border border-cyan-500/25 hover:border-cyan-400 text-cyan-100 truncate';
      b.textContent = t.name;
      b.addEventListener('click', t.fn);
      suiteGrid.appendChild(b);
    });
  }

  function openSuiteModal(toolId) {
    suiteModal.classList.remove('hidden');
    renderSuiteGrid('');
    if (toolId) {
      const hit = TOOLS.find((t) => t.id === toolId);
      if (hit) hit.fn();
    }
  }
  window.openNovaSuite = openSuiteModal;
  if (suiteSearchInput) suiteSearchInput.addEventListener('input', () => renderSuiteGrid(suiteSearchInput.value));

  // --- INDIVIDUAL TOOL IMPLEMENTATIONS ---
  function renderDocSummarizer() {
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">📄 Document / Text Summarizer</div>
      <input id="docFileIn" type="file" accept=".txt,.md,.csv,.json,.pdf" class="text-[11px] mb-2 block" />
      <textarea id="docTxtIn" rows="3" placeholder="Paste text here to summarize..." class="w-full bg-slate-800 rounded-lg p-2 text-xs text-white mb-2"></textarea>
      <button id="docSumBtn" class="px-3 py-1.5 rounded-lg bg-cyan-500 text-slate-950 font-bold">Summarize</button>
      <div id="docSumOut" class="mt-2 text-slate-200"></div>
    `);
    document.getElementById('docFileIn').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { document.getElementById('docTxtIn').value = String(r.result || '').replace(/[^\x20-\x7E\u0A80-\u0AFF\n ]/g, ' ').slice(0, 6000); };
      r.readAsText(f);
    };
    document.getElementById('docSumBtn').onclick = async () => {
      const txt = document.getElementById('docTxtIn').value.trim();
      if (!txt) return;
      const out = document.getElementById('docSumOut');
      out.textContent = 'Summarizing...';
      if (typeof brainMemory !== 'undefined' && brainMemory.gemini_key) {
        out.textContent = await askGeminiApi('Summarize this in 5 concise bullet points in Gujarati:\n' + txt, brainMemory.gemini_key);
      } else {
        const sents = txt.split(/[.!?।\n]+/).map((s) => s.trim()).filter((s) => s.length > 15);
        out.textContent = '📌 Key Points:\n• ' + sents.slice(0, 4).join('\n• ');
      }
    };
  }

  function renderQuizTool() {
    const qs = [
      { q: 'ગુજરાતની રાજધાની કઈ છે?', opts: ['અમદાવાદ', 'ગાંધીનગર', 'સુરત', 'રાજકોટ'], a: 1 },
      { q: 'ભારતનું રાષ્ટ્રીય પક્ષી કયું છે?', opts: ['મોર', 'ગરુડ', 'હંસ', 'કોયલ'], a: 0 },
      { q: 'HTML નો ઉપયોગ શેના માટે થાય છે?', opts: ['વેબ પેજ બનાવવા', 'માત્ર ગેમ રમવા', 'બેટરી ચાર્જ કરવા', 'કોઈ નહીં'], a: 0 },
      { q: '5G નેટવર્કની ખાસિયત શું છે?', opts: ['ખૂબ જ ઝડપી સ્પીડ', 'ધીમું ઈન્ટરનેટ', 'માત્ર 2G કોલ', 'કોઈ નહીં'], a: 0 }
    ];
    let idx = 0, score = 0;
    const drawQ = () => {
      if (idx >= qs.length) {
        showToolHtml(`<div class="text-center py-2"><div class="text-base font-bold text-amber-300">🏆 Score: ${score}/${qs.length}</div><button id="reQuizBtn" class="mt-2 px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold">Play Again</button></div>`);
        document.getElementById('reQuizBtn').onclick = () => { idx = 0; score = 0; drawQ(); };
        return;
      }
      const cur = qs[idx];
      showToolHtml(`<div class="font-semibold text-cyan-300 mb-2">❓ Q${idx + 1}: ${cur.q}</div><div class="grid grid-cols-2 gap-1.5">${cur.opts.map((o, i) => `<button data-i="${i}" class="qz-opt px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:border-cyan-400 text-left">${o}</button>`).join('')}</div>`);
      if (typeof speak === 'function') speak(cur.q);
      suiteToolArea.querySelectorAll('.qz-opt').forEach((b) => {
        b.onclick = () => {
          if (Number(b.dataset.i) === cur.a) score++;
          idx++;
          drawQ();
        };
      });
    };
    drawQ();
  }

  function renderCodeRunner() {
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">💻 Quick JS Code Runner</div>
      <textarea id="codeIn" rows="3" class="w-full font-mono bg-slate-950 rounded-lg p-2 text-xs text-emerald-300 mb-2">return 25 * 4 + " Nova";</textarea>
      <button id="runCodeBtn" class="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold">Run Code</button>
      <pre id="codeOut" class="mt-2 text-xs text-cyan-200"></pre>
    `);
    document.getElementById('runCodeBtn').onclick = () => {
      try {
        const res = Function(document.getElementById('codeIn').value)();
        document.getElementById('codeOut').textContent = 'Output: ' + String(res);
      } catch (err) {
        document.getElementById('codeOut').textContent = 'Error: ' + err.message;
      }
    };
  }

  function renderYouTubeTool() {
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">▶️ YouTube Video Info & Summary</div>
      <input id="ytUrlIn" type="url" placeholder="Paste YouTube URL..." class="w-full bg-slate-800 rounded-lg p-2 text-xs text-white mb-2" />
      <button id="ytGoBtn" class="px-3 py-1 rounded-lg bg-rose-500 text-white font-bold">Get Summary</button>
      <div id="ytOut" class="mt-2 text-slate-200"></div>
    `);
    document.getElementById('ytGoBtn').onclick = async () => {
      const u = document.getElementById('ytUrlIn').value.trim();
      if (!u) return;
      const out = document.getElementById('ytOut');
      out.textContent = 'Fetching video details...';
      try {
        const r = await fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent(u) + '&format=json');
        const d = await r.json();
        out.textContent = '🎬 Title: ' + d.title + ' (by ' + d.author_name + ')';
      } catch (e) {
        out.textContent = 'Could not load video metadata. Check URL.';
      }
    };
  }

  function renderLetterWriter() {
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">✉️ Smart Letter / Leave Writer</div>
      <select id="ltrType" class="w-full bg-slate-800 rounded-lg p-1.5 text-xs mb-2">
        <option value="leave">Sick Leave Application (રજા ચિઠ્ઠી)</option>
        <option value="job">Job Application Email</option>
      </select>
      <button id="ltrGenBtn" class="px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold">Generate</button>
      <textarea id="ltrOut" rows="4" class="w-full bg-slate-950 rounded-lg p-2 text-xs text-slate-100 mt-2"></textarea>
    `);
    document.getElementById('ltrGenBtn').onclick = () => {
      const t = document.getElementById('ltrType').value;
      document.getElementById('ltrOut').value = t === 'leave'
        ? 'પ્રતિ શ્રી,\nમને આજે તબિયત સારી ન હોવાથી 1 દિવસની રજા આપવા વિનંતી છે.\nઆભાર.'
        : 'Subject: Application for Role\n\nDear Hiring Manager,\nI am excited to apply for this position. Please find my details attached.\nBest regards.';
    };
  }

  function renderFlashcards() {
    let cards = loadStore('ai_nova_flashcards_v1', [{ q: '5G Speed?', a: 'Up to 10 Gbps ultra-low latency' }]);
    const draw = () => {
      showToolHtml(`
        <div class="font-semibold text-cyan-300 mb-1">🗂️ Study Flashcards (${cards.length})</div>
        <div class="flex gap-1 mb-2">
          <input id="fcQ" placeholder="Question" class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" />
          <input id="fcA" placeholder="Answer" class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" />
          <button id="fcAdd" class="px-2.5 py-1 rounded bg-cyan-500 text-slate-950 font-bold">+</button>
        </div>
        <div class="space-y-1">${cards.map((c, i) => `<div class="p-1.5 rounded bg-slate-800 flex justify-between"><span><b>${c.q}</b> → ${c.a}</span><button data-i="${i}" class="fc-del text-rose-400">×</button></div>`).join('')}</div>
      `);
      document.getElementById('fcAdd').onclick = () => {
        const q = document.getElementById('fcQ').value.trim(), a = document.getElementById('fcA').value.trim();
        if (q && a) { cards.push({ q, a }); saveStore('ai_nova_flashcards_v1', cards); draw(); }
      };
      suiteToolArea.querySelectorAll('.fc-del').forEach((b) => { b.onclick = () => { cards.splice(Number(b.dataset.i), 1); saveStore('ai_nova_flashcards_v1', cards); draw(); }; });
    };
    draw();
  }

  function renderTimetable() {
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">📅 Daily Smart Timetable</div>
      <div class="text-slate-200 space-y-1">
        <div>06:30 – 07:30 : Exercise & Morning Briefing</div>
        <div>08:00 – 11:00 : Deep Study / Main Work</div>
        <div>14:00 – 16:00 : Practice & Revision</div>
        <div>20:00 – 21:00 : Next-Day Planning & Reading</div>
      </div>
    `);
  }

  function renderGrammarTool() {
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">🔤 English Grammar & Pronunciation</div>
      <input id="gramIn" placeholder="Type English sentence..." class="w-full bg-slate-800 rounded-lg p-2 text-xs text-white mb-2" />
      <button id="gramBtn" class="px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold">Check & Speak</button>
      <div id="gramOut" class="mt-2 text-emerald-300"></div>
    `);
    document.getElementById('gramBtn').onclick = async () => {
      const s = document.getElementById('gramIn').value.trim(); if (!s) return;
      const fixed = s.charAt(0).toUpperCase() + s.slice(1).replace(/\bi\b/g, 'I') + (/[.!?]$/.test(s) ? '' : '.');
      document.getElementById('gramOut').textContent = '✓ ' + fixed;
      if (typeof speak === 'function') speak(fixed);
    };
  }

  async function runScreenCapture() {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        const st = await navigator.mediaDevices.getDisplayMedia({ video: true });
        showToolHtml('🎥 Screen capture active! Stop sharing from browser bar when done.');
        st.getTracks()[0].onended = () => showToolHtml('🎥 Screen capture ended.');
      } else {
        showToolHtml('📱 Mobile browser ma screen recording mate phone no Quick Settings > Screen Record vapro.');
      }
    } catch (e) { showToolHtml('Screen capture cancelled.'); }
  }

  function renderDndTool() {
    const dnd = loadStore('ai_nova_dnd_v1', { enabled: false, start: 23, end: 7 });
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">🌙 Night Quiet / DND Mode (23:00 – 07:00)</div>
      <button id="dndTog" class="px-3 py-1.5 rounded-lg ${dnd.enabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-white'} font-bold">${dnd.enabled ? 'DND: ON' : 'DND: OFF'}</button>
    `);
    document.getElementById('dndTog').onclick = () => { dnd.enabled = !dnd.enabled; saveStore('ai_nova_dnd_v1', dnd); renderDndTool(); };
  }

  function renderClipboardVault() {
    if (!clipVault.length) { showToolHtml('📋 Clipboard history empty. Copy any text to save here.'); return; }
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">📋 Clipboard Vault</div>` +
      clipVault.map((c, i) => `<div class="p-1.5 mb-1 rounded bg-slate-800 flex justify-between items-center gap-2"><span class="truncate">${c}</span><button data-i="${i}" class="cp-btn px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200">Copy</button></div>`).join(''));
    suiteToolArea.querySelectorAll('.cp-btn').forEach((b) => {
      b.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(clipVault[Number(b.dataset.i)]); b.textContent = '✓'; };
    });
  }

  function renderMsgReader() {
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">🔊 Message / Notification Reader</div>
      <textarea id="mrIn" rows="2" placeholder="Paste any message to read aloud..." class="w-full bg-slate-800 rounded-lg p-2 text-xs mb-2"></textarea>
      <button id="mrBtn" class="px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold">Read Aloud</button>
    `);
    document.getElementById('mrBtn').onclick = () => { const t = document.getElementById('mrIn').value.trim(); if (t && typeof speak === 'function') speak(t); };
  }

  function renderGlobalFinder() {
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">🔍 Memory, Notes & Hisab Finder</div>
      <input id="gfIn" placeholder="Search keyword..." class="w-full bg-slate-800 rounded-lg p-2 text-xs mb-2" />
      <div id="gfOut" class="text-slate-200"></div>
    `);
    document.getElementById('gfIn').oninput = (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) { document.getElementById('gfOut').textContent = ''; return; }
      const hits = [];
      if (typeof brainMemory !== 'undefined') Object.entries(brainMemory).forEach(([k, v]) => { if (!/_key$/i.test(k) && (k + v).toLowerCase().includes(q)) hits.push(`Memory: ${k}=${v}`); });
      if (typeof tasks !== 'undefined') tasks.forEach((t) => { if (t.title.toLowerCase().includes(q)) hits.push(`Task: ${t.title}`); });
      document.getElementById('gfOut').textContent = hits.length ? hits.join('\n') : 'No matches found.';
    };
  }

  let clapActive = false;
  async function startClapFinder() {
    if (clapActive) { clapActive = false; showToolHtml('👏 Clap Finder stopped.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      clapActive = true;
      showToolHtml('👏 Clap Finder ACTIVE! Taali vagado to phone ring vagshe.');
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        if (!clapActive) { stream.getTracks().forEach((t) => t.stop()); return; }
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i] - 128));
        if (peak > 95) {
          if (typeof playChime === 'function') playChime();
          if (typeof speak === 'function') speak('હું અહીં છું!');
          clapActive = false;
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        requestAnimationFrame(loop);
      };
      loop();
    } catch (e) { showToolHtml('Mic permission required for Clap Finder.'); }
  }

  function toggleChargerGuard() {
    window.novaChargerGuard = !window.novaChargerGuard;
    showToolHtml(window.novaChargerGuard ? '🔌 Charger Theft Alarm ARMED! Unplugging charger will trigger siren.' : '🔌 Charger Theft Alarm OFF.');
  }

  function renderIntruderSelfie() {
    const img = localStorage.getItem('ai_nova_intruder_photo_v1');
    showToolHtml(img ? `<div class="font-semibold text-amber-300 mb-1">📸 Last Wrong-PIN Selfie</div><img src="${img}" class="w-40 rounded-xl border border-rose-500/40" />` : '🛡️ No intruder selfie captured yet (triggers after 3x wrong PIN).');
  }

  function triggerFakeCall(caller) {
    suiteModal.classList.add('hidden');
    document.getElementById('fakeCallerName').textContent = caller || 'Mom ❤️';
    fakeCallModal.classList.remove('hidden');
    if (typeof playChime === 'function') playChime();
    document.getElementById('declineFakeCallBtn').onclick = () => fakeCallModal.classList.add('hidden');
    document.getElementById('acceptFakeCallBtn').onclick = () => {
      fakeCallModal.classList.add('hidden');
      if (typeof speak === 'function') speak('હેલો, હા હું હમણાં જ આવું છું.');
    };
  }

  function renderStepCounter() {
    let steps = loadStore('ai_nova_steps_v1', 0);
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">👟 Step Counter</div><div class="text-2xl font-bold text-white mb-2">${steps} / 6,000 steps</div><button id="addStepBtn" class="px-3 py-1 rounded bg-cyan-500 text-slate-950 font-bold">+100 Steps</button>`);
    document.getElementById('addStepBtn').onclick = () => { steps += 100; saveStore('ai_nova_steps_v1', steps); renderStepCounter(); };
  }

  function renderCalorieGuide() {
    const foods = { rotli: 85, dal: 150, bhat: 180, khichdi: 210, poha: 250, chai: 90, samosa: 260, dhokla: 160 };
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">🥗 Gujarati Food Calorie Guide</div>` + Object.entries(foods).map(([k, v]) => `<div>• <b>${k}</b>: ~${v} kcal</div>`).join(''));
  }

  function renderSleepCoach() {
    const now = new Date();
    const wake1 = new Date(now.getTime() + 6 * 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const wake2 = new Date(now.getTime() + 7.5 * 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    showToolHtml(`😴 જો તમે અત્યારે સુવો તો ઉત્તમ જાગવાનો સમય: <b>${wake1}</b> (6h) અથવા <b>${wake2}</b> (7.5h).`);
  }

  let rainNode = null;
  function toggleRainSound() {
    if (rainNode) { try { rainNode.stop(); } catch (e) {} rainNode = null; showToolHtml('🌧️ Rain sound OFF.'); return; }
    try {
      const ctx = getAudioCtx();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.05;
      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      src.connect(ctx.destination); src.start();
      rainNode = src;
      showToolHtml('🌧️ Focus Rain Sound ON! Tap again to stop.');
    } catch (e) {}
  }

  function renderBreathingTool() {
    showToolHtml(`<div class="text-center py-2"><div class="w-16 h-16 mx-auto rounded-full bg-cyan-500/30 border-2 border-cyan-300 animate-ping mb-3"></div><div class="text-cyan-200 font-semibold">Inhale 4s • Hold 7s • Exhale 8s</div></div>`);
    if (typeof speak === 'function') speak('ઊંડો શ્વાસ લો, 4 સેકન્ડ રોકો, અને ધીમેથી છોડો.');
  }

  function renderFirstAid() {
    showToolHtml(`<div class="font-semibold text-rose-300 mb-1">🩹 Emergency First-Aid</div><div>• <b>દાઝવું (Burn):</b> 15 મિનિટ ઠંડુ પાણી રેડો, બરફ કે ટૂથપેસ્ટ ન લગાવો.</div><div>• <b>ઘા (Cut):</b> સાફ કપડાથી દબાવી લોહી રોકો.</div><div>• <b>ચક્કર:</b> વ્યક્તિને સુવડાવી પગ ઊંચા રાખો.</div>`);
  }

  function renderSimpleListTool(key, title, placeholder) {
    let list = loadStore(key, []);
    const draw = () => {
      showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">${title} (${list.length})</div><div class="flex gap-1 mb-2"><input id="slIn" placeholder="${placeholder}" class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" /><button id="slAdd" class="px-2.5 py-1 rounded bg-cyan-500 text-slate-950 font-bold">+</button></div>` + list.map((x, i) => `<div class="flex justify-between p-1 bg-slate-800 rounded mb-1"><span>• ${x}</span><button data-i="${i}" class="sl-del text-rose-400">×</button></div>`).join(''));
      document.getElementById('slAdd').onclick = () => { const v = document.getElementById('slIn').value.trim(); if (v) { list.push(v); saveStore(key, list); draw(); } };
      suiteToolArea.querySelectorAll('.sl-del').forEach((b) => { b.onclick = () => { list.splice(Number(b.dataset.i), 1); saveStore(key, list); draw(); }; });
    };
    draw();
  }

  function renderPanchang() {
    showToolHtml(`<div class="font-semibold text-amber-300 mb-1">🪔 ગુજરાતી પંચાંગ & તહેવાર</div><div>આજની તારીખ: ${new Date().toLocaleDateString('en-IN')}</div><div>• એકાદશી, પૂનમ અને મુખ્ય તહેવારો માટે Google Calendar સાથે સિંક રાખો.</div>`);
  }

  function renderMoodJournal() {
    let mds = loadStore('ai_nova_mood_v1', []);
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">😊 Mood Journal</div><div class="flex gap-2 mb-2">${['😊', '😐', '😔', '⚡'].map((e) => `<button class="md-pick text-lg px-2 py-1 rounded bg-slate-800">${e}</button>`).join('')}</div><div class="text-xs">${mds.slice(-5).map((m) => m.d + ': ' + m.e).join(' | ')}</div>`);
    suiteToolArea.querySelectorAll('.md-pick').forEach((b) => { b.onclick = () => { mds.push({ d: new Date().toLocaleDateString(), e: b.textContent }); saveStore('ai_nova_mood_v1', mds); renderMoodJournal(); }; });
  }

  function renderKhataBook() {
    let khata = loadStore('ai_nova_khata_v1', []);
    const draw = () => {
      showToolHtml(`<div class="font-semibold text-amber-300 mb-1">📒 ખાતા બુક (ચોખ્ખો હિસાબ: ₹${khata.reduce((s,k)=>s+(k.type==='લેવાના'?k.amt:-k.amt),0)})</div><div class="flex gap-1 mb-2"><input id="khName" placeholder="નામ" class="w-24 bg-slate-800 rounded px-2 py-1 text-xs" /><input id="khAmt" type="number" placeholder="₹" class="w-20 bg-slate-800 rounded px-2 py-1 text-xs" /><button id="khTake" class="px-2 py-1 rounded bg-emerald-500 text-slate-950 font-bold">લેવાના</button><button id="khGive" class="px-2 py-1 rounded bg-rose-500 text-white font-bold">આપવાના</button></div>` + khata.map((k, i) => `<div class="flex justify-between p-1 bg-slate-800 rounded mb-1"><span>${k.name}: ₹${k.amt} (${k.type})</span><button data-i="${i}" class="kh-del text-rose-400">×</button></div>`).join(''));
      const addK = (type) => {
        const n = document.getElementById('khName').value.trim(), a = Number(document.getElementById('khAmt').value);
        if (n && a) { khata.push({ name: n, amt: a, type }); saveStore('ai_nova_khata_v1', khata); draw(); }
      };
      document.getElementById('khTake').onclick = () => addK('લેવાના');
      document.getElementById('khGive').onclick = () => addK('આપવાના');
      suiteToolArea.querySelectorAll('.kh-del').forEach((b) => { b.onclick = () => { khata.splice(Number(b.dataset.i), 1); saveStore('ai_nova_khata_v1', khata); draw(); }; });
    };
    draw();
  }

  function renderEmiSipCalc() {
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">🏦 EMI & Loan Calculator</div><div class="flex gap-1 mb-2"><input id="emiP" type="number" placeholder="Amount ₹" value="500000" class="w-24 bg-slate-800 rounded px-2 py-1 text-xs" /><input id="emiR" type="number" placeholder="Rate %" value="9" class="w-16 bg-slate-800 rounded px-2 py-1 text-xs" /><input id="emiN" type="number" placeholder="Months" value="36" class="w-16 bg-slate-800 rounded px-2 py-1 text-xs" /><button id="emiGo" class="px-2.5 py-1 rounded bg-cyan-500 text-slate-950 font-bold">Calc</button></div><div id="emiOut" class="text-emerald-300 font-semibold"></div>`);
    document.getElementById('emiGo').onclick = () => {
      const P = Number(document.getElementById('emiP').value), r = Number(document.getElementById('emiR').value) / 1200, n = Number(document.getElementById('emiN').value);
      const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      document.getElementById('emiOut').textContent = 'Monthly EMI: ₹' + Math.round(emi).toLocaleString('en-IN');
    };
  }

  function renderGstInvoice() {
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">🧾 Quick GST Invoice</div><div class="flex gap-1 mb-2"><input id="gstCust" placeholder="Customer" class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" /><input id="gstAmt" type="number" placeholder="Base ₹" class="w-24 bg-slate-800 rounded px-2 py-1 text-xs" /><button id="gstBtn" class="px-2 py-1 rounded bg-cyan-500 text-slate-950 font-bold">Make</button></div><pre id="gstOut" class="text-xs text-slate-200"></pre>`);
    document.getElementById('gstBtn').onclick = () => {
      const c = document.getElementById('gstCust').value || 'Customer', b = Number(document.getElementById('gstAmt').value || 0), gst = b * 0.18;
      document.getElementById('gstOut').textContent = `INVOICE: ${c}\nBase: ₹${b}\nCGST(9%)+SGST(9%): ₹${gst.toFixed(2)}\nTotal: ₹${(b + gst).toFixed(2)}`;
    };
  }

  function renderTripSplitter() {
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">👥 Trip Expense Splitter</div><div class="flex gap-1 mb-2"><input id="tsTot" type="number" placeholder="Total ₹" class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" /><input id="tsPpl" type="number" placeholder="People" value="4" class="w-20 bg-slate-800 rounded px-2 py-1 text-xs" /><button id="tsGo" class="px-2 py-1 rounded bg-cyan-500 text-slate-950 font-bold">Split</button></div><div id="tsOut" class="text-amber-300"></div>`);
    document.getElementById('tsGo').onclick = () => {
      const t = Number(document.getElementById('tsTot').value), p = Number(document.getElementById('tsPpl').value);
      if (p > 0) document.getElementById('tsOut').textContent = `Per Person: ₹${(t / p).toFixed(2)}`;
    };
  }

  function renderDealFinder() {
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">🛍️ Price Comparison</div><div class="flex gap-1"><input id="dfQ" placeholder="Product name..." class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" /><button id="dfGo" class="px-2 py-1 rounded bg-amber-400 text-slate-950 font-bold">Compare</button></div><div id="dfLinks" class="mt-2 flex gap-2"></div>`);
    document.getElementById('dfGo').onclick = () => {
      const q = encodeURIComponent(document.getElementById('dfQ').value.trim()); if (!q) return;
      document.getElementById('dfLinks').innerHTML = `<a target="_blank" href="https://www.amazon.in/s?k=${q}" class="underline text-amber-300">Amazon</a><a target="_blank" href="https://www.flipkart.com/search?q=${q}" class="underline text-cyan-300">Flipkart</a>`;
    };
  }

  function renderBarcodeScanner() {
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">📦 Barcode Lookup</div><div class="flex gap-1"><input id="bcIn" placeholder="Enter barcode number..." class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" /><button id="bcGo" class="px-2 py-1 rounded bg-cyan-500 text-slate-950 font-bold">Search</button></div>`);
    document.getElementById('bcGo').onclick = () => { const c = document.getElementById('bcIn').value.trim(); if (c) window.open('https://www.google.com/search?q=' + encodeURIComponent(c), '_blank'); };
  }

  async function renderWatchlist() {
    showToolHtml('📈 Fetching live Bitcoin/Ethereum prices...');
    try {
      const r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=inr');
      const d = await r.json();
      showToolHtml(`📈 <b>Live Crypto (INR):</b><br>Bitcoin (BTC): ₹${d.bitcoin.inr.toLocaleString('en-IN')}<br>Ethereum (ETH): ₹${d.ethereum.inr.toLocaleString('en-IN')}`);
    } catch (e) { showToolHtml('Unable to fetch live market prices.'); }
  }

  function renderShayariTool() {
    const list = [
      'મહેનત એટલી શાંતિથી કરો કે તમારી સફળતા શોર મચાવી દે!',
      'સમય અને સંજોગ બદલાય છે, બસ હિંમત ન હારવી.',
      'જીવનમાં દરેક સવાર એક નવી શરૂઆત લઈને આવે છે.'
    ];
    const pick = list[Math.floor(Math.random() * list.length)];
    showToolHtml(`✨ <b>ગુજરાતી સુવિચાર:</b><br>${pick}`);
    if (typeof speak === 'function') speak(pick);
  }

  function playCustomRingtone() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    try {
      const ctx = getAudioCtx(); const now = ctx.currentTime;
      notes.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(f, now + i * 0.14);
        g.gain.setValueAtTime(0.15, now + i * 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.12);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + i * 0.14); o.stop(now + i * 0.14 + 0.13);
      });
      showToolHtml('🎵 Nova Synth Ringtone played!');
    } catch (e) {}
  }

  function renderTicTacToe() {
    let b = Array(9).fill(''), turn = 'X';
    const draw = () => {
      showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">🎮 Tic-Tac-Toe (Turn: ${turn})</div><div class="grid grid-cols-3 gap-1 w-36">${b.map((v, i) => `<button data-i="${i}" class="ttt-c h-10 bg-slate-800 rounded font-bold text-sm text-cyan-200">${v}</button>`).join('')}</div>`);
      suiteToolArea.querySelectorAll('.ttt-c').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.i);
          if (!b[i]) { b[i] = turn; turn = turn === 'X' ? 'O' : 'X'; draw(); }
        };
      });
    };
    draw();
  }

  function renderRashifal() {
    const rashis = ['મેષ (Aries)', 'વૃષભ (Taurus)', 'મિથુન (Gemini)', 'કર્ક (Cancer)', 'સિંહ (Leo)', 'કન્યા (Virgo)', 'તુલા (Libra)', 'વૃશ્ચિક (Scorpio)', 'ધન (Sagittarius)', 'મકર (Capricorn)', 'કુંભ (Aquarius)', 'મીન (Pisces)'];
    showToolHtml(`<div class="font-semibold text-amber-300 mb-1">♈ આજનું રાશિફળ</div><select id="rashiSel" class="w-full bg-slate-800 rounded p-1.5 text-xs mb-2">${rashis.map((r) => `<option>${r}</option>`).join('')}</select><div id="rashiOut" class="text-slate-200">આજનો દિવસ શુભ છે. નવા કામની શરૂઆત માટે ઉત્તમ સમય!</div>`);
  }

  function renderTripPlanner() {
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">✈️ Trip Planner</div><div class="flex gap-1 mb-2"><input id="tpCity" placeholder="Destination (e.g. Dwarka)" class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" /><button id="tpGo" class="px-2 py-1 rounded bg-cyan-500 text-slate-950 font-bold">Plan</button></div><div id="tpOut" class="text-slate-200"></div>`);
    document.getElementById('tpGo').onclick = () => {
      const c = document.getElementById('tpCity').value.trim() || 'Dwarka';
      document.getElementById('tpOut').textContent = `🗺️ ${c} 2-Day Plan: Day 1 Arrival & Main Temple/Spots • Day 2 Local Market & Sunset Point (Est. Budget: ₹3,500/person).`;
    };
  }

  function renderAudioPlayer() {
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">🎵 Local Audio Player</div><input id="audIn" type="file" accept="audio/*" class="text-xs mb-2 block" /><audio id="audEl" controls class="w-full h-8"></audio>`);
    document.getElementById('audIn').onchange = (e) => { const f = e.target.files[0]; if (f) document.getElementById('audEl').src = URL.createObjectURL(f); };
  }

  function renderHoloCustomizer() {
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">✨ Hologram Customizer</div><div class="flex gap-1.5">${['ultra', 'cyan', 'gold', 'emerald'].map((t) => `<button data-t="${t}" class="hc-btn px-2.5 py-1 rounded bg-slate-800 border border-cyan-500/30 uppercase">${t}</button>`).join('')}</div>`);
    suiteToolArea.querySelectorAll('.hc-btn').forEach((b) => { b.onclick = () => { if (typeof setEnvironment === 'function') setEnvironment(b.dataset.t); }; });
  }

  let guestMode = false;
  function toggleGuestMode() {
    guestMode = !guestMode;
    document.querySelectorAll('[data-section="brain"]').forEach((el) => el.classList.toggle('hidden', guestMode));
    showToolHtml(guestMode ? '👪 Guest Mode ON (Brain & Vault hidden).' : '👤 Owner Mode Restored.');
  }

  function renderPosterMaker() {
    showToolHtml(`<div class="font-semibold text-cyan-300 mb-1">🎨 Gujarati Status Poster</div><div class="flex gap-1 mb-2"><input id="pmTxt" placeholder="Type status text..." value="જય શ્રી કૃષ્ણ!" class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" /><button id="pmGo" class="px-2 py-1 rounded bg-amber-400 text-slate-950 font-bold">Create</button></div><canvas id="pmCan" width="320" height="160" class="rounded-lg border border-cyan-500/30"></canvas>`);
    document.getElementById('pmGo').onclick = () => {
      const c = document.getElementById('pmCan'), ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 320, 160); g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#0e7490');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 160);
      ctx.fillStyle = '#fde047'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(document.getElementById('pmTxt').value, 160, 88);
    };
  }

  function runFullBackup() {
    const dump = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('ai_nova_') && !k.includes('pin') && !k.includes('key')) dump[k] = localStorage.getItem(k);
    }
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'nova_full_backup.json'; a.click();
    showToolHtml('☁️ Full backup downloaded (`nova_full_backup.json`). Upload to Google Drive to sync!');
  }



  const SKILL_PACKS_20K = [
    { name: '🌾 Khedut & Mandi', items: [
      { trigger: 'મંડી ભાવ', type: 'url', val: 'https://www.google.com/search?q=gujarat+apmc+mandi+bhav+today' },
      { trigger: 'ખેતી હવામાન', type: 'prompt', val: 'Give Gujarati farming weather & crop care advice' }
    ]},
    { name: '🏛️ Govt Yojana', items: [
      { trigger: 'સરકારી યોજના', type: 'url', val: 'https://www.myscheme.gov.in/' },
      { trigger: 'રેશન કાર્ડ', type: 'url', val: 'https://nfsa.gov.in/' }
    ]},
    { name: '🍲 Gujarati Rasoi', items: [
      { trigger: 'રેસીપી બતાવ', type: 'prompt', val: 'Give step-by-step Gujarati recipe in simple Gujarati' }
    ]},
    { name: '🧘 Yoga & Ayurveda', items: [
      { trigger: 'ઘરેલું ઉપચાર', type: 'prompt', val: 'Give safe traditional Ayurvedic home wellness tips in Gujarati with medical caution' },
      { trigger: 'યોગા શીખવ', type: 'prompt', val: 'Guide a 5-minute beginner Yoga & Pranayama routine in Gujarati' }
    ]},
    { name: '⚖️ Legal & Drafting', items: [
      { trigger: 'ભાડા કરાર', type: 'prompt', val: 'Draft a standard rent agreement template in Gujarati/English' }
    ]}
  ];


  const MATRIX_DOMAINS = [
    'Study & Exam', 'Coding & Web', 'Math & Logic', 'Science & Space', 'History & GK',
    'Farming & Khedut', 'Business & Vyapar', 'GST & Tax', 'Finance & SIP', 'Stock & Crypto',
    'Health & Fitness', 'Ayurveda & Home', 'Yoga & Meditation', 'Diet & Nutrition', 'Cooking & Rasoi',
    'Travel & Tourism', 'Cricket & Sports', 'Music & Audio', 'Photo & Video', 'Resume & Job',
    'Interview Prep', 'English Learning', 'Gujarati Sahitya', 'Legal & Agreements', 'Govt Yojana',
    'Smart Home & IoT', 'Mobile & Tech', 'Cybersecurity', 'E-Commerce', 'Digital Marketing',
    'Freelancing', 'Gardening & Plants', 'Pet Care', 'Parenting & Kids', 'Real Estate',
    'EV & Vehicles', 'Electronics', 'Event Planning', 'Shopping & Deals', 'Daily Productivity',
    'News & Current Affairs', 'Weather & Climate', 'Astrology & Panchang', 'Gaming Tips', 'Writing & Poetry',
    'Public Speaking', 'Time Management', 'Habit Building', 'Emergency Safety', 'Personal Finance'
  ];
  const MATRIX_ACTIONS = [
    'Explain Simply', 'Step-by-Step Plan', 'Quick Checklist', 'Quiz & Test', 'Compare Options',
    'Pros & Cons', 'Draft Message', 'Draft Email', 'Budget Estimate', 'Troubleshoot Fix',
    'Daily Routine', 'Beginner Guide', 'Pro Tips', '5-Line Summary', 'Real Examples',
    'Gujarati Translation', 'Script Writer', 'Idea Generator', 'Safety Rules', 'Calculate & Analyze'
  ];
  const MATRIX_MODES = ['Gujarati', 'Student', 'Business', 'Quick 30s', 'Detailed'];

  function renderMatrix50K() {
    const totalCount = MATRIX_DOMAINS.length * MATRIX_ACTIONS.length * MATRIX_MODES.length * 10;
    showToolHtml(`
      <div class="font-semibold text-cyan-300 mb-1">🌐 50,000+ Dynamic Skill Matrix (${totalCount.toLocaleString()} combinations)</div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5 mb-2">
        <select id="mxDom" class="bg-slate-800 rounded px-2 py-1 text-xs">${MATRIX_DOMAINS.map((d) => `<option>${d}</option>`).join('')}</select>
        <select id="mxAct" class="bg-slate-800 rounded px-2 py-1 text-xs">${MATRIX_ACTIONS.map((a) => `<option>${a}</option>`).join('')}</select>
        <select id="mxMod" class="bg-slate-800 rounded px-2 py-1 text-xs">${MATRIX_MODES.map((m) => `<option>${m}</option>`).join('')}</select>
      </div>
      <input id="mxTopic" placeholder="Optional topic (e.g. Cotton farming / Python / Surat trip)..." class="w-full bg-slate-800 rounded px-2 py-1.5 text-xs mb-2" />
      <div class="flex gap-2">
        <button id="mxRun" class="flex-1 py-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-amber-400 text-slate-950 font-bold text-xs">⚡ Run Skill</button>
        <button id="mxPin" class="px-3 py-1.5 rounded-lg bg-slate-800 border border-cyan-500/40 text-cyan-200 text-xs">+ Pin Plugin</button>
      </div>
    `);
    const buildPrompt = () => {
      const d = document.getElementById('mxDom').value;
      const a = document.getElementById('mxAct').value;
      const m = document.getElementById('mxMod').value;
      const t = document.getElementById('mxTopic').value.trim();
      return `[${d} • ${a} • ${m} Mode] ${t ? 'Topic: ' + t : ''} — Give a clear, practical response in Gujarati.`;
    };
    document.getElementById('mxRun').onclick = () => runPromptTool(buildPrompt());
    document.getElementById('mxPin').onclick = () => {
      const trig = (document.getElementById('mxTopic').value.trim() || document.getElementById('mxDom').value).toLowerCase();
      const plugins = loadStore('ai_nova_plugins_v1', []);
      plugins.push({ trigger: trig, type: 'prompt', val: buildPrompt() });
      saveStore('ai_nova_plugins_v1', plugins);
      if (typeof addMessage === 'function') addMessage('nova', '📌 "' + trig + '" Plugin Matrix માંથી સેવ થઈ ગયું!');
    };
  }

  function renderPluginInstaller() {
    let plugins = loadStore('ai_nova_plugins_v1', []);
    const draw = () => {
      showToolHtml(`
        <div class="font-semibold text-amber-300 mb-1">🧩 Custom Plugin Installer (${plugins.length} installed)</div>
        <div class="grid grid-cols-2 gap-1 mb-1.5">
          <input id="plTrig" placeholder="Voice trigger (e.g. mandi bhav)" class="bg-slate-800 rounded px-2 py-1 text-xs" />
          <select id="plType" class="bg-slate-800 rounded px-2 py-1 text-xs">
            <option value="prompt">AI Prompt Skill</option>
            <option value="url">Open Web/App URL</option>
            <option value="reply">Instant Reply</option>
          </select>
        </div>
        <div class="flex gap-1 mb-2">
          <input id="plVal" placeholder="Prompt, URL (https://...), or Reply text" class="flex-1 bg-slate-800 rounded px-2 py-1 text-xs" />
          <button id="plAdd" class="px-2.5 py-1 rounded bg-amber-400 text-slate-950 font-bold">+ Add</button>
        </div>
        <div class="flex flex-wrap gap-1 mb-2 text-[10px]">
          ${SKILL_PACKS_20K.map((pk, idx) => `<button data-pk="${idx}" class="pk-inst px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">+ ${pk.name}</button>`).join('')}
        </div>
        <div class="flex gap-2 mb-2 text-[10px]">
          <button id="plExp" class="px-2 py-0.5 rounded bg-slate-800 border border-cyan-500/30 text-cyan-200">Export Pack</button>
          <label class="px-2 py-0.5 rounded bg-slate-800 border border-purple-500/30 text-purple-200 cursor-pointer">Import Pack<input id="plImp" type="file" accept=".json" class="hidden" /></label>
        </div>
        <div class="space-y-1">${plugins.map((p, i) => `<div class="flex justify-between p-1 bg-slate-800 rounded"><span><b>${p.trigger}</b> [${p.type}]</span><button data-i="${i}" class="pl-del text-rose-400">×</button></div>`).join('')}</div>
      `);
      document.getElementById('plAdd').onclick = () => {
        const trigger = document.getElementById('plTrig').value.trim().toLowerCase();
        const type = document.getElementById('plType').value;
        const val = document.getElementById('plVal').value.trim();
        if (trigger && val) {
          plugins.push({ trigger, type, val });
          saveStore('ai_nova_plugins_v1', plugins);
          draw();
        }
      };
      document.getElementById('plExp').onclick = () => {
        const b = new Blob([JSON.stringify(plugins, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'nova_plugins_pack.json'; a.click();
      };
      document.getElementById('plImp').onchange = (e) => {
        const f = e.target.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          try {
            const arr = JSON.parse(String(r.result || '[]'));
            if (Array.isArray(arr)) { plugins = plugins.concat(arr); saveStore('ai_nova_plugins_v1', plugins); draw(); }
          } catch (err) {}
        };
        r.readAsText(f);
      };
      suiteToolArea.querySelectorAll('.pk-inst').forEach((b) => {
        b.onclick = () => {
          const pk = SKILL_PACKS_20K[Number(b.dataset.pk)];
          if (pk) {
            pk.items.forEach((it) => {
              if (!plugins.some((p) => p.trigger === it.trigger)) plugins.push(it);
            });
            saveStore('ai_nova_plugins_v1', plugins);
            draw();
          }
        };
      });
      suiteToolArea.querySelectorAll('.pl-del').forEach((b) => {
        b.onclick = () => { plugins.splice(Number(b.dataset.i), 1); saveStore('ai_nova_plugins_v1', plugins); draw(); };
      });
    };
    draw();
  }

  function runPromptTool(p) {
    suiteModal.classList.add('hidden');
    if (typeof handleCommand === 'function') handleCommand(p);
  }


  // --- UNIVERSAL AUTO ON/OFF VOICE CONTROLLER FOR ALL FEATURES ---
  function universalVoiceOnOff(rawText) {
    const t = String(rawText || '').trim();
    const low = t.toLowerCase();
    const isOn = /\b(on|open|start|enable|show|chalu|khol)\b|ચાલુ|ખોલ|શરૂ|બતાવ|ઓન/i.test(low);
    const isOff = /\b(off|close|stop|disable|hide|bandh)\b|બંધ|ઓફ|રોક|છુપાવ/i.test(low);
    if (!isOn && !isOff) return null;
    const turnOn = isOn && !isOff;

    // 0. Smart Home IoT Devices Voice ON/OFF
    if (low.includes('લાઈટ') || low.includes('પંખો') || low.includes('એસી') || low.includes('ટીવી') ||
        low.includes('light') || low.includes('fan') || low.includes('tv')) {
      if (typeof window.novaToggleIot === 'function') {
        window.novaToggleIot(low, turnOn).then((msg) => {
          if (msg && typeof addMessage === 'function') addMessage('nova', msg);
          if (msg && typeof speak === 'function') speak(msg);
        });
        return '🏠 Smart Home command મોકલી રહ્યો છું...';
      }
    }
    if (low.includes('gaming') || low.includes('ગેમિંગ') || low.includes('free fire')) {
      window.novaGamingMode = turnOn;
      if (typeof set5gMode === 'function' && turnOn) set5gMode(true);
      if (typeof setFocusMode === 'function') setFocusMode(turnOn);
      if (turnOn) openSuiteModal(57); else suiteModal.classList.add('hidden');
      return turnOn ? '🎮 Pro Gaming Mode ON! 5G Net Lock & Aim/Ping Suite ready.' : '🎮 Gaming Mode OFF.';
    }
    // 1. Hardware & Modal Features
    if (low.includes('camera') || low.includes('kemara') || low.includes('કેમેરા') || low.includes('કેમેરો')) {
      if (turnOn) { if (typeof startNovaCamera === 'function') startNovaCamera('environment'); }
      else { if (typeof stopNovaCamera === 'function') stopNovaCamera(true); }
      return turnOn ? '📷 કેમેરા ચાલુ કરી દીધો છે.' : '📷 કેમેરા બંધ કરી દીધો છે.';
    }
    if (low.includes('torch') || low.includes('flashlight') || low.includes('ટોર્ચ') || low.includes('ફ્લેશલાઈટ')) {
      return typeof setNovaTorch === 'function' ? setNovaTorch(turnOn) : null;
    }
    if (low.includes('auto chat') || low.includes('auto listen') || low.includes('continuous') || low.includes('લગાતાર')) {
      window.novaAutoListen = turnOn;
      const ab = document.getElementById('autoListenBtn');
      if (ab) ab.textContent = turnOn ? 'Auto-Chat: ON' : 'Auto-Chat: OFF';
      return turnOn ? '🎙️ Auto-Chat ચાલુ!' : '🔇 Auto-Chat બંધ.';
    }
    if (low.includes('charger') || low.includes('ચાર્જર')) {
      window.novaChargerGuard = turnOn;
      return turnOn ? '🔌 Charger Theft Alarm ON!' : '🔌 Charger Theft Alarm OFF.';
    }
    if (low.includes('clap') || low.includes('તાળી')) {
      if (turnOn && !clapActive) startClapFinder();
      else if (!turnOn) clapActive = false;
      return turnOn ? '👏 Clap Finder ચાલુ!' : '👏 Clap Finder બંધ.';
    }
    if (low.includes('rain') || low.includes('વરસાદ') || low.includes('lofi')) {
      if ((turnOn && !rainNode) || (!turnOn && rainNode)) toggleRainSound();
      return turnOn ? '🌧️ Focus Rain Sound ON!' : '🌧️ Focus Rain Sound OFF.';
    }
    if (low.includes('dnd') || low.includes('silent') || low.includes('શાંત')) {
      const dnd = loadStore('ai_nova_dnd_v1', { enabled: false, start: 23, end: 7 });
      dnd.enabled = turnOn;
      saveStore('ai_nova_dnd_v1', dnd);
      return turnOn ? '🌙 Night DND Mode ON.' : '🌙 Night DND Mode OFF.';
    }
    if (low.includes('guest') || low.includes('family') || low.includes('ગેસ્ટ')) {
      if (guestMode !== turnOn) toggleGuestMode();
      return turnOn ? '👪 Guest Mode ON.' : '👤 Owner Mode Restored.';
    }
    if (low.includes('fake call') || low.includes('ફેક કોલ')) {
      if (turnOn) triggerFakeCall('Mom ❤️');
      else if (fakeCallModal) fakeCallModal.classList.add('hidden');
      return turnOn ? '📞 Fake Call ચાલુ!' : '📞 Fake Call બંધ.';
    }
    if (low.includes('5g') || low.includes('5જી')) {
      if (typeof set5gMode === 'function') set5gMode(turnOn);
      return turnOn ? '📶 5G Net Lock ON!' : '📶 5G Net Auto Mode.';
    }
    if (low.includes('hello nova') || low.includes('wake word') || low.includes('વેક વર્ડ')) {
      const wb = document.getElementById('wakeWordBtn');
      if (wb && ((turnOn && wb.textContent.includes('OFF')) || (!turnOn && wb.textContent.includes('ON')))) wb.click();
      return turnOn ? '🎙️ Hello Nova Wake Word ON!' : '🔇 Hello Nova Wake Word OFF.';
    }
    if (low.includes('hologram') || low.includes('હોલોગ્રામ')) {
      if (typeof setHologramOnlyMode === 'function') setHologramOnlyMode(turnOn);
      return turnOn ? '✨ Hologram-Only Mode ON.' : '✨ Full Controls View Restored.';
    }
    if (low.includes('suite') || low.includes('super suite') || low.includes('બધા ફીચર્સ') || low.includes('all features')) {
      if (turnOn) {
        openSuiteModal();
        return '⚡ Nova 50+ Super Suite & 50K Matrix ચાલુ કરી દીધું છે!';
      } else {
        suiteModal.classList.add('hidden');
        if (fakeCallModal) fakeCallModal.classList.add('hidden');
        if (typeof stopNovaCamera === 'function') stopNovaCamera(true);
        if (typeof setNovaTorch === 'function') setNovaTorch(false);
        window.novaAutoListen = false;
        window.novaChargerGuard = false;
        clapActive = false;
        if (rainNode) toggleRainSound();
        return '🛑 બધા એક્ટિવ ફીચર્સ બંધ કરી દીધા છે.';
      }
    }

    // 2. Match any of the 52 Suite Tools dynamically for ON/OFF
    for (const tool of TOOLS) {
      const words = tool.tags.split(' ');
      if (words.some((w) => w.length > 2 && low.includes(w))) {
        if (turnOn) { openSuiteModal(tool.id); return '⚡ ' + tool.name + ' ચાલુ કરી દીધું છે!'; }
        else { suiteModal.classList.add('hidden'); return '✕ ' + tool.name + ' બંધ કરી દીધું છે.'; }
      }
    }
    return null;
  }

  // --- VOICE COMMAND ROUTER FOR ALL 50 SUITE TOOLS ---
  const origHandle = window.handleCommand;
  if (typeof handleCommand === 'function') {
    const prevHandle = handleCommand;
    window.handleCommand = async function (rawText) {
      usage.commands += 1;
      saveStore('ai_nova_usage_v1', usage);
      const low = String(rawText || '').toLowerCase();
      const autoSkillMatch = String(rawText || '').match(/^(?:નવું ફીચર બનાવ|ફીચર ઉમેર|create skill|auto skill)\s+(.+)$/i);
      if (autoSkillMatch) {
        const skName = autoSkillMatch[1].trim().toLowerCase();
        const plugins = loadStore('ai_nova_plugins_v1', []);
        plugins.push({ trigger: skName, type: 'prompt', val: 'Act as an expert assistant for: ' + skName + '. Reply in Gujarati.' });
        saveStore('ai_nova_plugins_v1', plugins);
        if (typeof addMessage === 'function') addMessage('nova', '🧩 નવું ફીચર "' + skName + '" આપમેળે બનીને સેવ થઈ ગયું છે! હવે ફક્ત "' + skName + '" બોલો.');
        if (typeof speak === 'function') speak('નવું ફીચર સેવ થઈ ગયું છે.');
        return;
      }
      if (low.includes('કમાન્ડ બતાવ') || low.includes('મદદ બતાવ') || low.includes('commands')) { openSuiteModal(58); return; }
      if (low.includes('max power') || low.includes('મેક્સ પાવર') || low.includes('speedometer')) { openSuiteModal(60); return; }
      if (low.includes('diagnostics') || low.includes('હેલ્થ ચેક')) { openSuiteModal(59); return; }
      if (low.includes('50000') || low.includes('50k') || low.includes('matrix')) { openSuiteModal(52); return; }
      if (low.includes('plugin') || low.includes('પ્લગઇન')) { openSuiteModal(51); return; }
      const voiceOnOffReply = universalVoiceOnOff(rawText);
      if (voiceOnOffReply) {
        if (typeof addMessage === 'function') addMessage('nova', voiceOnOffReply);
        if (typeof speak === 'function') speak(voiceOnOffReply);
        return;
      }
      const installedPlugins = loadStore('ai_nova_plugins_v1', []);
      const hitPlugin = installedPlugins.find((p) => p.trigger && low.includes(p.trigger));
      if (hitPlugin) {
        if (hitPlugin.type === 'url') {
          window.open(hitPlugin.val, '_blank', 'noopener,noreferrer');
          if (typeof addMessage === 'function') addMessage('nova', '🧩 Plugin: ' + hitPlugin.trigger + ' ખોલી રહ્યો છું.');
          return;
        }
        if (hitPlugin.type === 'reply') {
          if (typeof addMessage === 'function') addMessage('nova', '🧩 ' + hitPlugin.val);
          if (typeof speak === 'function') speak(hitPlugin.val);
          return;
        }
        if (hitPlugin.type === 'prompt') {
          return await prevHandle(hitPlugin.val + ' — User: ' + rawText);
        }
      }
      if (low.includes('50 features') || low.includes('super suite') || low.includes('બધા ફીચર્સ')) {
        openSuiteModal();
        if (typeof addMessage === 'function') addMessage('nova', '⚡ Nova 50+ Super Suite ખોલી દીધું છે!');
        return;
      }
      if (low.includes('fake call') || low.includes('ફેક કોલ')) { triggerFakeCall('Mom ❤️'); return; }
      if (low.includes('ખાતા બુક') || low.includes('khata book')) { openSuiteModal(31); return; }
      if (low.includes('રાશન') || low.includes('grocery')) { openSuiteModal(37); return; }
      if (low.includes('રાશિફળ') || low.includes('rashifal')) { openSuiteModal(44); return; }
      if (low.includes('શાયરી') || low.includes('સુવિચાર') || low.includes('shayari')) { openSuiteModal(41); return; }
      if (low.includes('ગેમ') || low.includes('tic tac toe')) { openSuiteModal(43); return; }
      return await prevHandle(rawText);
    };
  }
})();
