"""Package final acceptance evidence from executed tests and the verified deployment."""
import argparse
import csv
import io
import json
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parents[2]
EVIDENCE = ROOT / "qa/evidence/v280-independent-remediation"


def update_tracker(data, statuses, key):
    rows = csv.DictReader(io.StringIO(data.decode("utf-8-sig")))
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=[*rows.fieldnames, "Final closure evidence"])
    writer.writeheader()
    for row in rows:
        row["Final closure evidence"] = statuses.get(row[key], "Original scenario pending direct replay")
        writer.writerow(row)
    return output.getvalue().encode("utf-8-sig")


def update_matrix(data, statuses):
    rows = csv.DictReader(io.StringIO(data.decode("utf-8-sig")))
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=[*rows.fieldnames, "Final closure evidence"])
    writer.writeheader()
    for row in rows:
        related = re.findall(r"BUG-\d{3}", row.get("Related Bug ID", ""))
        evidence = [f"{bug}: {statuses[bug]}" for bug in related if bug in statuses]
        row["Final closure evidence"] = " | ".join(evidence) or "Direct replay of this matrix row has not been recorded in the closure run."
        writer.writerow(row)
    return output.getvalue().encode("utf-8-sig")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--handoff", type=Path, required=True)
    parser.add_argument("--previous", type=Path, required=True)
    parser.add_argument("--tap", type=Path, required=True)
    parser.add_argument("--classification", type=Path, required=True)
    parser.add_argument("--deployment", required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    manifest = json.loads((args.handoff / "source-manifest.json").read_text(encoding="utf-8"))
    summary = dict(re.findall(r"(?m)^# (tests|pass|fail|cancelled|skipped) (\d+)", args.tap.read_text(encoding="utf-8-sig")))
    closure_file = EVIDENCE / "closure-complete-cases.json"
    closure_results = json.loads(closure_file.read_text(encoding="utf-8-sig"))
    statuses = {}
    for bug in range(1, 23):
        key = f"BUG-{bug:03d}"
        matches = [row for row in closure_results if key in row["name"]]
        if matches:
            passed = sum(row["status"] == "PASS" for row in matches)
            statuses[key] = f"{passed}/{len(matches)} browser checks PASS using controlled data. See closure-complete-cases.json."
    ux = {
        "UX-01": "PASS in Chromium and WebKit for restoring 17 custom months. Automatic passage through bottlenecks still requires design approval.",
        "UX-04": "DEFERRED pending Product Owner approval.",
        "UX-12": "Mobile inventory touch targets and filter overflow verified. Original Đạo Nghiệp scroll scenario requires direct replay.",
    }
    report = f"""# Thâm Uyên V2.8.0 Final Staging Acceptance

- Staging build: `{manifest['commit']}`, deployment `{args.deployment}`.
- Compare the deployed identity at https://tu-tien-ky-omega.vercel.app/remediation-build.json.
- Complete Node TAP results: {json.dumps(summary)}. The historical runner reported 309 entries because one browser file failed before registering four tests. A successful discovery run counts 312 cases.
- **Independent release decision pending.** The original matrix preserves all 103 scenarios. Controlled checks do not close full manual scenarios. No physical phones or screen readers were tested.
- UX-04 remains deferred. UX-01 restores valid custom duration. Gameplay-sensitive shortcut changes remain pending.

See the regression classification CSV, bug and UX trackers, browser evidence, exact payload manifest and the prior independent matrix. The retained earlier evidence is labeled as such.
"""
    prompt = """# Claude independent retest

Confirm the commit in DEPLOYMENT.json on the Staging identity endpoint before testing. Open the matrix and both trackers. Re-run the original scenarios that still lack direct evidence, including the previously passing scenarios in both supported browsers. Prioritize a natural progression run, failed and successful endgame attempts, tab handoff and storage edge cases, every Đan Kiếp choice and artifact lifecycle, and both themes across phones, tablet and desktop. Verify BUG-021 while breakthrough is ready and while paused. Verify all inventory categories are visible without sideways scrolling and that changing filters preserves modal height. Treat synthetic and accelerated records as separate evidence and report the environment and limits. Keep UX-04 pending Product Owner approval.
"""
    with zipfile.ZipFile(args.previous) as previous, zipfile.ZipFile(args.out, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as out:
        out.writestr("original-independent-QC.zip", previous.read("original-independent-QC.zip"))
        out.writestr("UPDATED-COVERAGE-MATRIX.csv", update_matrix(previous.read("UPDATED-COVERAGE-MATRIX.csv"), statuses))
        out.writestr("BUG-TRACKER.csv", update_tracker(previous.read("BUG-TRACKER.csv"), statuses, "Bug ID"))
        out.writestr("UX-TRACKER.csv", update_tracker(previous.read("UX-TRACKER.csv"), ux, "UX ID"))
        for name in ("source-manifest.json", "payload-manifest.json", "staging-byte-verification.json"):
            out.write(args.handoff / name, name)
        for asset in (args.handoff / "payload").rglob("*"):
            if asset.is_file() and ".vercel" not in asset.relative_to(args.handoff / "payload").parts:
                out.write(asset, "candidate-source/" + asset.relative_to(args.handoff / "payload").as_posix())
        for asset in EVIDENCE.iterdir():
            if asset.is_file() and (asset.name.startswith("closure-") or asset.suffix == ".png"):
                out.write(asset, "evidence/" + asset.name)
        out.write(args.tap, "evidence/full-regression.tap")
        out.write(args.classification, "REGRESSION-CLASSIFICATION.csv")
        out.writestr("README.md", report)
        out.writestr("CLAUDE-RETEST.md", prompt)
        out.writestr("DEPLOYMENT.json", json.dumps({"commit":manifest["commit"],"deployment":args.deployment,
                     "staging":"https://tu-tien-ky-omega.vercel.app/","acceptance":"INDEPENDENT REVIEW PENDING"}, indent=2))
    with zipfile.ZipFile(args.out) as archive:
        if archive.testzip() is not None:
            raise RuntimeError("Acceptance archive failed its integrity check")
    print(args.out)


if __name__ == "__main__":
    main()
