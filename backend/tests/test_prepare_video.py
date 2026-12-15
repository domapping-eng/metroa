"""Tests for KIRI video preparation and orientation-aware scaling."""
import asyncio
import json
import shutil
import subprocess

import pytest

from services.video.prepare import (
    KIRI_MAX_FPS,
    KIRI_MAX_LONG,
    KIRI_MAX_SHORT,
    build_prepare_ffmpeg_cmd,
    kiri_scale_bounds,
    prepare_video_for_kiri,
    target_fps_for_kiri,
)


def test_target_fps_for_kiri_caps_without_upsampling() -> None:
    assert target_fps_for_kiri(60.0) == KIRI_MAX_FPS
    assert target_fps_for_kiri(30.0) == KIRI_MAX_FPS
    assert target_fps_for_kiri(24.0) == 24.0
    assert target_fps_for_kiri(15.0) == 15.0
    assert target_fps_for_kiri(None) == KIRI_MAX_FPS


def test_kiri_scale_bounds_matches_orientation() -> None:
    assert kiri_scale_bounds(1920, 1080) == (KIRI_MAX_LONG, KIRI_MAX_SHORT)
    assert kiri_scale_bounds(1080, 1920) == (KIRI_MAX_SHORT, KIRI_MAX_LONG)


def test_build_prepare_ffmpeg_cmd_portrait_rotation_and_bounds(tmp_path) -> None:
    src = tmp_path / "in.mov"
    dst = tmp_path / "out.mp4"
    cmd = build_prepare_ffmpeg_cmd(
        src,
        dst,
        rotation_deg=90,
        display_width=1080,
        display_height=1920,
        source_fps=60.0,
    )
    vf = cmd[cmd.index("-vf") + 1]
    assert f"min({KIRI_MAX_SHORT},iw)" in vf
    assert f"min({KIRI_MAX_LONG},ih)" in vf
    assert "transpose=1" in vf
    assert "fps=30" in vf
    assert "-movflags" in cmd
    assert "+faststart" in cmd


def test_build_prepare_ffmpeg_cmd_keeps_low_fps(tmp_path) -> None:
    src = tmp_path / "in.mp4"
    dst = tmp_path / "out.mp4"
    cmd = build_prepare_ffmpeg_cmd(
        src,
        dst,
        rotation_deg=0,
        display_width=1920,
        display_height=1080,
        source_fps=15.0,
    )
    vf = cmd[cmd.index("-vf") + 1]
    assert "transpose" not in vf
    assert "fps=15" in vf


@pytest.mark.skipif(
    not shutil.which("ffmpeg") or not shutil.which("ffprobe"),
    reason="ffmpeg/ffprobe required",
)
def test_prepare_video_for_kiri_portrait_preserves_full_1080p(tmp_path) -> None:
    src = tmp_path / "portrait_1080x1920.mp4"
    dst = tmp_path / "prepared.mp4"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "color=c=black:s=1080x1920:d=0.1:r=30",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            str(src),
        ],
        check=True,
        capture_output=True,
    )

    asyncio.run(
        prepare_video_for_kiri(
            src,
            dst,
            rotation_deg=0,
            display_width=1080,
            display_height=1920,
            source_fps=30.0,
        )
    )
    assert dst.is_file()

    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "quiet",
            "-print_format",
            "json",
            "-show_streams",
            str(dst),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    stream = json.loads(probe.stdout)["streams"][0]
    assert stream["width"] == 1080
    assert stream["height"] == 1920
    assert stream["r_frame_rate"] == "30/1"
