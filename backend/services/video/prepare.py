"""Normalize an uploaded video before sending it to KIRI."""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Optional

from services.video.orientation import transpose_filter_for_rotation
from utils.shell import run_command

logger = logging.getLogger(__name__)

# KIRI Engine video APIs strictly state: "The video resolution must not exceed 1920x1080".
# Keep width <= 1920 and height <= 1080 for all orientations (portrait 9:16 -> ~608x1080,
# well above the 480px minimum width without exceeding height=1080).
KIRI_MAX_WIDTH = 1920
KIRI_MAX_HEIGHT = 1080
KIRI_MAX_FPS = 30.0
KIRI_FPS = 30


def target_fps_for_kiri(source_fps: Optional[float]) -> float:
    """Preserve source FPS when <= KIRI_MAX_FPS so frames are never duplicated."""
    if source_fps is not None and source_fps > 0:
        return min(float(source_fps), KIRI_MAX_FPS)
    return KIRI_MAX_FPS


def build_prepare_ffmpeg_cmd(
    source: Path,
    dest: Path,
    *,
    rotation_deg: int,
    display_width: int = 1920,
    display_height: int = 1080,
    source_fps: Optional[float] = None,
) -> list[str]:
    """Build the FFmpeg command that normalizes orientation, resolution, and FPS for KIRI."""
    filters: list[str] = []
    transpose = transpose_filter_for_rotation(rotation_deg)
    if transpose:
        filters.append(transpose)
    filters.append(
        f"scale='min({KIRI_MAX_WIDTH},iw)':'min({KIRI_MAX_HEIGHT},ih)':force_original_aspect_ratio=decrease"
    )
    filters.append("scale=trunc(iw/2)*2:trunc(ih/2)*2")
    fps = target_fps_for_kiri(source_fps)
    fps_str = str(int(fps)) if fps.is_integer() else f"{fps:.2f}".rstrip("0").rstrip(".")
    filters.append(f"fps={fps_str}")

    return [
        "ffmpeg",
        "-y",
        "-noautorotate",
        "-i",
        str(source),
        "-vf",
        ",".join(filters),
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "veryfast",
        "-crf",
        "20",
        "-movflags",
        "+faststart",
        "-metadata:s:v:0",
        "rotate=0",
        str(dest),
    ]


async def prepare_video_for_kiri(
    source: Path,
    dest: Path,
    *,
    rotation_deg: int,
    display_width: int,
    display_height: int,
    source_fps: Optional[float] = None,
) -> Path:
    """
    Bake display orientation into the pixels and normalize up to 1080p, <=30 fps for KIRI.

    Phone videos often keep a rotate tag; without baking it the reconstruction comes out sideways.
    """
    dest.parent.mkdir(parents=True, exist_ok=True)
    cmd = build_prepare_ffmpeg_cmd(
        source,
        dest,
        rotation_deg=rotation_deg,
        display_width=display_width,
        display_height=display_height,
        source_fps=source_fps,
    )
    logger.info(
        "Normalizing %s for KIRI (rotation=%s, display=%dx%d, target_fps=%.1f)",
        source.name,
        rotation_deg,
        display_width,
        display_height,
        target_fps_for_kiri(source_fps),
    )
    await run_command(cmd, timeout=600)
    return dest
