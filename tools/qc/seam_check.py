#!/usr/bin/env python3
"""Check visual continuity at sliced-render boundaries.

For every cut frame B (the first frame of a slice after the first), stills
for B-1, B and B+1 are extracted for the local visual check.  Mean absolute
frame differences around the seam are also measured.  A cut that falls on a
declared scene boundary is expected to change abruptly and is recorded as a
scene cut.  A mid-scene seam fails only on an egregious jump or an unexpected
black frame; a suspicious duplicate is reported as a warning because a
composition may legitimately hold a frame.
"""
import argparse
import json
import os
import subprocess
import sys

try:
    import numpy as np
except ImportError:  # pragma: no cover - CI installs numpy
    np = None


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def parse_frames(raw):
    if not raw:
        return []
    return sorted({int(part) for part in raw.replace(",", " ").split()
                   if part.strip()})


def extract_still(mp4, frame, out_path):
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", mp4,
           "-vf", f"select='eq(n\\,{frame})'", "-frames:v", "1",
           "-q:v", "3", out_path]
    result = run(cmd)
    return result.returncode == 0 and os.path.isfile(out_path)


def frame_gray(mp4, frame, width=320):
    """Return a small grayscale frame as a numpy array, or None."""
    if np is None:
        return None
    probe = run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                 "-show_entries", "stream=width,height", "-of", "json", mp4])
    if probe.returncode != 0:
        return None
    stream = json.loads(probe.stdout)["streams"][0]
    height = max(2, round(width * stream["height"] / stream["width"] / 2) * 2)
    cmd = ["ffmpeg", "-v", "error", "-i", mp4,
           "-vf", (f"select='eq(n\\,{frame})',scale={width}:{height},"
                   "format=gray"),
           "-frames:v", "1", "-f", "rawvideo", "-"]
    result = subprocess.run(cmd, capture_output=True)
    if result.returncode != 0 or len(result.stdout) < width * height:
        return None
    return np.frombuffer(result.stdout[:width * height],
                         dtype=np.uint8).reshape(height, width).astype(float)


def mean_diff(left, right):
    if left is None or right is None or left.shape != right.shape:
        return None
    return float(np.mean(np.abs(left - right)))


def classify(boundary, scene_boundaries, d_prev, d_seam, d_next,
             seam_mean, neighbour_mean):
    if boundary in scene_boundaries:
        return "PASS", "declared scene boundary (cut expected)"
    if seam_mean is not None and seam_mean < 2 and neighbour_mean > 10:
        return "FAIL", "unexpected black frame at seam"
    if d_seam is None:
        return "FAIL", "could not measure seam frames"
    neighbour = max(d_prev or 0, d_next or 0, 1.0)
    if d_seam > 18 and d_seam > 4 * neighbour and d_seam > neighbour + 12:
        return "FAIL", "egregious mid-scene jump at seam"
    if d_seam < 0.05 and min(d_prev or 0, d_next or 0) > 2:
        return "WARN", "seam frame duplicates previous while neighbours move"
    return "PASS", "continuous with neighbouring motion"


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--mp4", required=True)
    parser.add_argument("--cuts", default="",
                        help="Comma-separated first-frame index of each "
                             "slice after the first")
    parser.add_argument("--scene-boundaries", default="")
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--report", default="",
                        help="Markdown report to append seam results to")
    parser.add_argument("--json-report", default="")
    args = parser.parse_args(argv)

    cuts = [c for c in parse_frames(args.cuts) if c > 0]
    scene_boundaries = set(parse_frames(args.scene_boundaries))
    os.makedirs(args.out_dir, exist_ok=True)
    results = []
    failures = []

    for boundary in cuts:
        stills = {}
        for label, frame in (("minus1", boundary - 1),
                             ("seam", boundary),
                             ("plus1", boundary + 1)):
            path = os.path.join(
                args.out_dir, f"seam_{boundary:06d}_{label}.jpg")
            stills[label] = path if extract_still(args.mp4, frame, path) else None
        frames = {offset: frame_gray(args.mp4, boundary + offset)
                  for offset in (-2, -1, 0, 1)}
        d_prev = mean_diff(frames[-2], frames[-1])
        d_seam = mean_diff(frames[-1], frames[0])
        d_next = mean_diff(frames[0], frames[1])
        seam_mean = float(np.mean(frames[0])) if frames[0] is not None else None
        neighbour_values = [float(np.mean(frames[o])) for o in (-1, 1)
                            if frames[o] is not None]
        neighbour_mean = (sum(neighbour_values) / len(neighbour_values)
                          if neighbour_values else 0)
        status, reason = classify(boundary, scene_boundaries, d_prev,
                                  d_seam, d_next, seam_mean, neighbour_mean)
        if any(path is None for path in stills.values()):
            status, reason = "FAIL", "could not extract seam stills"
        if status == "FAIL":
            failures.append(boundary)
        results.append({
            "boundary_frame": boundary,
            "scene_boundary": boundary in scene_boundaries,
            "status": status,
            "reason": reason,
            "diff_prev": d_prev,
            "diff_seam": d_seam,
            "diff_next": d_next,
            "stills": stills,
        })
        print(f"seam {boundary}: {status} — {reason} "
              f"(diff prev={d_prev}, seam={d_seam}, next={d_next})")

    summary = {
        "mp4": args.mp4,
        "cuts": cuts,
        "failures": failures,
        "results": results,
    }
    if args.json_report:
        with open(args.json_report, "w") as handle:
            json.dump(summary, handle, indent=2)
            handle.write("\n")
    if args.report:
        lines = ["", "## Slice seam check", ""]
        if not results:
            lines.append("- No slice boundaries (single-slice render).")
        for item in results:
            lines.append(
                f"- Frame {item['boundary_frame']}: **{item['status']}** — "
                f"{item['reason']}; diffs prev/seam/next = "
                f"{item['diff_prev']}, {item['diff_seam']}, {item['diff_next']}; "
                f"stills in seams/")
        lines.append("")
        lines.append(f"Seam result: {'FAIL ' + str(failures) if failures else 'PASS'}")
        with open(args.report, "a") as handle:
            handle.write("\n".join(lines) + "\n")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
