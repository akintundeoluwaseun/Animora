// Thin OpenAI REST client -- the fast backup used when Gemini is slow, overloaded, or resting.
// Same result shape as geminiGenerate(): { text, finishReason, usage, model }.
// Only used by geminiGenerate() itself as a second source of real AI writing, never called directly
// by the rest of the app, so every existing caller gets the backup for free.

const API = 'https://api.openai.com/v1/chat/completions';
// gpt-4o-mini: fast, cheap, handles the pictures our "describe this photo" calls send it.
// Override with OPENAI_MODEL if you want a different one.
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

export async function openaiGenerate({
  system, messages, temperature = 0.7, maxOutputTokens = 2048, json = false,
  timeoutMs = 15000, apiKey = process.env.OPENAI_API_KEY,
}) {
  if (!apiKey) throw Object.assign(new Error('OPENAI_API_KEY is not set'), { status: 501 });
  const body = {
    model: MODEL,
    temperature,
    max_tokens: maxOutputTokens,
    messages: [
      { role: 'system', content: system },
      ...messages.map((m) => ({
        role: m.role === 'model' || m.role === 'assistant' ? 'assistant' : 'user',
        content: (m.images || []).length
          ? [
            { type: 'text', text: m.text },
            ...m.images.map((img) => ({ type: 'image_url', image_url: { url: `data:${img.mimeType};base64,${img.data}` } })),
          ]
          : m.text,
      })),
    ],
    ...(json ? { response_format: { type: 'json_object' } } : {}),
  };
  let res;
  try {
    res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    throw Object.assign(new Error(`OpenAI request failed: ${e.message}`), { status: 503 });
  }
  if (!res.ok) {
    const errText = await res.text();
    throw Object.assign(new Error(`OpenAI ${res.status}: ${errText.slice(0, 300)}`), { status: res.status });
  }
  const out = await res.json();
  const choice = out.choices?.[0];
  const text = choice?.message?.content || '';
  if (!text) throw new Error(`OpenAI returned no text (finish_reason: ${choice?.finish_reason || 'unknown'})`);
  return { text, finishReason: choice.finish_reason, usage: out.usage, model: `openai:${MODEL}` };
}
