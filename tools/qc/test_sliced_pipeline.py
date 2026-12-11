#!/usr/bin/env python3
"""Local validation for sliced rendering. Synthetic media only.

Covers slice-plan coverage (no gaps/overlaps), scene-boundary cut choice,
concat stream-copy/re-encode validation, rerun-attempt artifact dedupe, and
seam-check behaviour on continuous, scene-cut and broken-jump synthetic
videos.  No delivered video is rendered or read.
"""
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import slice_plan  # noqa: E402


def check_plan(total, count, boundaries=()):
    plan = slice_plan.plan_slices(total, count, boundaries)
    assert plan["slice_count"] == min(count, total), plan
    covered = []
    for item in plan["slices"]:
        covered.extend(range(item["start"], item["end"] + 1))
    assert covered == list(range(total)), (total, count, boundaries, plan)
    return plan


# Equal splits, awkward totals, single slice, more slices than frames.
for total, count in [(24517, 4), (22571, 6), (100, 3), (10, 1), (5, 32),
                     (36000, 32), (61, 7)]:
    check_plan(total, count)

# Scene boundaries: cuts land on boundaries nearest equal length.
plan = check_plan(1000, 4, [0, 240, 520, 760, 1000])
assert plan["cuts"] == [240, 520, 760], plan
plan = check_plan(24517, 4, [0, 1740, 5160, 8460, 12000, 15500, 19000, 22000])
assert all(cut in plan["scene_boundaries"] for cut in plan["cuts"]), plan
lengths = [s["frames"] for s in plan["slices"]]
assert max(lengths) - min(lengths) < 4000, lengths

# Fewer boundaries than cuts: boundaries kept, largest segments subdivided.
plan = check_plan(1000, 4, [500])
assert 500 in plan["cuts"] and len(plan["cuts"]) == 3, plan

# Auto sizing: ~1 slice per 2 minutes, min 4, max 12 (60 fps examples).
assert slice_plan.auto_slice_count(7 * 60 * 60, 60) == 4
assert slice_plan.auto_slice_count(15 * 60 * 60, 60) == 8
assert slice_plan.auto_slice_count(2 * 60 * 60, 60) == 4
assert slice_plan.auto_slice_count(60 * 60 * 60, 60) == 12
assert slice_plan.plan_slices(24517, 0, fps=60)["slice_count"] == 4
assert slice_plan.plan_slices(54000, 0, fps=60)["slice_count"] == 8
check_plan(24517, 4)

# Parsing + invalid input.
assert slice_plan.parse_boundaries("0, 240,520") == [0, 240, 520]
assert slice_plan.parse_boundaries("[0,240]") == [0, 240]
for bad in [(0, 4), (100, -1), (100, 33)]:
    try:
        slice_plan.plan_slices(*bad)
    except ValueError:
        pass
    else:
        raise AssertionError(f"expected ValueError for {bad}")
try:
    slice_plan.parse_boundaries("10.5")
except ValueError:
    pass
else:
    raise AssertionError("float boundary must be rejected")

print("slice-plan tests PASS")


def run(cmd):
    result = subprocess.run(cmd, capture_output=True, text=True)
    assert result.returncode == 0, (cmd, result.stdout, result.stderr)
    return result


def make_slice(path, frames, colour="red", fps=10):
    run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi",
         "-i", f"color=c={colour}:s=160x90:r={fps}",
         "-frames:v", str(frames), "-c:v", "libx264", "-crf", "16",
         "-pix_fmt", "yuv420p", path])


with tempfile.TemporaryDirectory(prefix="sliced-test-") as tmp:
    # Concat: three synthetic slices, exact frame total, stream copy.
    slices = []
    for index, frames in enumerate([30, 25, 35]):
        directory = os.path.join(
            tmp, f"slice-{index:02d}-frames-x-attempt-1")
        os.makedirs(directory)
        path = os.path.join(directory, "slice.mp4")
        make_slice(path, frames, colour=["red", "green", "yellow"][index])
        json.dump({"index": index, "frames": frames, "render_seconds": 1},
                  open(os.path.join(directory, "timing.json"), "w"))
        slices.append(path)
    # Stale attempt-1 copy of slice 1 beside a newer attempt-2 artifact:
    # dedupe must keep attempt 2 (same frames here, different colour).
    stale_dir = os.path.join(tmp, "slice-01-frames-x-attempt-2")
    os.makedirs(stale_dir)
    make_slice(os.path.join(stale_dir, "slice.mp4"), 25, colour="yellow")
    json.dump({"index": 1, "frames": 25, "render_seconds": 2},
              open(os.path.join(stale_dir, "timing.json"), "w"))

    out = os.path.join(tmp, "silent.mp4")
    report = os.path.join(tmp, "concat.json")
    run([sys.executable, os.path.join(HERE, "concat_slices.py"),
         "--input-glob", os.path.join(tmp, "slice-*", "slice.mp4"),
         "--expected-frames", "90", "--crf", "16",
         "--out", out, "--report", report])
    data = json.load(open(report))
    assert data["output_frames"] == 90, data
    assert len(data["slices"]) == 3, data
    assert data["slices"][1]["timing"]["render_seconds"] == 2, data
    print(f"concat tests PASS (method={data['method']})")

    # Seam check: cuts at 30 (scene boundary, colour change expected) and
    # 55 (mid-scene in the yellow segment, continuous) must pass.
    seam_dir = os.path.join(tmp, "seams")
    qc_report = os.path.join(tmp, "QC_REPORT.md")
    open(qc_report, "w").write("# QC\n")
    run([sys.executable, os.path.join(HERE, "seam_check.py"),
         "--mp4", out, "--cuts", "30,55", "--scene-boundaries", "30",
         "--out-dir", seam_dir, "--report", qc_report,
         "--json-report", os.path.join(tmp, "seam.json")])
    stills = sorted(os.listdir(seam_dir))
    assert len(stills) == 6, stills
    assert "Seam result: PASS" in open(qc_report).read()
    print("seam continuous/scene-cut tests PASS")

    # Broken seam: same video, but claim the colour-change cut at 30 is
    # mid-scene (no scene boundary declared) -> must FAIL.
    result = subprocess.run(
        [sys.executable, os.path.join(HERE, "seam_check.py"),
         "--mp4", out, "--cuts", "30", "--scene-boundaries", "",
         "--out-dir", os.path.join(tmp, "seams-bad")],
        capture_output=True, text=True)
    assert result.returncode == 1, (result.stdout, result.stderr)
    assert "FAIL" in result.stdout, result.stdout
    print("seam broken-jump test PASS")

print("ALL SLICED PIPELINE TESTS PASS")
