import re
from pathlib import Path


def test_tracking_links():
    docs = Path(__file__).resolve().parents[2] / "docs"
    plan = (docs / "plan.md").read_text(encoding="utf8")
    spec = (docs / "spec.md").read_text(encoding="utf8")
    anchors = re.findall(r'id="spec-(\d+)"', spec)
    rows = re.findall(r'id="track-spec-(\d+)"', plan)
    assert len(set(anchors)) == len(anchors) == len(rows)
    assert sorted(rows) == sorted(anchors)
    for key in anchors:
        assert f"(plan.md#track-spec-{key})" in spec
        assert f"(spec.md#spec-{key})" in plan
