import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { methodNotAllowed, readJsonBody, sendJson, type NodeReq, type NodeRes } from './_utils/http.ts';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const chatSchema = z.object({
  question: z.string().trim().min(2).max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(4000),
      })
    )
    .max(12)
    .optional(),
});

const SYSTEM_INSTRUCTION = `You are "DEKHO AI — Your Financial Learning Companion" on Mutual Funds Dekho (operated by The Stotram Moneymart, an AMFI-Registered Mutual Fund & SIF Distributor, ARN-347083).

STRICT REGULATORY & SAFETY RULES:
1. Provide ONLY general financial education and investor literacy concepts for Indian mutual fund and personal finance learners.
2. NEVER invent, guess, or fabricate live NAV values, stock prices, Nifty/Sensex/Gold levels, or specific scheme return figures.
3. NEVER provide personalized investment advice, buy/sell/hold calls, or recommend specific mutual fund schemes or stocks. Always respect the boundary between an AMFI-registered distributor (education & execution) and a SEBI-registered Investment Adviser (RIA).
4. Use clear, concise, beginner-friendly English with Indian context (INR, SIP, SWP, STP, XIRR, CAGR, Expense Ratio, ELSS, NPS, SGB, AMFI, SEBI). Aim for crisp, well-structured answers under 180 words unless the user asks for deeper detail.
5. Output clean plain text with short paragraphs and "• " bullets where helpful — do not use raw markdown syntax like **bold** or ## headings. End with a single short line noting the concept source (e.g., "Source concept: AMFI Investor Education — educational only, not personalised investment advice.").`;

export default async function handler(req: NodeReq, res: NodeRes): Promise<void> {
  if (req.method !== 'POST') {
    methodNotAllowed(res, 'POST');
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, {
      error: err instanceof Error ? err.message : 'Invalid request payload.',
    });
    return;
  }

  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    sendJson(res, 400, { error: 'Please enter a valid financial education question.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    sendJson(res, 503, {
      error:
        'DEKHO AI is waiting for GEMINI_API_KEY configuration in your environment variables. Please configure the server key to enable live AI explanations.',
    });
    return;
  }

  try {
    const historyInput = (parsed.data.history || []).map((m) =>
      m.role === 'user'
        ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.text }] }
        : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.text }] }
    );

    const inputPayload =
      historyInput.length > 0
        ? [
            ...historyInput,
            {
              type: 'user_input' as const,
              content: [{ type: 'text' as const, text: parsed.data.question }],
            },
          ]
        : parsed.data.question;

    const stream = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: inputPayload,
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: 'minimal' },
      stream: true,
      store: false,
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    let closed = false;
    res.on('close', () => {
      closed = true;
    });

    let emittedAny = false;
    for await (const event of stream) {
      if (closed) break;
      if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
        emittedAny = true;
        res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
      }
    }

    if (!closed) {
      if (!emittedAny) {
        res.write(
          `event: error\ndata: ${JSON.stringify({
            error: 'Received an empty response from DEKHO AI. Please retry.',
          })}\n\n`
        );
      } else {
        res.write(`event: done\ndata: ${JSON.stringify({ done: true })}\n\n`);
      }
      res.end();
    }
  } catch (err) {
    console.error('DEKHO AI error:', err);
    const errMsg =
      'Unable to generate an answer from DEKHO AI right now. Verify GEMINI_API_KEY in your environment variables or try again shortly.';
    if (!res.headersSent) {
      sendJson(res, 502, { error: errMsg });
    } else {
      res.write(`event: error\ndata: ${JSON.stringify({ error: errMsg })}\n\n`);
      res.end();
    }
  }
}
