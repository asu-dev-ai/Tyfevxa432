#!/usr/bin/env python3
"""Plan exact frame slices for the GitHub sliced-render workflow.

Frames are zero-based and ranges are inclusive, matching Remotion's
``--frames=start-end``.  When scene boundaries are supplied, cuts are chosen
at those boundaries nearest to equal-length slices.  If there are fewer
usable boundaries than requested cuts, the largest remaining segments are
subdivided at equal frame positions so the requested slice count is met.
"""
import argparse
import json
import sys


MAX_SLICES = 32
AUTO_MIN_SLICES = 4
AUTO_MAX_SLICES = 12


def parse_boundaries(raw):
    """Parse comma/space separated integers or a JSON list."""
    if raw is None or str(raw).strip() == "":
        return []
    text = str(raw).strip()
    if text.startswith("["):
        values = json.loads(text)
        if not isinstance(values, list):
            raise ValueError("scene boundaries JSON must be a list")
    else:
        values = [part for part in text.replace(",", " ").split() if part]
    boundaries = []
    for value in values:
        if isinstance(value, bool):
            raise ValueError(f"invalid scene boundary: {value!r}")
        try:
            number = int(value)
        except (TypeError, ValueError) as exc:
            raise ValueError(f"invalid scene boundary: {value!r}") from exc
        if str(value).strip() not in (str(number), f"+{number}"):
            # Reject floats such as 10.5 rather than silently truncating.
            raise ValueError(f"scene boundary must be an integer: {value!r}")
        boundaries.append(number)
    return sorted(set(boundaries))


def _choose_scene_cuts(total_frames, slice_count, boundaries):
    """Choose up to slice_count-1 boundaries minimizing squared slice lengths.

    Dynamic programming over candidate cut positions.  The objective is the
    sum of squared segment lengths, which strongly penalizes one very long
    slice (the slice that determines wall-clock render time).
    """
    wanted = min(slice_count - 1, len(boundaries))
    if wanted <= 0:
        return []
    points = [0] + boundaries + [total_frames]
    # dp[k][i] = (cost, previous_index) for k segments ending at points[i].
    infinity = float("inf")
    dp = [[(infinity, None)] * len(points) for _ in range(wanted + 2)]
    dp[0][0] = (0, None)
    for segments in range(1, wanted + 2):
        for i in range(1, len(points)):
            best = (infinity, None)
            for j in range(segments - 1, i):
                prev_cost = dp[segments - 1][j][0]
                if prev_cost == infinity:
                    continue
                length = points[i] - points[j]
                if length <= 0:
                    continue
                cost = prev_cost + length * length
                if cost < best[0]:
                    best = (cost, j)
            dp[segments][i] = best
    if dp[wanted + 1][-1][0] == infinity:
        return boundaries[:wanted]
    cuts = []
    i = len(points) - 1
    for segments in range(wanted + 1, 1, -1):
        j = dp[segments][i][1]
        if j is None:
            break
        cuts.append(points[j])
        i = j
    return sorted(cuts)


def _subdivide_largest(cuts, total_frames, slice_count):
    """Add equal-position cuts inside largest segments until count is met."""
    cuts = sorted(set(cuts))
    while len(cuts) < slice_count - 1:
        points = [0] + cuts + [total_frames]
        segments = [(points[i + 1] - points[i], points[i], points[i + 1])
                    for i in range(len(points) - 1)]
        length, start, end = max(segments)
        if length < 2:
            break
        # Midpoint of the largest segment; if that collides (it cannot for
        # length >= 2 except at an endpoint), nudge inward.
        cut = start + length // 2
        if cut <= start:
            cut = start + 1
        if cut >= end:
            cut = end - 1
        if cut in cuts:
            break
        cuts.append(cut)
        cuts.sort()
    return cuts


def auto_slice_count(total_frames, fps=60):
    """Default sizing: roughly one slice per 2 minutes, clamped 4..12.

    Examples at any fps: a 7-minute long gets 4 slices, a 15-minute long
    gets 8.  GitHub Free allows 20 concurrent jobs (matrix cap 256), so 12
    slices stay comfortably inside the account limit while each runner
    still gets a meaningful chunk of frames.
    """
    fps = float(fps)
    if fps <= 0:
        raise ValueError("fps must be positive")
    minutes = total_frames / (fps * 60)
    return max(AUTO_MIN_SLICES, min(AUTO_MAX_SLICES, round(minutes / 2)))


def plan_slices(total_frames, slice_count, scene_boundaries=(), fps=60):
    total_frames = int(total_frames)
    slice_count = int(slice_count)
    if total_frames <= 0:
        raise ValueError("total_frames must be positive")
    if slice_count < 0:
        raise ValueError("slice_count must be >= 0 (0 = auto)")
    if slice_count == 0:
        slice_count = auto_slice_count(total_frames, fps)
    if slice_count > MAX_SLICES:
        raise ValueError(f"slice_count must be <= {MAX_SLICES}")
    slice_count = min(slice_count, total_frames)

    boundaries = sorted({int(b) for b in scene_boundaries
                         if 0 < int(b) < total_frames})
    if slice_count == 1:
        cuts = []
    elif boundaries:
        cuts = _choose_scene_cuts(total_frames, slice_count, boundaries)
        cuts = _subdivide_largest(cuts, total_frames, slice_count)
    else:
        cuts = [round(i * total_frames / slice_count)
                for i in range(1, slice_count)]
        cuts = sorted({c for c in cuts if 0 < c < total_frames})
        cuts = _subdivide_largest(cuts, total_frames, slice_count)

    points = [0] + cuts + [total_frames]
    slices = []
    for index in range(len(points) - 1):
        start = points[index]
        end = points[index + 1] - 1
        slices.append({
            "index": index,
            "label": f"{index:02d}",
            "start": start,
            "end": end,
            "frames": end - start + 1,
            "range": f"{start}-{end}",
            "scene_boundary_start": start in boundaries,
        })
    validate_plan(total_frames, slices)
    return {
        "total_frames": total_frames,
        "slice_count": len(slices),
        "requested_slice_count": slice_count,
        "fps": fps,
        "scene_boundaries": boundaries,
        "cuts": cuts,
        "slices": slices,
    }


def validate_plan(total_frames, slices):
    if not slices:
        raise ValueError("slice plan is empty")
    expected_start = 0
    total = 0
    for item in slices:
        if item["start"] != expected_start:
            raise ValueError(
                f"slice gap/overlap: expected start {expected_start}, "
                f"got {item['start']}")
        if item["end"] < item["start"]:
            raise ValueError(f"empty slice: {item}")
        if item["frames"] != item["end"] - item["start"] + 1:
            raise ValueError(f"bad frame count: {item}")
        total += item["frames"]
        expected_start = item["end"] + 1
    if expected_start != total_frames or total != total_frames:
        raise ValueError(
            f"slice plan covers {total} frames, expected {total_frames}")
    return True


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--total-frames", required=True, type=int)
    parser.add_argument("--slice-count", required=True, type=int,
                        help="Slice count, or 0 for auto (~1 per 2 min, 4..12)")
    parser.add_argument("--fps", type=float, default=60,
                        help="Composition fps, used only for auto sizing")
    parser.add_argument("--scene-boundaries", default="")
    parser.add_argument("--github-output", default="",
                        help="Append matrix/boundaries outputs to this file")
    parser.add_argument("--out", default="",
                        help="Also write the full plan JSON to this path")
    args = parser.parse_args(argv)
    try:
        boundaries = parse_boundaries(args.scene_boundaries)
        plan = plan_slices(args.total_frames, args.slice_count, boundaries,
                           fps=args.fps)
    except (ValueError, json.JSONDecodeError) as exc:
        print(f"slice plan error: {exc}", file=sys.stderr)
        return 2

    print(json.dumps(plan, indent=2))
    if args.out:
        with open(args.out, "w") as handle:
            json.dump(plan, handle, indent=2)
            handle.write("\n")
    if args.github_output:
        matrix = {"include": plan["slices"]}
        with open(args.github_output, "a") as handle:
            handle.write(f"matrix={json.dumps(matrix, separators=(',', ':'))}\n")
            handle.write(
                "cuts=" + ",".join(str(c) for c in plan["cuts"]) + "\n")
            handle.write(
                "scene_boundaries=" +
                ",".join(str(b) for b in plan["scene_boundaries"]) + "\n")
            handle.write(f"slice_count={plan['slice_count']}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
