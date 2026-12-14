import { JobStatus, type SceneManifestResponse } from '@/types/job';

export function formatScanModeBadge(
  jobQualityPreset: string | null | undefined,
  sceneManifest?: SceneManifestResponse | null,
): string | null {
  if (!jobQualityPreset) return null;
  const hasZones = (sceneManifest?.zones?.length ?? 0) > 0;
  if (sceneManifest?.shell_url || sceneManifest?.composition_mode === 'room_shell' || hasZones) {
    if (sceneManifest?.shell_url) {
      return `Room shell${hasZones ? ` · ${sceneManifest.zones.length} detail` : ''}`;
    }
    return `Room · ${sceneManifest?.zones?.length ?? 0} zones`;
  }
  if (jobQualityPreset === 'room') {
    return 'Room · full space';
  }
  return `Single object · ${jobQualityPreset}`;
}

export function viewerPlaceholderMessage(
  jobId: string | null,
  jobStatus: JobStatus | null,
): string {
  if (!jobId) {
    return 'Upload a video to start reconstruction. Your 3D model will appear here.';
  }
  if (jobStatus === JobStatus.ERROR) {
    return 'Reconstruction failed. Re-run with a different preset or upload a new video.';
  }
  return 'Loading 3D model…';
}
