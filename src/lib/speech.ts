"use client";

import { LANGUAGES, type Lang } from "@/lib/languages";

// Free browser speech: read-aloud (speechSynthesis) and speech-to-text (Web Speech API).
// Both run in the browser, so practice exercises don't use the AI quota.

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, lang: Lang, { slow = false, onEnd }: { slow?: boolean; onEnd?: () => void } = {}) {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  const wanted = LANGUAGES[lang].speech;
  const voices = synth.getVoices();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voices.find((v) => v.lang === wanted) ?? voices.find((v) => v.lang.startsWith(lang)) ?? null;
  utterance.lang = utterance.voice?.lang ?? wanted;
  utterance.rate = slow ? 0.6 : 0.9;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  synth.cancel();
  synth.speak(utterance);
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function recognitionClass(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canRecognize() {
  return recognitionClass() !== null;
}

/** Listens once and resolves with what was heard. Returns a function that stops listening early. */
export function listenOnce(lang: Lang, onDone: (heard: string, error?: string) => void) {
  const Rec = recognitionClass();
  if (!Rec) {
    onDone("", "unsupported");
    return () => {};
  }
  const rec = new Rec();
  rec.lang = LANGUAGES[lang].speech;
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  let heard = "";
  let finished = false;
  const finish = (error?: string) => {
    if (finished) return;
    finished = true;
    onDone(heard, error);
  };
  rec.onresult = (e) => {
    heard = Array.from(e.results)
      .map((r) => r[0]?.transcript ?? "")
      .join(" ")
      .trim();
  };
  rec.onerror = (e) => finish(e.error);
  rec.onend = () => finish();
  rec.start();
  return () => rec.stop();
}
