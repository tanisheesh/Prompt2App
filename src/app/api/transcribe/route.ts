import { type NextRequest, NextResponse } from 'next/server';
import {
  clientClosedResponse,
  errorResponse,
  rateLimitResponse,
  upstreamErrorResponse,
} from '@/lib/api-responses';
import { getGroqClient } from '@/lib/groq';
import { createRateLimiter } from '@/lib/rate-limit';
import { MAX_AUDIO_BYTES, MIN_AUDIO_BYTES } from '@/lib/schemas';

export const runtime = 'nodejs';
export const maxDuration = 30;

const ROUTE = '/api/transcribe';
const TOO_LARGE_MESSAGE = 'Audio recording exceeds the 15 MB size limit.';
/** Room for multipart boundaries and headers around the audio part. */
const MULTIPART_OVERHEAD_BYTES = 64 * 1024;
const checkRateLimit = createRateLimiter({ limit: 10, windowMs: 60_000 });

export async function POST(req: NextRequest) {
  const limited = rateLimitResponse(req, checkRateLimit);
  if (limited) return limited;

  // Reject oversized uploads before buffering the body in memory.
  const declaredLength = Number(req.headers.get('content-length'));
  if (declaredLength > MAX_AUDIO_BYTES + MULTIPART_OVERHEAD_BYTES) {
    return errorResponse(TOO_LARGE_MESSAGE, 413);
  }

  let audioFile: FormDataEntryValue | null;
  try {
    audioFile = (await req.formData()).get('audio');
  } catch {
    return errorResponse('Invalid form data request body.', 400);
  }

  if (!(audioFile instanceof File)) {
    return errorResponse('No audio file uploaded for transcription.', 400);
  }
  if (audioFile.size < MIN_AUDIO_BYTES) {
    return errorResponse(
      'Recording was too short. Please speak for at least 1 second.',
      400
    );
  }
  if (audioFile.size > MAX_AUDIO_BYTES) {
    return errorResponse(TOO_LARGE_MESSAGE, 413);
  }

  try {
    const transcription = await getGroqClient().audio.transcriptions.create(
      {
        file: audioFile,
        model: 'whisper-large-v3-turbo',
        response_format: 'json',
        temperature: 0,
      },
      { signal: req.signal }
    );

    return NextResponse.json({ text: (transcription.text || '').trim() });
  } catch (err) {
    if (req.signal.aborted) return clientClosedResponse();
    return upstreamErrorResponse(
      ROUTE,
      err,
      'Voice transcription failed. Please try again.'
    );
  }
}
