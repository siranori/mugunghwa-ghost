import { getGameOpenAIKey } from '../../../lib/game-openai';

export async function POST(request: Request) {
  const apiKey = getGameOpenAIKey();
  if (!apiKey) return Response.json({ error: '이 게임에서 AI 기능이 비활성화되어 있습니다.' }, { status: 503 });
  try {
    const body = await request.json() as { text?: unknown };
    if (typeof body.text !== 'string' || !body.text.trim()) return Response.json({ error: '읽을 대사가 없습니다.' }, { status: 400 });
    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice: 'shimmer',
        input: body.text.trim().slice(0, 900),
        instructions: '한국어로 말한다. 오래된 부적에 갇힌 젊은 여성 술래귀의 낮고 서늘한 목소리다. 속삭이듯 천천히 말하고 말줄임표에서 짧게 멈춘다. 감정은 슬픔과 호기심이 섞여 있으며 과장해 소리치지 않는다.',
        response_format: 'mp3',
        speed: 1.1,
      }),
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('Speech generation failed:', response.status, detail.slice(0, 300));
      return Response.json({ error: '귀신의 목소리를 만들지 못했습니다.' }, { status: 502 });
    }
    return new Response(await response.arrayBuffer(), { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Speech route error:', error instanceof Error ? error.message : 'Unknown error');
    return Response.json({ error: '귀신의 목소리가 끊겼습니다.' }, { status: 500 });
  }
}
