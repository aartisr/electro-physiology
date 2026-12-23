#!/usr/bin/env python3
"""Verify local PhysioNet releases against their bundled SHA256SUMS.txt files."""

from __future__ import annotations

import argparse
import hashlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path


def verify(entry: tuple[Path, str, str]) -> tuple[str, str | None]:
    path, expected, relative = entry
    if not path.is_file():
        return relative, "missing"
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return relative, None if digest.hexdigest() == expected else "checksum mismatch"


def verify_release(root: Path, workers: int) -> bool:
    manifest = root / "SHA256SUMS.txt"
    if not manifest.is_file():
        print(f"{root}: missing SHA256SUMS.txt")
        return False

    checked = 0
    errors: list[tuple[str, str]] = []
    with ThreadPoolExecutor(max_workers=workers) as pool, manifest.open(
        encoding="utf-8"
    ) as lines:
        batch: list[tuple[Path, str, str]] = []

        def check_batch() -> None:
            nonlocal checked
            for relative, error in pool.map(verify, batch):
                checked += 1
                if error:
                    errors.append((relative, error))
            batch.clear()

        for line in lines:
            fields = line.rstrip("\n").split(maxsplit=1)
            if len(fields) != 2 or len(fields[0]) != 64:
                raise ValueError(f"Invalid checksum line in {manifest}: {line[:100]}")
            digest, relative = fields
            relative = relative.removeprefix("*")
            relative_path = Path(relative)
            if relative_path.is_absolute() or ".." in relative_path.parts:
                raise ValueError(f"Unsafe path in {manifest}: {relative}")
            batch.append((root / relative_path, digest, relative))
            if len(batch) == 1024:
                check_batch()
        if batch:
            check_batch()

    for relative, error in errors[:20]:
        print(f"{root}/{relative}: {error}")
    print(f"{root}: verified {checked - len(errors)}/{checked} files; {len(errors)} errors")
    return not errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "roots",
        nargs="*",
        type=Path,
        default=[Path("data/ptb-xl/1.0.3"), Path("data/ptb-xl-plus/1.0.1")],
    )
    parser.add_argument("--workers", type=int, default=16)
    args = parser.parse_args()
    if args.workers < 1:
        parser.error("--workers must be positive")
    results = [verify_release(root, args.workers) for root in args.roots]
    return 0 if all(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
