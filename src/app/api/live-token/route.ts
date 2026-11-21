import { GoogleGenAI, Modality } from "@google/genai";
import { speakingInstruction } from "@/lib/ai/prompts";
import { aiFailure, jsonError, readBody } from "@/lib/ai/route-helpers";
import { getLevel } from "@/lib/curriculum";
import { isLang } from "@/lib/languages";
import { MAX_SESSION_SECONDS, getScenario } from "@/lib/speaking";

const VOICES = ["Kore", "Puck"] as const;

// Hands the browser a one-time Live API token. The real key never leaves the server, and the token is locked
// to this model and instruction, so it can't be reused for anything else.
export async function POST(req: Request) {
  const body = await readBody(req);
  if (body instanceof Response) return body;

  const key = process.env.GEMINI_API_KEY;
  if (!key) return jsonError("Speaking practice needs GEMINI_API_KEY.", 503);

  const level = typeof body.level === "string" ? getLevel(body.level) : undefined;
  const scenario = typeof body.scenario === "string" ? getScenario(body.scenario) : undefined;
  if (!level || !scenario) return jsonError("Unknown level or scenario");
  const voice = VOICES.includes(body.voice as (typeof VOICES)[number]) ? (body.voice as string) : VOICES[0];
  const lang = isLang(body.lang) ? body.lang : "en";

  const model = process.env.GEMINI_LIVE_MODEL || "gemini-3.8-live";
  const config = {
    responseModalities: [Modality.AUDIO],
    systemInstruction: speakingInstruction(lang, level.id, scenario),
    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
    inputAudioTranscription: {},
    outputAudioTranscription: {},
  };

  try {
    const ai = new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion: "v1alpha" } });
    const now = Date.now();
    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(now + (MAX_SESSION_SECONDS + 60) * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60_000).toISOString(),
        liveConnectConstraints: { model, config },
        lockAdditionalFields: [],
        httpOptions: { apiVersion: "v1alpha" },
      },
    });
    return Response.json({ token: token.name, model, config });
  } catch (err) {
    return aiFailure(err);
  }
}
