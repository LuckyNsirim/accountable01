from datetime import UTC, datetime, timedelta

from sqlalchemy import select

from backend.config import path, today
from backend.deals.lifecycle import DEFAULTS, targets

from .connection import initialize, transaction
from .schema import STAGES, activities, contacts, deals, events, metadata, organizations


def seed(c):
    day = today()
    for i, name in enumerate(
        [
            "Northline",
            "Fieldwork",
            "Forma",
            "Goodsoil",
            "Beacon",
            "Cedar Works",
            "Atlas Supply",
            "Juniper",
            "Meridian",
            "Summit",
            "Halcyon",
            "Linden",
            "Fable",
            "Tidewater",
            "Mosaic",
            "Pinecone",
            "Aster",
            "Delta House",
            "Orchard",
            "Signal",
            "Brook",
            "Ember",
        ]
    ):
        org = c.execute(
            organizations.insert().values(
                name=name,
                website="https://" + name.lower().replace(" ", "") + ".example",
                notes="Review rollout timing at the next check-in.",
                industry=["Retail", "Software", "Design"][i % 3],
            )
        ).inserted_primary_key[0]
        person = c.execute(
            contacts.insert().values(
                name=["Sam", "Avery", "Jordan", "Jamie"][i % 4]
                + " "
                + ["Lee", "Patel", "Hall", "Jones", "Ford", "Nash"][i // 4],
                organization_id=org,
                phone=f"202-555-01{i:02d}",
                job_title=["Director", "Operations lead", "Founder", "Buyer"][i % 4],
                email=f"sales{i + 1}@{name.lower().replace(' ', '')}.example",
                status=["lead", "qualified", "customer"][i % 3],
            )
        ).inserted_primary_key[0]
        lane = min(i // 3, 4) if i < 19 else 5
        closed = lane >= 4
        date = (
            day - timedelta(days=(i - 12) * 26 if lane == 4 else (i - 19) * 31)
            if closed
            else None
        )
        stage = STAGES[lane]
        title = [
            "Store rollout",
            "Team licenses",
            "Studio expansion",
            "Annual renewal",
            "Fleet upgrade",
            "Onboarding",
            "Warehouse fit-out",
            "Retail pilot",
            "Support contract",
            "West coast launch",
            "Platform renewal",
            "Training series",
            "Flagship store",
            "Systems audit",
            "New offices",
            "Yearly support",
            "Spring campaign",
            "Data migration",
            "New site",
            "Equipment",
            "Site survey",
            "Service plan",
        ][i]
        key = c.execute(
            deals.insert().values(
                name=title,
                organization_id=org,
                main_contact_id=person,
                stage=stage,
                value_cents=(12 + i * 7 % 29) * 100000,
                probability=DEFAULTS[stage],
                position=i % 3 if lane < 4 else i - (12 if lane == 4 else 19),
                expected_close_date=date
                or day + timedelta(days=-i if i in (3, 7) else i * 4 + 1),
                actual_close_date=date,
                last_open_stage="negotiation" if closed else None,
            )
        ).inserted_primary_key[0]
        for j in range(min(lane, 4)):
            stamp = datetime.combine(
                (date or day - timedelta(days=i % 6 + 1))
                - timedelta(days=min(lane, 4) - j - 1),
                datetime.min.time(),
            ).astimezone(UTC)
            c.execute(
                events.insert().values(
                    deal_id=key,
                    from_stage=STAGES[j],
                    to_stage=stage if j == 3 else STAGES[j + 1],
                    occurred_at=stamp.isoformat(),
                )
            )
        if i < 8:
            c.execute(
                activities.insert().values(
                    contact_id=person if i % 2 else None,
                    deal_id=None if i % 2 else key,
                    type=["note", "call", "email"][i % 3],
                    description=[
                        "Confirm launch dates",
                        "Review pricing with buyer",
                        "Send revised proposal",
                        "Schedule site visit",
                    ][i % 4],
                    occurred_at=datetime.combine(
                        day - timedelta(days=i // 2 + 1),
                        datetime.min.time().replace(hour=16 - i),
                    )
                    .astimezone(UTC)
                    .isoformat(),
                    follow_up_date=day + timedelta(days=i - 2),
                    done=i == 0,
                )
            )
    validate(c)


def validate(c):
    for stage in STAGES:
        rows = (
            c.execute(
                select(deals).where(deals.c.stage == stage).order_by(deals.c.position)
            )
            .mappings()
            .all()
        )
        if not rows:
            raise ValueError("Missing stage")
        for n, row in enumerate(rows):
            current = "new"
            for event in c.execute(
                select(events).where(events.c.deal_id == row.id).order_by(events.c.id)
            ):
                if event.from_stage != current or event.to_stage not in targets(
                    current
                ):
                    raise ValueError("Broken history")
                current = event.to_stage
            if (
                current != stage
                or row.position != n
                or row.probability != DEFAULTS[stage]
            ):
                raise ValueError("Invalid sample")


def reset(db, generate=seed):
    with transaction(db) as c:
        for t in reversed(metadata.sorted_tables):
            c.execute(t.delete())
        generate(c)
        validate(c)


if __name__ == "__main__":
    file = path()
    print(f"Replacing all local records and discarding edits at {file}", flush=True)
    exists = file.exists()
    db = initialize(file, seed)
    if exists:
        reset(db)
