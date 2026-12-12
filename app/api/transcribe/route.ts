import { getGameOpenAIKey } from '../../../lib/game-openai';

export async function POST(request: Request) {
  const apiKey = getGameOpenAIKey();
  if (!apiKey) return Response.json({ error: '이 게임에서 AI 기능이 비활성화되어 있습니다.' }, { status: 503 });
  try {
    const incoming = await request.formData();
    const audio = incoming.get('audio');
    if (!(audio instanceof File) || audio.size === 0) return Response.json({ error: '녹음된 음성이 없습니다.' }, { status: 400 });
    if (audio.size > 12 * 1024 * 1024) return Response.json({ error: '음성이 너무 깁니다.' }, { status: 413 });
    const mime = audio.type.toLowerCase();
    const extension = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : mime.includes('wav') ? 'wav' : 'webm';
    const form = new FormData();
    form.append('file', audio, `voice.${extension}`);
    form.append('model', 'gpt-4o-mini-transcribe');
    form.append('language', 'ko');
    form.append('prompt', '한국어 AR 공포 게임 대화. 플레이어는 여성 술래귀에게 한을 풀어주려 말한다. 주요 어휘: 퇴마사, 술래귀, 부적, 봉인, 승천, 한, 원한, 무궁화꽃이 피었습니다. 말한 내용만 자연스러운 한국어로 정확히 받아쓴다.');
    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${apiKey}` }, body: form });
    const result = await response.json() as { text?: string; error?: { message?: string } };
    if (!response.ok) {
      console.error('Transcription failed:', response.status, result.error?.message ?? 'Unknown error');
      return Response.json({ error: '목소리를 알아듣지 못했습니다.' }, { status: 502 });
    }
    const text = result.text?.trim();
    if (!text) return Response.json({ error: '들린 말이 없습니다.' }, { status: 422 });
    return Response.json({ text: text.slice(0, 1200) });
  } catch (error) {
    console.error('Transcription route error:', error instanceof Error ? error.message : 'Unknown error');
    return Response.json({ error: '음성 연결이 끊겼습니다.' }, { status: 500 });
  }
}
