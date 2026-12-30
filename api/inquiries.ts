import { z } from 'zod';
import { methodNotAllowed, readJsonBody, sendJson, type NodeReq, type NodeRes } from './_utils/http.js';

const inquirySchema = z.object({
  type: z.enum(['Appointment', 'Callback', 'Contact', 'Service Inquiry']),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().min(8).max(20),
  service: z.string().trim().max(120).optional(),
  preferredDate: z.string().trim().max(40).optional(),
  message: z.string().trim().min(5).max(2000),
  consent: z.literal(true),
});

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

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    sendJson(res, 400, {
      error: 'Please complete all required fields and provide data-processing consent.',
      issues: parsed.error.issues,
    });
    return;
  }

  const referenceId = `MFD-${Date.now().toString(36).toUpperCase()}`;
  sendJson(res, 200, {
    success: true,
    referenceId,
    receivedAt: new Date().toISOString(),
    mode: 'prototype_validated',
    message:
      'Your request has been validated and logged in your local browser session. To connect directly with The Stotram Moneymart right away, call +91 9887987749 or email thestotrammoneymart@gmail.com.',
  });
}
