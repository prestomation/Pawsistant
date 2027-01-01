"""Only a job that runs no PR code pushes coverage data, and 1 push runs at a time.

2 jobs that push to the data branch at the same time make the second push fail.
"""

from __future__ import annotations

from pathlib import Path

import yaml

_WORKFLOW = yaml.safe_load(
    (
        Path(__file__).resolve().parents[2] / ".github/workflows/pytest_coverage.yml"
    ).read_text("utf-8")
)
_TESTS = _WORKFLOW["jobs"]["tests"]
_DATA = _WORKFLOW["jobs"]["coverage-data"]


def _steps(job: dict, action: str) -> list[dict]:
    return [step for step in job["steps"] if f"{action}@" in step.get("uses", "")]


def test_the_job_that_runs_pr_code_cannot_write_to_the_repository() -> None:
    assert _WORKFLOW["permissions"] == {"contents": "read"}
    assert _TESTS["permissions"] == {"contents": "read", "pull-requests": "write"}


def test_the_job_with_the_write_token_runs_no_code_of_a_pr() -> None:
    writers = [
        name
        for name, job in _WORKFLOW["jobs"].items()
        if job["permissions"].get("contents") == "write"
    ]
    assert writers == ["coverage-data"]
    assert _DATA["if"].startswith("github.event_name != 'pull_request' && ")
    assert not [step for step in _DATA["steps"] if "run" in step]


def test_the_data_job_gets_the_coverage_file_of_the_tests_job() -> None:
    (comment,) = _steps(_TESTS, "python-coverage-comment-action")
    assert comment["if"] == "github.event_name == 'pull_request'"
    upload = next(
        step
        for step in _steps(_TESTS, "actions/upload-artifact")
        if step["with"]["path"] == ".coverage"
    )
    # The name starts with a dot, and the upload action skips such a file by default.
    assert upload["with"]["include-hidden-files"] is True
    assert upload["if"] == _DATA["if"]
    (download,) = _steps(_DATA, "actions/download-artifact")
    assert download["with"]["name"] == upload["with"]["name"]
    assert _DATA["needs"] == "tests"
    assert len(_steps(_DATA, "python-coverage-comment-action")) == 1


def test_the_jobs_that_push_coverage_data_wait_for_each_other() -> None:
    # `queue: max` keeps each waiting job. The default cancels the older one.
    assert _DATA["concurrency"] == {
        "group": "coverage-data",
        "cancel-in-progress": False,
        "queue": "max",
    }
    # A hung job must not keep the queue closed for the default 6 hours.
    assert _DATA["timeout-minutes"] <= 20


def test_a_weekly_run_tests_home_keeper_and_stores_no_coverage_data() -> None:
    # YAML 1.1 reads the key "on" as true.
    assert _WORKFLOW[True]["schedule"]
    assert "schedule" not in _TESTS["if"]
    assert _DATA["if"].endswith("github.event_name != 'schedule'")
