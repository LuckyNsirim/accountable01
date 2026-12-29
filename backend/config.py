import os
from datetime import UTC, date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT = ROOT / "data/accountable.sqlite3"


def path():
    if "CRM_TEST_DIR" not in os.environ:
        return DEFAULT
    folder = Path(os.environ["CRM_TEST_DIR"]).resolve()
    file = folder / "test.sqlite3"
    if (
        not folder.name.startswith("accountable-")
        or file.is_symlink()
        or file.resolve() == DEFAULT.resolve()
        or (file.exists() and file.stat().st_nlink != 1)
    ):
        raise ValueError("Unsafe test database")
    return file


def today():
    if "CRM_TEST_DIR" in os.environ and os.getenv("CRM_DATE"):
        return date.fromisoformat(os.environ["CRM_DATE"])
    return date.today()


def now():
    if os.getenv("CRM_TEST_DIR") and os.getenv("CRM_DATE"):
        return datetime.combine(today(), datetime.now().time()).astimezone(UTC)
    return datetime.now(UTC)
