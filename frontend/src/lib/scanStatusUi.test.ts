import { describe, expect, it } from 'vitest';
import { JobStatus } from '@/types/job';
import { formatScanModeBadge, viewerPlaceholderMessage } from './scanStatusUi';

describe('formatScanModeBadge', () => {
  it('labels room preset without sceneManifest as Room · full space', () => {
    expect(formatScanModeBadge('room', null)).toBe('Room · full space');
  });

  it('labels object preset without sceneManifest as Single object', () => {
    expect(formatScanModeBadge('quality', null)).toBe('Single object · quality');
  });

  it('preserves room shell and zone labels when sceneManifest has zones', () => {
    expect(
      formatScanModeBadge('room', {
        composition_mode: 'room_shell',
        shell_url: '/api/jobs/1/shell',
        zones: [{ id: 0, mesh_url: '/z0', transform: [] }],
      }),
    ).toBe('Room shell · 1 detail');
  });
});

describe('viewerPlaceholderMessage', () => {
  it('shows failure message when job status is error', () => {
    expect(viewerPlaceholderMessage('job-1', JobStatus.ERROR)).toMatch(/Reconstruction failed/);
  });

  it('shows loading message when job is active or hydrating', () => {
    expect(viewerPlaceholderMessage('job-1', JobStatus.RECONSTRUCTING)).toBe('Loading 3D model…');
    expect(viewerPlaceholderMessage('job-1', null)).toBe('Loading 3D model…');
  });

  it('shows upload prompt when no job exists', () => {
    expect(viewerPlaceholderMessage(null, null)).toMatch(/Upload a video/);
  });
});
