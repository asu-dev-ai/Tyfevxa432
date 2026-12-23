#!/usr/bin/env python3
"""Concatenate silent Remotion slice MP4s and validate the result.

Stream copy is tried first.  The copied file is accepted only if ffprobe
counts exactly the expected frames; otherwise the slices are re-encoded at
the requested CRF and validated again.  A JSON report records codec
parameters, per-slice frame counts, the method used, and timings supplied by
the workflow in each slice's timing file when present.
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys
import tempfile
import time


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path, count_frames=False):
    entries = ("stream=codec_name,width,height,pix_fmt,avg_frame_rate,"
               "r_frame_rate,time_base,nb_frames,duration")
    cmd = ["ffprobe", "-v", "error", "-select_streams", "v:0",
           "-show_entries", entries, "-show_entries", "format=duration",
           "-of", "json"]
    if count_frames:
        cmd.insert(3, "-count_frames")
    cmd.append(path)
    result = run(cmd)
    if result.returncode != 0:
        raise RuntimeError(f"ffprobe failed for {path}: {result.stderr[-500:]}")
    data = json.loads(result.stdout)
    if not data.get("streams"):
        raise RuntimeError(f"no video stream in {path}")
    stream = data["streams"][0]
    frames = stream.get("nb_read_frames") or stream.get("nb_frames")
    return {
        "path": path,
        "codec": stream.get("codec_name"),
        "width": stream.get("width"),
        "height": stream.get("height"),
        "pix_fmt": stream.get("pix_fmt"),
        "avg_frame_rate": stream.get("avg_frame_rate"),
        "r_frame_rate": stream.get("r_frame_rate"),
        "time_base": stream.get("time_base"),
        "frames": int(frames) if frames not in (None, "N/A") else None,
        "duration": float(data.get("format", {}).get("duration") or 0),
    }


def frame_count(path):
    info = probe(path, count_frames=True)
    if info["frames"] is None:
        raise RuntimeError(f"could not count frames in {path}")
    return info["frames"]


def concat_list_file(paths, directory):
    list_path = os.path.join(directory, "concat.txt")
    with open(list_path, "w") as handle:
        for path in paths:
            escaped = os.path.abspath(path).replace("'", "'\\''")
            handle.write(f"file '{escaped}'\n")
    return list_path


def try_concat(paths, out_path, crf, reencode):
    with tempfile.TemporaryDirectory(prefix="concat-slices-") as tmp:
        list_path = concat_list_file(paths, tmp)
        cmd = ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
               "-i", list_path, "-map", "0:v:0", "-an"]
        if reencode:
            cmd += ["-c:v", "libx264", "-crf", str(crf),
                    "-preset", "medium", "-pix_fmt", "yuv420p"]
        else:
            cmd += ["-c:v", "copy"]
        cmd += ["-movflags", "+faststart", out_path]
        return run(cmd)


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--inputs", nargs="*", default=[],
                        help="Ordered slice MP4 paths")
    parser.add_argument("--input-glob", default="",
                        help="Glob for slice MP4s, sorted by path")
    parser.add_argument("--expected-frames", required=True, type=int)
    parser.add_argument("--crf", default="16")
    parser.add_argument("--out", required=True)
    parser.add_argument("--report", default="")
    args = parser.parse_args(argv)

    paths = list(args.inputs)
    if args.input_glob:
        found = sorted(glob.glob(args.input_glob))
        # On a rerun-failed-jobs attempt, artifacts from earlier attempts may
        # still be present beside the new attempt's artifact (names carry
        # -attempt-N because upload-artifact v4 artifacts are immutable).
        # Keep only the highest attempt per slice label.
        best = {}
        plain = []
        for path in found:
            match = re.search(r"slice-(\d+)-.*-attempt-(\d+)", path)
            if match:
                label, attempt = int(match.group(1)), int(match.group(2))
                if label not in best or attempt > best[label][0]:
                    best[label] = (attempt, path)
            else:
                plain.append(path)
        if best:
            paths.extend(best[label][1] for label in sorted(best))
        else:
            paths.extend(plain)
    if not paths:
        print("concat error: no slice inputs", file=sys.stderr)
        return 2
    missing = [p for p in paths if not os.path.isfile(p)]
    if missing:
        print(f"concat error: missing slices {missing}", file=sys.stderr)
        return 2

    started = time.time()
    infos = []
    for path in paths:
        info = probe(path, count_frames=True)
        timing_path = os.path.join(os.path.dirname(path), "timing.json")
        if os.path.isfile(timing_path):
            try:
                info["timing"] = json.load(open(timing_path))
            except (OSError, json.JSONDecodeError):
                info["timing"] = {"error": "unreadable timing.json"}
        infos.append(info)

    problems = []
    reference = infos[0]
    for info in infos:
        for key in ("codec", "width", "height", "pix_fmt",
                    "avg_frame_rate", "r_frame_rate"):
            if info[key] != reference[key]:
                problems.append(
                    f"{info['path']} {key}={info[key]} != {reference[key]}")
    counted = sum(info["frames"] or 0 for info in infos)
    if counted != args.expected_frames:
        problems.append(
            f"slice frame total {counted} != expected {args.expected_frames}")
    if problems:
        print("concat validation failed:\n- " + "\n- ".join(problems),
              file=sys.stderr)
        return 1

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    method = "stream-copy"
    result = try_concat(paths, args.out, args.crf, reencode=False)
    copied_frames = None
    if result.returncode == 0 and os.path.isfile(args.out):
        try:
            copied_frames = frame_count(args.out)
        except RuntimeError:
            copied_frames = None
    if result.returncode != 0 or copied_frames != args.expected_frames:
        method = "re-encode"
        print("stream-copy concat did not validate "
              f"(exit={result.returncode}, frames={copied_frames}); "
              f"re-encoding at CRF {args.crf}", flush=True)
        result = try_concat(paths, args.out, args.crf, reencode=True)
        if result.returncode != 0:
            print(f"concat re-encode failed: {result.stderr[-1000:]}",
                  file=sys.stderr)
            return 1
        copied_frames = frame_count(args.out)
        if copied_frames != args.expected_frames:
            print(f"concat frame count {copied_frames} != "
                  f"expected {args.expected_frames}", file=sys.stderr)
            return 1

    report = {
        "method": method,
        "expected_frames": args.expected_frames,
        "output_frames": copied_frames,
        "output": args.out,
        "output_bytes": os.path.getsize(args.out),
        "concat_seconds": round(time.time() - started, 3),
        "slices": infos,
    }
    print(json.dumps(report, indent=2))
    if args.report:
        with open(args.report, "w") as handle:
            json.dump(report, handle, indent=2)
            handle.write("\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
