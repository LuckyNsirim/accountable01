import re
from pathlib import Path


def test_spec_tracking_links() -> None:
    docs = Path(__file__).resolve().parents[2] / "docs"
    spec = (docs / "spec.md").read_text(encoding="utf8")
    # The standalone spec owns the stable IDs across branch-specific plans.
    anchors = re.findall(r'id="spec-(\d+)"', spec)
    assert sorted(anchors) == [f"{n:03}" for n in range(1, 141)]
    assert re.findall(r'<a id="spec-(\d+)"></a>`SPEC-\1`', spec) == anchors
    assert re.findall(r"`SPEC-(\d+)`", spec) == anchors
    for target in re.findall(r"\]\((?!https?://)([^)]+)\)", spec):
        path, _, fragment = target.partition("#")
        if path:
            assert (docs / path).exists(), target
        if fragment:
            page = (docs / path).read_text(encoding="utf8") if path else spec
            headings = re.findall(r"^#+ (.+)$", page, re.MULTILINE)
            assert fragment in {
                heading.lower().replace(".", "").replace(" ", "-")
                for heading in headings
            }, target
