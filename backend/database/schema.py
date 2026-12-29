from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    Date,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    Integer,
    MetaData,
    String,
    Table,
    UniqueConstraint,
    func,
)

VERSION = 1
metadata = MetaData()


def table(name, *cols):
    return Table(
        name,
        metadata,
        Column("id", Integer, primary_key=True),
        *cols,
        sqlite_autoincrement=True,
    )


def required(name, kind=String):
    return Column(name, kind, nullable=False)


def link(name, target, owned=False, optional=False):
    return Column(
        name,
        Integer,
        ForeignKey(target + ".id", ondelete="CASCADE" if owned else "RESTRICT"),
        nullable=optional,
        index=True,
    )


organizations = table(
    "organizations",
    required("name"),
    Column("website", String),
    Column("industry", String),
    Column("notes", String),
)
# The version travels with the schema even when the last record is deleted.
organizations.append_constraint(
    CheckConstraint(
        func.length(func.trim(organizations.c.name)) > 0, name=f"accountable_v{VERSION}"
    )
)
contacts = table(
    "contacts",
    link("organization_id", "organizations"),
    required("name"),
    required("status"),
    Column("email", String),
    Column("phone", String),
    Column("job_title", String),
    UniqueConstraint("id", "organization_id"),
)
contacts.append_constraint(
    CheckConstraint(contacts.c.status.in_(["lead", "qualified", "customer"]))
)
OPEN = ("new", "qualified", "proposal", "negotiation")
STAGES = OPEN + ("won", "lost")
deals = table(
    "deals",
    link("organization_id", "organizations"),
    link("main_contact_id", "contacts"),
    required("name"),
    required("value_cents", Integer),
    required("stage"),
    required("probability", Integer),
    required("expected_close_date", Date),
    Column("actual_close_date", Date),
    Column("last_open_stage", String),
    required("position", Integer),
    UniqueConstraint("stage", "position"),
    ForeignKeyConstraint(
        ["main_contact_id", "organization_id"],
        ["contacts.id", "contacts.organization_id"],
    ),
)
d = deals.c
for rule in (
    d.position >= 0,
    d.value_cents >= 0,
    func.typeof(d.value_cents) == "integer",
    d.probability.between(0, 100),
    func.typeof(d.probability) == "integer",
    func.typeof(d.position) == "integer",
    (d.stage.in_(OPEN) & d.actual_close_date.is_(None) & d.last_open_stage.is_(None))
    | (
        d.actual_close_date.is_not(None)
        & d.last_open_stage.is_not(None)
        & (
            (
                (d.stage == "won")
                & (d.last_open_stage == "negotiation")
                & (d.probability == 100)
            )
            | ((d.stage == "lost") & d.last_open_stage.in_(OPEN) & (d.probability == 0))
        )
    ),
):
    deals.append_constraint(CheckConstraint(rule))
activities = table(
    "activities",
    link("contact_id", "contacts", True, True),
    link("deal_id", "deals", True, True),
    required("type"),
    required("description"),
    required("occurred_at"),
    Column("follow_up_date", Date),
    required("done", Boolean),
)
a = activities.c
for rule in (
    a.contact_id.is_(None) != a.deal_id.is_(None),
    a.type.in_(["note", "call", "email"]),
    ~a.done | a.follow_up_date.is_not(None),
):
    activities.append_constraint(CheckConstraint(rule))
for parent in (a.contact_id, a.deal_id):
    Index("timeline_" + parent.name, parent, a.occurred_at)
Index("unfinished", a.follow_up_date, sqlite_where=~a.done)
events = table(
    "stage_events",
    link("deal_id", "deals", True),
    required("from_stage"),
    required("to_stage"),
    required("occurred_at"),
)
e = events.c
Index("event_time", e.deal_id, e.occurred_at)
events.append_constraint(
    CheckConstraint(
        e.from_stage.in_(STAGES) & e.to_stage.in_(STAGES) & (e.from_stage != e.to_stage)
    )
)
