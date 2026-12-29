"""Compare the V2.8 regression TAP logs by test name and retain failure evidence."""
import argparse
import csv
from pathlib import Path
import re


def read_tap(path):
    results = {}
    for block in re.split(r"(?m)^# Subtest: ", path.read_text(encoding="utf-8-sig")):
        result = re.search(r"(?m)^(ok|not ok) \d+ - (.+)$", block)
        if result:
            name = result[2]
            if re.search(r"\.test\.(js|cjs)$", name):
                name = re.split(r"[/\\]+", name)[-1]
            evidence = re.search(r"(?ms)^  error: (.*?)(?=^  (?:code|name|stack|\.\.\.):|\Z)", block)
            results[name] = (result[1], evidence[1].strip() if evidence else "")
    return results


def classify(name, detail):
    if "DaoNghiep is not defined" in detail:
        return "Test infrastructure failure", "Fixture omitted game scripts. Shared save harness and selector script list repaired."
    if "element is inert" in detail or "'changelogDialog'" in detail:
        return "Test infrastructure failure", "Gameplay fixture now starts after the approved onboarding notices. Onboarding coverage is separate."
    if "release labels identify" in name or "future schemas" in name or "independent QA import fixtures" in name:
        return "Obsolete test expectation", "V2.8.0 uses schema 2. Schema 3 is the future-schema rejection input."
    if "mỗi mẻ trong lô" in name:
        return "Obsolete test expectation", "Dismiss each single-craft result card before starting the next craft. Cost and outcome assertions are unchanged."
    if "v271-browser-acceptance.test.cjs" == name:
        return "Test infrastructure failure", "Historical suite imported Playwright without the repository runtime resolver."
    if "beast failure journals actual cultivation loss" in name:
        return "New regression", "The prior follow-up restored the loss receipt for non-seclusion encounters."
    if "legacy saves receive a bounded seclusion state" in name or "empty quality history adds no gap" in name:
        return "Obsolete test expectation", "Updated previously to account for the additive duration field or failure warning."
    return "Unclassified", "Requires investigation using the original TAP evidence."


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("retest", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    baseline, retest = read_tap(args.baseline), read_tap(args.retest)
    written = 0
    with args.output.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["Test", "Classification", "Reason", "Previous failure evidence", "Retest", "Retest evidence"])
        for name in dict.fromkeys([*baseline, *retest]):
            original, previous_evidence = baseline.get(name, ("absent", ""))
            latest, latest_evidence = retest.get(name, ("absent", ""))
            if original != "not ok" and latest != "not ok":
                continue
            category, reason = classify(name, previous_evidence)
            if latest == "not ok":
                category, reason = "Unclassified", "Retest still failed. See the current assertion or error."
            replacement_name = {"release labels identify V2.7.2": "release labels identify V2.8.0"}.get(name)
            if latest == "absent" and replacement_name:
                latest, latest_evidence = retest.get(replacement_name, ("absent", ""))
            if name == "v271-browser-acceptance.test.cjs" and latest == "absent":
                children = [value for title, value in retest.items() if title.startswith("V2.7.1 ")]
                if len(children) == 4 and all(state == "ok" for state, _ in children):
                    latest = "ok"
                    latest_evidence = "All four tests in the previously unloadable file registered and passed."
            writer.writerow([name, category, reason, previous_evidence,
                             {"ok": "PASS", "not ok": "FAIL", "absent": "NOT RUN"}[latest], latest_evidence])
            written += 1
    print(f"Wrote {written} rows to {args.output}")


if __name__ == "__main__":
    main()
