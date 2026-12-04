/** True when the URL is the "create scan" flow (scanId param or legacy dedicated route). */
export function isNewScanRoute(scanId: string | undefined, pathname: string): boolean {
  if (scanId === 'new') return true;
  return pathname.replace(/\/$/, '').endsWith('/scans/new');
}