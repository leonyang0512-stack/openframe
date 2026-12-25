// Recognize a timecode at the start of a comment when playback time is unavailable.
export function getCommentTime(timestamp: number, content: string | null | undefined): number {
  if (timestamp !== 0) return timestamp;
  const text = content?.trim() ?? '';
  const clock = text.match(/^(\d{1,3}):(\d{2})(?::(\d{2}))?(?!\d)/);
  if (clock) {
    const first = Number(clock[1]);
    const second = Number(clock[2]);
    const third = clock[3] === undefined ? undefined : Number(clock[3]);
    if (second < 60 && (third === undefined || third < 60)) {
      return third === undefined ? first * 60 + second : first * 3600 + second * 60 + third;
    }
  }
  const seconds = text.match(/^(\d+(?:\.\d+)?)\s*秒/);
  return seconds ? Number(seconds[1]) : timestamp;
}
