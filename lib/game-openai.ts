export function getGameOpenAIKey(): string | undefined {
  if (process.env.GAME_OPENAI_ENABLED !== 'true') return undefined;

  return process.env.OPENAI_API_KEY?.trim() || undefined;
}
