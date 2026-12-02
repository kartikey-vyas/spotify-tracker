// Runtime-neutral helpers for workers that call rate-limited providers. Kept
// apart from external-music-worker.ts so a function can use them without
// bundling the MusicBrainz and Last.fm code.

/** Spaces calls at least `intervalMs` apart. */
export class ProviderPacer {
  private lastAt = 0;

  constructor(private readonly intervalMs: number) {}

  async wait(): Promise<void> {
    const remaining = this.lastAt + this.intervalMs - Date.now();
    if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
    this.lastAt = Date.now();
  }
}

/** A request-body number truncated into [minimum, maximum], or `fallback`. */
export function clampInteger(value: unknown, fallback: number, minimum: number, maximum: number): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(minimum, Math.min(Math.trunc(value), maximum))
    : fallback;
}
