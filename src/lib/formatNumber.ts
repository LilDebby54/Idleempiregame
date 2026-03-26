export function formatNumber(n: number): string {
  if (n === undefined || n === null || isNaN(n)) return '0';
  if (n < 1000) return n.toFixed(n < 10 ? 1 : 0);
  if (n < 1_000_000) return (n / 1000).toFixed(2) + 'K';
  if (n < 1_000_000_000) return (n / 1_000_000).toFixed(2) + 'M';
  if (n < 1_000_000_000_000) return (n / 1_000_000_000).toFixed(2) + 'B';
  if (n < 1_000_000_000_000_000) return (n / 1_000_000_000_000).toFixed(2) + 'T';
  return (n / 1_000_000_000_000_000).toFixed(2) + 'Qa';
}

export function formatTime(seconds: number): string {
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${Math.floor(seconds % 60)}s`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}
