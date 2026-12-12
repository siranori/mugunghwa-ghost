import { getGameOpenAIKey } from '../../../lib/game-openai';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(
    { aiDialogueEnabled: Boolean(getGameOpenAIKey()) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
