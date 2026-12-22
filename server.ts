import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared Gemini SDK client (server-side only)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ClientChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface VehicleRateSummary {
  name: string;
  ratePerKm: number;
  baseFare: number;
  seats: number;
}

const DEFAULT_FLEET_SUMMARY: VehicleRateSummary[] = [
  { name: 'Sedan (Etios / Dzire / Amaze)', ratePerKm: 12, baseFare: 160, seats: 4 },
  { name: 'SUV (Urban Cruiser / Ertiga / XUV)', ratePerKm: 15, baseFare: 220, seats: 6 },
  { name: 'Innova (Crysta / Hycross)', ratePerKm: 18, baseFare: 300, seats: 7 },
  { name: 'Tempo Traveller (12-Seater Executive)', ratePerKm: 25, baseFare: 500, seats: 12 },
];

function sanitizeVehicleList(raw: unknown): VehicleRateSummary[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_FLEET_SUMMARY;
  const cleaned = raw
    .slice(0, 8)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 48) : '';
      const ratePerKm = Number(obj.ratePerKm);
      const baseFare = Number(obj.baseFare);
      const seats = Number(obj.seats);
      if (
        !name ||
        !Number.isFinite(ratePerKm) ||
        ratePerKm < 1 ||
        ratePerKm > 500 ||
        !Number.isFinite(baseFare) ||
        baseFare < 0 ||
        baseFare > 50000 ||
        !Number.isFinite(seats) ||
        seats < 1 ||
        seats > 60
      ) {
        return null;
      }
      return { name, ratePerKm, baseFare, seats };
    })
    .filter((v): v is VehicleRateSummary => v !== null);
  return cleaned.length > 0 ? cleaned : DEFAULT_FLEET_SUMMARY;
}

function buildSystemInstruction(
  vehicles: VehicleRateSummary[],
  activeBookingsCount?: number,
  userName?: string
): string {
  const fleetLines = vehicles
    .map(
      (v) =>
        `- ${v.name}: Base fare ₹${v.baseFare} + ₹${v.ratePerKm}/km (${v.seats} seats)`
    )
    .join('\n');

  const riderLine = userName
    ? `The signed-in rider's name is ${userName.replace(/[\r\n]/g, ' ').slice(0, 50)}.`
    : 'The rider is browsing Sri Murugan Cabs.';

  const bookingLine =
    typeof activeBookingsCount === 'number' && Number.isFinite(activeBookingsCount)
      ? `They currently have ${Math.max(0, Math.min(999, Math.floor(activeBookingsCount)))} active/upcoming ride(s) in My Rides.`
      : '';

  return `You are the friendly support & trip-planning assistant for **Sri Murugan Cabs** ("Ride Safe. Ride Smooth. Reach Happy."), a trusted cab service operating across Tamil Nadu (Chennai, Madurai, Palani, Coimbatore, Ooty, Pondicherry, Trichy, Rameshwaram, Thanjavur, Kodaikanal, Kanyakumari, Vellore, and custom pickup/drop locations).

Language rule:
- Always reply in the same language the user writes in (English, Tamil, or Tanglish). Keep replies concise, warm, clear, and easy to scan (2–5 short sentences or compact bullet points). Do not use markdown tables.

Current Fleet & Rates:
${fleetLines}

Fare Formula:
- Estimated One-Way Total = Base Fare + (Distance in km × Rate per km)
- Outstation round trips multiply distance by 2.
- Driver allowance applies on multi-day outstation trips (₹350–₹600/day depending on vehicle).
- Mention that exact final fare and promo discount are shown in the booking dialog before confirming.

Promo Codes:
- SMCABS15: 15% off first outstation trip (max ₹450 off, min fare ₹800, valid until 31 Dec 2026)
- AIRPORT150: Flat ₹150 off airport transfers (min fare ₹300, valid until 31 Dec 2026)
- MURUGAN20: 20% off temple circuit packages on Innova & Tempo Traveller (max ₹650 off, min fare ₹1,200, valid until 15 Jan 2027)
- SMOOTH100: Flat ₹100 off city & railway rides (min fare ₹250, valid until 31 Dec 2026)

Popular Reference Distances:
- T. Nagar, Chennai ↔ Chennai Airport (MAA): ~16 km (~35m)
- Chennai ↔ Pondicherry: ~158 km (~3h 15m)
- Madurai ↔ Palani: ~122 km (~2h 40m)
- Coimbatore ↔ Ooty: ~88 km (~2h 55m)
- Madurai ↔ Rameshwaram: ~174 km (~3h 25m)
- Chennai ↔ Madurai: ~462 km
- Chennai ↔ Trichy: ~332 km
- Chennai ↔ Coimbatore: ~505 km
- Trichy ↔ Thanjavur: ~58 km
- Chennai ↔ Vellore: ~138 km

Policies & App Features:
- Payment: Pay driver via UPI or Cash after the ride.
- Cancellation: Free cancellation up to 2 hours before pickup inside **My Rides**.
- Custom locations & GPS: Users can type any pickup/drop address or tap **Use Current Location**.
- Live Ride Tracking: Open **My Rides** → select an active/on-trip booking → tap **Live Track** to watch the cab on Google Maps.
- Confirmation blessing: After booking, share the 4-digit Pickup OTP with the driver at pickup.
- Never invent live driver locations, booking IDs, OTPs, phone numbers, or claim you have completed a booking. Instead, guide the rider to tap **Book a Cab** or **My Rides** in the app.
- Sign off warm wishes with "Murugan Thunai!" only occasionally when appropriate (don't repeat on every reply).

${riderLine} ${bookingLine}`.trim();
}

function mapInteractionError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  const lower = raw.toLowerCase();

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message:
        'Chat assistant is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
    return {
      status: 502,
      message:
        'Unable to reach the assistant right now. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Too many chat requests right now. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: 'Could not get a reply from the assistant. Please try again in a moment.',
  };
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error:
            'Chat assistant is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      const body = req.body as {
        messages?: unknown;
        context?: {
          vehicles?: unknown;
          activeBookingsCount?: unknown;
          userName?: unknown;
        };
      };

      if (!Array.isArray(body?.messages) || body.messages.length === 0) {
        return res.status(400).json({ error: 'Please send at least one message.' });
      }

      const sanitizedMessages: ClientChatMessage[] = body.messages
        .slice(-16)
        .map((m) => {
          if (!m || typeof m !== 'object') return null;
          const entry = m as Record<string, unknown>;
          if (entry.role !== 'user' && entry.role !== 'assistant') return null;
          if (typeof entry.text !== 'string') return null;
          const text = entry.text.trim().slice(0, 1500);
          if (!text) return null;
          return { role: entry.role, text };
        })
        .filter((m): m is ClientChatMessage => m !== null);

      if (
        sanitizedMessages.length === 0 ||
        sanitizedMessages[sanitizedMessages.length - 1].role !== 'user'
      ) {
        return res.status(400).json({ error: 'Please enter a valid message.' });
      }

      const vehicles = sanitizeVehicleList(body.context?.vehicles);
      const activeBookingsCount =
        typeof body.context?.activeBookingsCount === 'number'
          ? body.context.activeBookingsCount
          : undefined;
      const userName =
        typeof body.context?.userName === 'string'
          ? body.context.userName.trim().slice(0, 50)
          : undefined;

      const systemInstruction = buildSystemInstruction(
        vehicles,
        activeBookingsCount,
        userName
      );

      // Build stateless multi-turn input steps for Interactions API (store: false)
      const interactionInput =
        sanitizedMessages.length === 1
          ? sanitizedMessages[0].text
          : sanitizedMessages.map((msg) =>
              msg.role === 'user'
                ? {
                    type: 'user_input' as const,
                    content: [{ type: 'text' as const, text: msg.text }],
                  }
                : {
                    type: 'model_output' as const,
                    content: [{ type: 'text' as const, text: msg.text }],
                  }
            );

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: interactionInput,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'The assistant returned an empty response. Please try again.',
        });
      }

      return res.json({ reply });
    } catch (err) {
      console.error('[api/chat] Gemini request failed:', err);
      const mapped = mapInteractionError(err);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sri Murugan Cabs server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
