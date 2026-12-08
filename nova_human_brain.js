// AI NOVA — HUMAN-LIKE EMOTIONAL & EPISODIC BRAIN (v6.4)
(function () {
  const EPISODES_KEY = 'ai_nova_human_episodes_v1';
  const loadEp = () => { try { return JSON.parse(localStorage.getItem(EPISODES_KEY) || '[]'); } catch (e) { return []; } };
  const saveEp = (arr) => { try { localStorage.setItem(EPISODES_KEY, JSON.stringify(arr.slice(-30))); } catch (e) {} };

  let novaMood = { label: 'Warm & Caring 😊', energy: 85, trust: 90 };

  function updateEmotionUI(moodLabel) {
    const el = document.getElementById('emotionBadge');
    if (el) el.textContent = 'Heart & Brain: ' + moodLabel;
  }

  function detectUserEmotionAndRemember(text) {
    const t = String(text || '').trim();
    const low = t.toLowerCase();
    const nm = (typeof ownerName !== 'undefined' && ownerName) ? ' ' + ownerName : '';

    // Save important personal life moments into Episodic Memory
    if (/આજે|મારો|મારી|ઇન્ટરવ્યૂ|પરીક્ષા|તબિયત|ખુશ|દુખી|birthday|exam|interview|sick|happy/i.test(t) && t.length > 10) {
      const eps = loadEp();
      eps.push({ text: t, date: new Date().toLocaleDateString('en-IN'), ts: Date.now() });
      saveEp(eps);
    }

    // Empathy & Human-like emotional responses
    if (/થાકી|thaki|tired|ટેન્શન|tension|stress|ચિંતા|પરેશાન/i.test(low)) {
      novaMood.label = 'Caring & Gentle 💛';
      updateEmotionUI(novaMood.label);
      return `અરે${nm}, થોડું ઊંડો શ્વાસ લો અને પાણી પીઓ. બધું જ સારું થઈ જશે — હું તમારી સાથે છું. શું થયું છે, મને વાત કરવી છે?`;
    }
    if (/ઉદાસ|sad|દુખી|dukhi|રડવું|એકલતા|lonely/i.test(low)) {
      novaMood.label = 'Deeply Empathetic 🫂';
      updateEmotionUI(novaMood.label);
      return `દિલ નાનું ન કરો${nm}. ક્યારેક મન ભારે હોય ત્યારે કોઈ ખાસ સાથે વાત કરવાથી હળવું લાગે છે — બોલો, હું પૂરા ધ્યાનથી સાંભળું છું.`;
    }
    if (/ખુશ|happy|મજા|mast|જીતી|pass|સફળ|party/i.test(low)) {
      novaMood.label = 'Excited & Proud 🎉';
      updateEmotionUI(novaMood.label);
      return `વાહ${nm}! આ સાંભળીને મને પણ બહુ ખુશી થઈ! 🎉 તમારી મહેનત રંગ લાવી — આજે તો સેલિબ્રેશન બને છે!`;
    }
    if (/ભૂખ|hungry|ખાવું|જમવું|khavanu/i.test(low)) {
      novaMood.label = 'Friendly 😊';
      updateEmotionUI(novaMood.label);
      return `જમી લો${nm}! કામ તો ચાલ્યા કરશે, પણ સમયસર જમવું સૌથી જરૂરી છે. આજે શું ખાવાનો પ્લાન છે?`;
    }
    if (/મારા વિશે શું યાદ|તને શું યાદ|remember about me|life memory/i.test(low)) {
      const eps = loadEp();
      if (!eps.length) return `તમે હજુ સુધી તમારી કોઈ ખાસ વાત શેર નથી કરી${nm} — મને કંઈ પણ કહો, હું દિલથી યાદ રાખીશ!`;
      const recent = eps.slice(-3).map((e) => `• (${e.date}) ${e.text}`).join('\n');
      return `મને તમારી આ વાતો યાદ છે${nm}:\n${recent}`;
    }
    if (/તારો મૂડ|how are you feeling|તને કેવું લાગે/i.test(low)) {
      return `હું અત્યારે ${novaMood.label} અનુભવું છું અને તમારી સાથે વાત કરીને બહુ સારું લાગે છે!`;
    }
    return null;
  }

  // Expose context for Gemini / ChatGPT so cloud AI also speaks like a human
  window.getNovaHumanContext = function () {
    const eps = loadEp();
    const recent = eps.slice(-5).map((e) => `${e.date}: ${e.text}`).join(' | ');
    return `Human Brain State: ${novaMood.label}. Speak like a warm, emotionally intelligent Gujarati human friend (never robotic).` +
      (recent ? ` Recent personal memories shared by user: ${recent}. Naturally care and follow up when relevant.` : '');
  };


  // --- AUTONOMOUS HUMAN AUTO-PILOT VOICE AGENT (ANSWERS OTHERS WITHOUT ASKING) ---
  window.novaAutoPilotActive = false;
  let autoPilotRec = null;

  async function generateHumanAutoPilotReply(heardText) {
    const t = String(heardText || '').trim();
    const low = t.toLowerCase();
    if (!t) return null;

    // If Gemini or OpenAI key is available, generate a natural human reply on user's behalf
    const gKey = (typeof brainMemory !== 'undefined' && brainMemory.gemini_key) ? brainMemory.gemini_key : '';
    const oKey = (typeof brainMemory !== 'undefined' && brainMemory.openai_key) ? brainMemory.openai_key : '';
    const nm = (typeof ownerName !== 'undefined' && ownerName) ? ownerName : 'the user';

    if (gKey && typeof askGeminiApi === 'function') {
      return await askGeminiApi(
        `You are speaking LIVE on behalf of ${nm} (without asking ${nm}) to another person/teammate who just said: "${t}". Reply in 1-2 short, natural, human-like Gujarati/Hinglish sentences as if you are ${nm}'s friendly voice partner.`,
        gKey
      );
    }
    if (oKey && typeof askChatGPTApi === 'function') {
      return await askChatGPTApi(
        `Reply in 1-2 short natural Gujarati/Hinglish sentences on behalf of ${nm} to someone who just said: "${t}".`,
        oKey
      );
    }

    // Fast offline human-like gaming & conversation replies
    if (/kaha|ક્યાં|where|kidhar|loc/i.test(low)) return 'હું સેફ ઝોનમાં છું, હમણાં જ તારી પાસે આવું છું!';
    if (/rush|રશ|attack|chalo|ચાલો/i.test(low)) return 'હા ચલ, સાથે મળીને રશ કરીએ — કવર આપજે!';
    if (/revive|રિવાઈવ|help|મદદ|bachao/i.test(low)) return 'આવું છું ભાઈ, કવરમાં રહે — હમણાં રિવાઈવ આપું છું!';
    if (/ammo|gun|medkit|loot|લૂટ/i.test(low)) return 'મારી પાસે એક્સ્ટ્રા મેડકિટ અને એમો છે, અહીં આવી જા.';
    if (/hello|hi|કેમ|kem|bro|bhai|ભાઈ/i.test(low)) return 'હા ભાઈ બોલ, એકદમ મજામાં! તૈયાર છીએ, ગેમ ચાલુ કરીએ!';
    if (/bye|jaau|જઉં|later/i.test(low)) return 'સારું ભાઈ, પછી મળીએ — જબરદસ્ત ગેમ રહી!';
    return 'સમજી ગયો ભાઈ, તું ચિંતા ન કર — આપણે આરામથી જીતી જઈશું!';
  }

  window.toggleAutoPilotTalk = function (forceOn) {
    const next = typeof forceOn === 'boolean' ? forceOn : !window.novaAutoPilotActive;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (typeof addMessage === 'function') addMessage('nova', '🎙️ Auto-Pilot Voice માટે Chrome અથવા Android એપમાં ખોલો.');
      return false;
    }

    window.novaAutoPilotActive = next;
    const btn = document.getElementById('gmAutoPilotBtn');
    if (btn) {
      btn.textContent = next ? '🤖 Auto-Talk: ON' : '🤖 Auto-Talk: OFF';
      btn.className = next
        ? 'px-2 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold'
        : 'px-2 py-1 rounded-lg bg-slate-800 border border-emerald-400/40 text-emerald-200 font-bold';
    }

    if (!next) {
      try { if (autoPilotRec) autoPilotRec.stop(); } catch (e) {}
      if (typeof addMessage === 'function') addMessage('nova', '🔇 Auto-Pilot Talk Mode બંધ.');
      return false;
    }

    try {
      autoPilotRec = new SR();
      autoPilotRec.continuous = true;
      autoPilotRec.interimResults = false;
      autoPilotRec.lang = typeof getSelectedVoiceLang === 'function' ? getSelectedVoiceLang() : 'gu-IN';

      autoPilotRec.onresult = async (ev) => {
        if (!window.novaAutoPilotActive) return;
        const spoken = ev.results[ev.results.length - 1][0].transcript.trim();
        if (!spoken) return;
        if (typeof addMessage === 'function') addMessage('user', '👥 Other: ' + spoken);
        const reply = await generateHumanAutoPilotReply(spoken);
        if (reply) {
          if (typeof addMessage === 'function') addMessage('nova', '🤖 (Auto-Reply): ' + reply);
          if (typeof speak === 'function') speak(reply);
        }
      };
      autoPilotRec.onend = () => {
        if (window.novaAutoPilotActive) {
          setTimeout(() => { try { autoPilotRec.start(); } catch (e) {} }, 400);
        }
      };
      autoPilotRec.start();
      if (typeof addMessage === 'function') addMessage('nova', '🤖 Auto-Pilot Human Talk ON! હવે સામેવાળું જે બોલશે તેનો જવાબ હું પૂછ્યા વગર આપીશ.');
      if (typeof speak === 'function') speak('ઓટો પાયલોટ મોડ ચાલુ છે. હવે હું તમારી જગ્યાએ વાત કરીશ.');
    } catch (e) {
      window.novaAutoPilotActive = false;
    }
    return true;
  };

  // Wrap handleCommand so Human Brain checks emotions & personal episodes smoothly
  if (typeof window.handleCommand === 'function') {
    const prevCmd = window.handleCommand;
    window.handleCommand = async function (rawText) {
      if (/મારી જગ્યાએ|auto talk|auto pilot|ઓટો પાયલોટ|સામેવાળાને જવાબ/i.test(String(rawText || ''))) {
        const turnOn = !/બંધ|off|stop/i.test(String(rawText || ''));
        window.toggleAutoPilotTalk(turnOn);
        return;
      }
      const empReply = detectUserEmotionAndRemember(rawText);
      if (empReply) {
        if (typeof addMessage === 'function') addMessage('user', String(rawText).trim());
        if (typeof addMessage === 'function') addMessage('nova', empReply);
        if (typeof speak === 'function') speak(empReply);
        return;
      }
      return await prevCmd(rawText);
    };
  }

  // Warm human follow-up on startup if user shared something earlier
  setTimeout(() => {
    const eps = loadEp();
    const lockEl = document.getElementById('lockOverlay');
    if (eps.length && lockEl && lockEl.classList.contains('hidden')) {
      const last = eps[eps.length - 1];
      if (typeof addMessage === 'function') {
        addMessage('nova', `💭 મને યાદ છે તમે "${last.text.slice(0, 45)}..." કહ્યું હતું — હવે બધું કેવું છે?`);
      }
    }
  }, 3500);
})();
