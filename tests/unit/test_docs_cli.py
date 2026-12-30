"""Unit tests for the design-doc hash of ``ci/docs.py``."""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

import pytest

_SCRIPT = Path(__file__).resolve().parents[2] / "ci" / "docs.py"


def _load():
    spec = importlib.util.spec_from_file_location("docs_cli", _SCRIPT)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    # dataclasses look the module up by name while the class is built.
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


docs = _load()


def write(root: Path, rel: str, text: str) -> None:
    path = root / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


PIN = "      - uses: owner/action@{ref}\n        with:\n          tag: v1\n"


@pytest.mark.parametrize(
    ("before", "after", "same"),
    [
        (PIN.format(ref="aaa # v3.0.6"), PIN.format(ref="bbb # v3.1.0"), True),
        ("      uses: o/a/sub@v1\n", "      uses: o/a/sub@v2\n", True),
        (
            PIN.format(ref="aaa"),
            PIN.format(ref="aaa").replace("tag: v1", "tag: v2"),
            False,
        ),
        ("      - uses: owner/a@v1\n", "      - uses: owner/b@v1\n", False),
        ("      - uses: owner/a@v1\n", "", False),
        ("      - run: npx tool@1\n", "      - run: npx tool@2\n", False),
    ],
)
def test_only_the_version_of_an_action_is_no_drift(
    tmp_path: Path, before: str, after: str, same: bool
) -> None:
    path = ".github/workflows/release.yml"
    write(tmp_path, path, before)
    one = docs.source_hash(tmp_path, [path])
    write(tmp_path, path, after)
    assert (docs.source_hash(tmp_path, [path]) == one) is same


def test_an_action_pin_outside_a_workflow_is_drift(tmp_path: Path) -> None:
    write(tmp_path, "ci/a.sh", "uses: owner/action@v1\n")
    one = docs.source_hash(tmp_path, ["ci/a.sh"])
    write(tmp_path, "ci/a.sh", "uses: owner/action@v2\n")
    assert docs.source_hash(tmp_path, ["ci/a.sh"]) != one
