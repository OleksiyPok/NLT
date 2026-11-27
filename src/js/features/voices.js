// List of the voices of the browser.
import { EventTypes } from "../core/event-types.js";

export function createVoices({ bus }) {
  let voices = [];
  let availableLanguages = [];
  const emitter = bus;

  function computeAvailableLanguages() {
    availableLanguages = Array.from(
      new Set(
        voices
          .map((v) => (v.lang || "").split(/[-_]/)[0].toUpperCase())
          .filter(Boolean)
      )
    ).sort();
    if (!availableLanguages.includes("ALL")) availableLanguages.push("ALL");
  }

  function publish(evt) {
    const lightweight = voices.map((v) => ({ name: v.name, lang: v.lang }));
    emitter?.emit?.(evt, {
      voices: lightweight,
      availableLanguages: availableLanguages.slice(),
    });
  }

  function collect() {
    voices = speechSynthesis.getVoices() || [];
    computeAvailableLanguages();
    publish(EventTypes.VOICES_CHANGED);
  }

  async function load() {
    collect();
    for (let i = 0; i < 10 && !voices.length; i++) {
      await new Promise((r) => setTimeout(r, 200));
      collect();
    }
    publish(EventTypes.VOICES_LOADED);
  }

  if ("onvoiceschanged" in speechSynthesis)
    speechSynthesis.onvoiceschanged = () => collect();

  return {
    collect,
    load,
    getVoices: () => voices.slice(),
    getAvailableLanguages: () => availableLanguages.slice(),
  };
}
