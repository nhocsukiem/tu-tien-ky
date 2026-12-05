"""Rebuild the V2.4.1 rights inventory from the historical asset register.

This script records claims and file integrity only; it never grants rights.
"""

import csv
import hashlib
import subprocess
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs/art/GAME_ASSET_REGISTER.csv"
TARGET = ROOT / "docs/art/ASSET_RIGHTS_REGISTER.csv"

FIELDS = [
    "path", "role", "legacy_gate_97", "source_category", "recorded_origin",
    "ultimate_source", "creation_tool_recorded", "license_evidence",
    "historical_rights_label", "public_redistribution", "verification_status",
    "owner_origin_confirmation", "dependent_on", "evidence_reference",
    "owner_rights_attestation", "input_rights", "terms_reference",
    "git_added_commit", "git_added_date", "width", "height", "registered_bytes",
    "current_bytes", "byte_delta", "sha256",
]

ATTESTATION = "Owner confirmation in current Codex chat, 2026-12-05"
TERMS = ("OpenAI Services Agreement effective 2026-01-01, section 4.1-4.3; "
         "Service Terms updated 2026-11-13, section 4")
IMAGEGEN_DOCS = {
    **{f"img/linh-duoc/{name}.webp": "docs/art/GAME_ASSET_AUDIT.md"
       for name in ("bang-tam", "hoa-linh-chi", "huyen-tam", "kim-quang", "ngoc-sam",
                    "thanh-nguyen", "thien-huong", "tu-linh", "garden")},
    **{f"img/{name}.webp": "dev/P3-UI-REDESIGN.md"
       for name in ("mountain-retreat", "cultivator-portrait", "spirit-gourd",
                    "cultivator-portrait-female", "retreat-cave", "alchemy-embers", "hidden-relic")},
    **{f"img/{name}.webp": "dev/PHASE3-REPORT-VI.md"
       for name in ("spirit-stone", "spirit-herb", "qi-pill", "healing-pill")},
}


def added_commits():
    log = subprocess.check_output(
        ["rtk", "proxy", "git", "log", "HEAD", "--diff-filter=A", "--name-only",
         "--format=COMMIT|%h|%cs", "--", "img"], cwd=ROOT, text=True,
        encoding="utf-8", errors="replace")
    current = None
    added = {}
    for line in log.splitlines():
        if line.startswith("COMMIT|"):
            _, commit, date = line.split("|", 2)
            current = (commit, date)
        elif line.startswith("img/"):
            added[line] = current
    return added


def describe(row):
    source = row["Nguồn"]
    rights = row["Quyền sử dụng"]
    path = row["Tệp"]
    gate = "chưa xác minh" in rights.lower()
    result = {
        "legacy_gate_97": "yes" if gate else "no",
        "recorded_origin": source,
        "ultimate_source": "ChatGPT or Codex output per owner confirmation; exact tool not mapped",
        "creation_tool_recorded": "ChatGPT or Codex; exact tool not mapped per file",
        "license_evidence": "OpenAI Business/Enterprise output terms and owner attestation; no CC0/MIT claim",
        "historical_rights_label": rights,
        "public_redistribution": "owner-authorized public and commercial use; rights gate GO",
        "verification_status": "owner-attested source and rights; exact generation session not linked",
        "owner_origin_confirmation": ATTESTATION,
        "dependent_on": "",
        "evidence_reference": "docs/art/GAME_ASSET_REGISTER.csv; docs/art/ASSET_RIGHTS_REPORT.md",
        "owner_rights_attestation": ATTESTATION,
        "input_rights": "Owner confirms rights to all prompts/inputs and no third-party images",
        "terms_reference": TERMS,
    }
    if source == "Có sẵn trong repository; chưa ghi nguồn gốc":
        result["source_category"] = "owner-attested OpenAI output; exact tool not mapped"
        if path in IMAGEGEN_DOCS:
            result.update(source_category="ChatGPT ImageGen documented in project record",
                          ultimate_source="ChatGPT ImageGen output per owner and project record",
                          creation_tool_recorded="ChatGPT ImageGen; Codex-assisted processing where documented",
                          verification_status="owner-attested rights; ImageGen source documented; session ID not retained")
            result["evidence_reference"] += "; " + IMAGEGEN_DOCS[path]
    elif source.startswith("Crop từ img/"):
        parent = source.removeprefix("Crop từ ")
        result.update(source_category="crop from owner-attested OpenAI output",
                      ultimate_source="owner-attested ChatGPT/Codex parent: " + parent,
                      dependent_on=parent, creation_tool_recorded="crop/export tool not recorded",
                      verification_status="parent linkage documented; owner confirms derivative rights")
    elif source.startswith("Crop từ ảnh người dùng cung cấp: "):
        parent = source.removeprefix("Crop từ ảnh người dùng cung cấp: ")
        result.update(source_category="crop from owner-attested OpenAI PNG",
                      ultimate_source="owner-attested ChatGPT/Codex PNG: " + parent,
                      dependent_on=parent,
                      creation_tool_recorded="crop/export tool not recorded",
                      verification_status="parent PNG linkage documented; owner confirms derivative rights",
                      evidence_reference=result["evidence_reference"] + "; docs/art/GAME_ASSET_AUDIT.md")
    elif source.startswith("Hoạt ảnh từ "):
        parent = source.removeprefix("Hoạt ảnh từ ")
        result.update(source_category="animation from owner-attested OpenAI PNG",
                      ultimate_source="owner-attested ChatGPT/Codex PNG: " + parent,
                      dependent_on=parent,
                      creation_tool_recorded="animation/export process recorded; exact editor not preserved",
                      verification_status="parent PNG linkage documented; owner confirms derivative rights",
                      evidence_reference=result["evidence_reference"] + "; docs/art/GAME_ASSET_AUDIT.md")
    elif source.startswith("GIF do người dùng cung cấp: "):
        parent = source.removeprefix("GIF do người dùng cung cấp: ")
        result.update(source_category="owner-attested OpenAI GIF",
                      ultimate_source="owner-attested ChatGPT/Codex GIF: " + parent,
                      creation_tool_recorded="ChatGPT or Codex; exact GIF generation tool not mapped",
                      verification_status="owner-attested source and rights; Downloads GIF SHA-256 matches",
                      evidence_reference=result["evidence_reference"] + "; matching Downloads GIF SHA-256")
    elif source.startswith("Khung đầu của GIF "):
        parent = "img/cinema/jade-cauldron-awakening.gif"
        result.update(source_category="poster from owner-attested OpenAI GIF",
                      ultimate_source="owner-attested ChatGPT/Codex GIF: Enchanted Jade Alchemy Cauldron Awakens.gif",
                      dependent_on=parent,
                      creation_tool_recorded="Chromium Canvas/WebP export recorded",
                      verification_status="parent GIF linkage documented; owner confirms derivative rights",
                      evidence_reference=result["evidence_reference"] + "; docs/art/GAME_ASSET_AUDIT.md")
    elif "imagegen" in source.lower():
        result.update(source_category="ChatGPT ImageGen documented in project record",
                      ultimate_source="ChatGPT ImageGen output per owner and project record",
                      creation_tool_recorded="integrated ChatGPT ImageGen; Codex-assisted export where documented",
                      verification_status="owner-attested rights; ImageGen source documented; session ID not retained")
        result["evidence_reference"] = (
            result["evidence_reference"] + "; docs/art/GAME_ASSET_AUDIT.md"
            if path.endswith("seedling.webp") else
            result["evidence_reference"] + "; docs/art/GAME_ART_DIRECTION.md"
        )
    else:
        raise ValueError(f"Unclassified source claim: {path}: {source}")
    return result


def main():
    with SOURCE.open(encoding="utf-8-sig", newline="") as stream:
        source_rows = list(csv.DictReader(stream))
    paths = [row["Tệp"] for row in source_rows]
    if len(paths) != 108 or len(set(paths)) != 108:
        raise ValueError(f"Historical register must contain 108 unique paths, got {len(paths)}")
    actual = {p.relative_to(ROOT).as_posix() for p in (ROOT / "img").rglob("*") if p.is_file()}
    if actual != set(paths):
        raise ValueError(f"Inventory mismatch: missing={sorted(set(paths)-actual)}, extra={sorted(actual-set(paths))}")
    commits = added_commits()
    if set(commits) != set(paths):
        raise ValueError(f"Git introduction map mismatch: {sorted(set(paths)-set(commits))}")
    out = []
    size_deltas = []
    for row in source_rows:
        path = row["Tệp"]
        asset = ROOT / path
        data = asset.read_bytes()
        delta = len(data) - int(row["Byte"])
        if delta:
            size_deltas.append((path, delta))
        out.append({"path": path, "role": row["Vai trò"], **describe(row),
                    "git_added_commit": commits[path][0], "git_added_date": commits[path][1],
                    "width": row["Rộng"], "height": row["Cao"],
                    "registered_bytes": row["Byte"], "current_bytes": len(data),
                    "byte_delta": delta, "sha256": hashlib.sha256(data).hexdigest()})
    categories = Counter(row["source_category"] for row in out)
    if sum(row["legacy_gate_97"] == "yes" for row in out) != 97:
        raise ValueError("Legacy 97-asset gate changed")
    if categories != {
        "owner-attested OpenAI output; exact tool not mapped": 64,
        "ChatGPT ImageGen documented in project record": 24,
        "crop from owner-attested OpenAI output": 4,
        "crop from owner-attested OpenAI PNG": 9,
        "animation from owner-attested OpenAI PNG": 4,
        "owner-attested OpenAI GIF": 2,
        "poster from owner-attested OpenAI GIF": 1,
    }:
        raise ValueError(f"Unexpected source categories: {categories}")
    if len(size_deltas) != 13 or any(not path.startswith("img/icons/journal/") or
                                      not path.endswith(".svg") or delta != 1
                                      for path, delta in size_deltas):
        raise ValueError(f"Unexpected byte differences: {size_deltas}")
    with TARGET.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(out)
    print(f"PASS {len(out)} paths, 97 legacy gate entries, 108 Git introductions, 13 SVG checkout-byte deltas, categories={dict(categories)}")


if __name__ == "__main__":
    main()
