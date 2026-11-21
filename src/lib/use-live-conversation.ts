"use client";

import type { LiveServerMessage, Session } from "@google/genai";
import { useCallback, useEffect, useRef, useState } from "react";
import { Microphone, Speaker } from "@/lib/audio";
import { MAX_SESSION_SECONDS, type Turn } from "@/lib/speaking";
import { ensureSession } from "@/lib/supabase/client";

export type LiveStatus = "idle" | "connecting" | "live" | "ended" | "error";

type StartOptions = { level: string; scenario: string; voice: string; lang: string };

/** Runs one voice conversation with Gemini Live: token, mic, playback and the running transcript. */
export function useLiveConversation() {
  const [status, setStatus] = useState<LiveStatus>("idle");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [error, setError] = useState("");
  const [micError, setMicError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);

  const session = useRef<Session | null>(null);
  const mic = useRef<Microphone | null>(null);
  const speaker = useRef<Speaker | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const micLevel = useRef(0);

  const append = useCallback((role: Turn["role"], text: string) => {
    if (!text) return;
    setTurns((prev) => {
      const last = prev[prev.length - 1];
      if (last?.role === role) return [...prev.slice(0, -1), { role, text: last.text + text }];
      return [...prev, { role, text: text.trimStart() }];
    });
  }, []);

  const cleanup = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    mic.current?.stop();
    mic.current = null;
    try {
      session.current?.close();
    } catch {
      // Already closed.
    }
    session.current = null;
    speaker.current?.close();
    speaker.current = null;
  }, []);

  const end = useCallback(() => {
    cleanup();
    setStatus((s) => (s === "error" ? s : "ended"));
  }, [cleanup]);

  const onMessage = useCallback(
    (m: LiveServerMessage) => {
      const content = m.serverContent;
      if (content?.interrupted) speaker.current?.interrupt();
      for (const part of content?.modelTurn?.parts ?? []) {
        if (part.inlineData?.data) speaker.current?.play(part.inlineData.data);
      }
      if (content?.inputTranscription?.text) append("user", content.inputTranscription.text);
      if (content?.outputTranscription?.text) append("ai", content.outputTranscription.text);
      if (m.goAway) end();
    },
    [append, end],
  );

  const start = useCallback(
    async ({ level, scenario, voice, lang }: StartOptions) => {
      setStatus("connecting");
      setError("");
      setMicError("");
      setTurns([]);
      setSeconds(0);
      setMuted(false);

      // Created inside the click so the browser lets it play sound.
      speaker.current = new Speaker();
      speaker.current.resume();

      try {
        await ensureSession();
        const res = await fetch("/api/live-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ level, scenario, voice, lang }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error ?? "Could not start the conversation.");

        const { GoogleGenAI } = await import("@google/genai");
        const ai = new GoogleGenAI({ apiKey: json.token, httpOptions: { apiVersion: "v1alpha" } });
        session.current = await ai.live.connect({
          model: json.model,
          config: json.config,
          callbacks: {
            onmessage: onMessage,
            onerror: (e) => {
              setError(e.message || "The connection was lost.");
              setStatus("error");
              cleanup();
            },
            onclose: () => {
              if (session.current) end();
            },
          },
        });

        session.current.sendRealtimeInput({ text: "[start]" });
        setStatus("live");

        // The greeting starts while the browser is still asking for microphone permission.
        const microphone = new Microphone();
        mic.current = microphone;
        microphone
          .start(
            (data) => session.current?.sendRealtimeInput({ audio: { data, mimeType: "audio/pcm;rate=16000" } }),
            (level) => (micLevel.current = level),
          )
          .catch(() => {
            microphone.stop();
            if (mic.current === microphone) mic.current = null;
            setMicError("No microphone access. Allow the microphone in the browser, or type your answers below.");
          });
        timer.current = setInterval(() => {
          setSeconds((s) => {
            if (s + 1 >= MAX_SESSION_SECONDS) end();
            return s + 1;
          });
        }, 1000);
      } catch (e) {
        cleanup();
        setError(e instanceof Error ? e.message : "Could not start the conversation.");
        setStatus("error");
      }
    },
    [cleanup, end, onMessage],
  );

  const sendText = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean || !session.current) return;
    speaker.current?.interrupt();
    setTurns((prev) => [...prev, { role: "user", text: clean }]);
    session.current.sendRealtimeInput({ text: clean });
  }, []);

  const toggleMute = useCallback(() => {
    if (!mic.current) return;
    mic.current.muted = !mic.current.muted;
    setMuted(mic.current.muted);
  }, []);

  const reset = useCallback(() => {
    cleanup();
    setStatus("idle");
    setTurns([]);
    setError("");
  }, [cleanup]);

  useEffect(() => cleanup, [cleanup]);

  return {
    status,
    turns,
    error,
    micError,
    seconds,
    muted,
    start,
    end,
    reset,
    sendText,
    toggleMute,
    /** Read inside requestAnimationFrame for the visualiser. */
    levels: () => ({ mic: micLevel.current, ai: speaker.current?.level() ?? 0 }),
  };
}
