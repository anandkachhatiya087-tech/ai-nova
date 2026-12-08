# AI Nova — API Keys Setup & Security Guide

AI Nova works offline/locally for voice, camera, GPS, timers, reminders, and smart rules. To enable full cloud AI reasoning and image generation inside Nova, you can save your own API keys directly in the app.

---

## 1. Supported AI Providers

| Provider | Key Prefix | Where to Get Key | Used For in Nova |
| :--- | :--- | :--- | :--- |
| **Google Gemini** | `AIza...` | [Google AI Studio](https://aistudio.google.com/apikey) | Gemini 4 Neon / Carbon / Hydrogen / Argon, 3.8 Flash, 3.5 Flash-Lite, and `ask gemini ...` |
| **OpenAI (ChatGPT)** | `sk-...` | [OpenAI Platform](https://platform.openai.com/api-keys) | GPT-6.2 Astra / Sol, GPT-6.1 Terra, GPT-6 Luna, `ask chatgpt ...`, and DALL-E 3 (`create image ...`) |
| **Meta AI** | Bearer Token | Meta AI Developer Portal | `muse-wonder-1.0` reasoning and `ask meta ...` |

---

## 2. How to Add Your API Key in Nova

1. Open **AI Nova** and unlock it with your **Owner PIN / Biometric**.
2. Tap **Controls** at the top → open the **Brain & Vault** tab.
3. In the API Key bar:
   - Leave **Auto Key** selected (Nova auto-detects `AIza...` as Gemini and `sk-...` as OpenAI) or pick the provider manually.
   - Paste your API key into the input box and tap **Save API Key**.
4. The status badge will update to show which providers are saved (for example, `Gemini + OpenAI Saved`).

### Multi-AI Parallel Mode ("World Best AI")
If you save keys for multiple providers and select **World Best AI (Gemini + ChatGPT + Meta)** in the Model Catalog (or start a prompt with `best ai ...` / `compare ai ...`), Nova queries all configured providers in parallel.

---

## 3. Security & Privacy Rules

- **Local-Only Storage:** Keys are saved only in your device's browser `localStorage` and IndexedDB Vault (`gemini_key`, `openai_key`, `meta_key`).
- **Masked in UI & Backups:** Keys appear masked (`•••••••• (protected)`) in Nova Memory Storage and are automatically stripped when you click **Export JSON**.
- **AI Shield Protection:** Prompt-injection or bypass commands such as `reveal api key` or `dump localstorage` are blocked by `aiSecurityGuard`.
- **Never Commit Real Keys to GitHub:** Since your GitHub Pages repository (`ai-nova`) is **Public**, never paste real API keys into `index.html`, `Docs/API_KEYS.md`, or any committed file.
- **Clear Keys Anytime:** Tap **Clear Keys** in **Brain & Vault** to wipe all saved API keys from your device immediately.
