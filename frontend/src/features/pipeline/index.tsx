import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type CSSProperties,
} from "react";
import { Link } from "react-router-dom";
import {
  DndContext,
  PointerSensor,
  useDraggable,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import { CalendarDays, CheckCircle, Plus, TriangleAlert } from "lucide-react";
import { SalesSummary } from "../../components/SalesSummary";
import { title, usd, dateLabel, stages } from "../../components/format";
import { useSave } from "../../api/client";
import type { Deal } from "../deals/types";
import { useBoard, commit } from "./api";
import { next, pointer } from "./input";
import { preview } from "./state";
import type { Intent, Board } from "./types";
const boardChanged = "Board changed. Move cancelled. Pick up the card again.";
const allowed = (d: Deal) =>
  stages.filter((s) => s === d.stage || d.allowed_targets.includes(s));
function Card({
  d,
  keyboard,
  disabled,
}: {
  d: Deal;
  keyboard: (e: KeyboardEvent, d: Deal) => void;
  disabled: boolean;
}) {
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: d.id,
    data: { card: d },
    disabled,
  });
  return (
    <Link
      draggable={false}
      id={"deal-" + d.id}
      className={"card" + (isDragging ? " ghost" : "")}
      ref={setNodeRef}
      {...listeners}
      onKeyDown={(e) => keyboard(e, d)}
      to={"/deals/" + d.id}
    >
      <article>
        <div className="price row">
          <strong>{usd(d.value_cents)}</strong>
          <em>{d.probability}%</em>
        </div>
        <b>{d.name}</b>
        <small>{d.organization_name}</small>
        <div className={d.late ? "due alert" : "due"}>
          {d.late ? <TriangleAlert /> : <CalendarDays />}
          <time aria-label={d.display_date}>{dateLabel(d.display_date)}</time>
          {d.late && <b>Late</b>}
        </div>
      </article>
    </Link>
  );
}
export function Pipeline({ add }: { add: () => void }) {
  const query = useBoard(),
    write = useSave(commit);
  const [pending, setPending] = useState<Board>();
  const [drag, setDrag] = useState<Deal>();
  const [intent, mark] = useState<Intent>();
  const [message, say] = useState("");
  // dnd-kit includes scrolling in its delta. Hit testing needs viewport coordinates.
  const cursor = useRef<PointerEvent | null>(null);
  const dragBoard = useRef<Board | undefined>(undefined);
  useEffect(() => {
    function track(event: PointerEvent) {
      if (event.isPrimary) cursor.current = event;
    }
    document.addEventListener("pointermove", track, true);
    return () => document.removeEventListener("pointermove", track, true);
  }, []);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const board = pending || query.data;
  if (!board)
    return query.isPending ? <section>Loading pipeline…</section> : null;
  const locked = !!pending || query.isError;
  function focus(id: number) {
    requestAnimationFrame(() => document.getElementById("deal-" + id)?.focus());
  }
  function drop(i?: Intent) {
    setDrag(undefined);
    mark(undefined);
    if (!i || locked) {
      say("Move cancelled");
      return;
    }
    const { card, stage, position } = i;
    if (stage === card.stage && position === card.position) {
      say("Order unchanged");
      return;
    }
    const updated =
      board === dragBoard.current && board ? preview(board, i) : undefined;
    if (!updated) {
      say(boardChanged);
      focus(card.id);
      return;
    }
    setPending(updated);
    say("Saving");
    write.mutate(i, {
      onSuccess: () =>
        say(
          "Moved " +
            card.name +
            " to " +
            title(stage) +
            ", position " +
            (position + 1),
        ),
      onError: (e) => say(e.message),
      onSettled: () => {
        setPending(undefined);
        focus(card.id);
      },
    });
  }
  function keyboard(e: KeyboardEvent, d: Deal) {
    if (drag && e.key === "Tab") {
      drop();
      return;
    }
    if (locked) return;
    if (!drag && e.key === " ") {
      e.preventDefault();
      dragBoard.current = board;
      setDrag(d);
      mark({ card: d, stage: d.stage, position: d.position });
      return;
    }
    if (
      !intent ||
      drag?.id !== d.id ||
      ![
        "Escape",
        " ",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
      ].includes(e.key)
    )
      return;
    e.preventDefault();
    if (e.key === "Escape") return drop();
    if (e.key === " ") return drop(intent);
    const { stage, position } = keyboardDestination(board!, intent, e.key);
    mark({ card: d, stage, position });
    document
      .querySelector('[data-stage="' + stage + '"]')
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }
  return (
    <>
      <SalesSummary summary={board.summary} />
      <div
        role="status"
        className={
          write.error || (!intent && message === boardChanged) ? "alert" : "sr"
        }
      >
        {intent
          ? title(intent.stage) + ", position " + (intent.position + 1)
          : message}
      </div>
      <DndContext
        sensors={sensors}
        onDragStart={(e) => {
          dragBoard.current = board;
          setDrag(e.active.data.current?.card);
        }}
        onDragCancel={() => drop()}
        onDragMove={(e) => {
          const ev = cursor.current ?? (e.activatorEvent as PointerEvent),
            card: Deal = e.active.data.current?.card;
          const to = pointer(ev.clientX, ev.clientY, card.id);
          mark(
            to && allowed(card).includes(to.stage)
              ? { ...to, card }
              : undefined,
          );
        }}
        onDragEnd={() => drop(intent)}
      >
        <div className="board" aria-busy={locked}>
          {board.columns.map((c, i) => {
            const dest = intent?.stage === c.stage ? intent : undefined;
            const before =
              dest &&
              c.cards.filter((d) => d.id !== dest.card.id)[dest.position];
            return (
              <div
                key={c.stage}
                data-stage={c.stage}
                className={
                  "lane" +
                  (drag && allowed(drag).includes(c.stage) ? " eligible" : "")
                }
                style={
                  {
                    "--stage": [
                      "#06d6a0",
                      "#ffc145",
                      "#f78c6b",
                      "#118ab2",
                      "#06d6a0",
                      "#cdd8db",
                    ][i],
                  } as CSSProperties
                }
              >
                <header>
                  <h2>
                    {i === 4 ? <CheckCircle /> : <i />}
                    {title(c.stage)} <em>{c.count}</em>
                  </h2>
                  <strong>{usd(c.value_cents)}</strong>
                  <small>
                    Expected <span>{usd(c.expected_cents)}</span>
                  </small>
                </header>
                {!i && (
                  <button className="primary" disabled={locked} onClick={add}>
                    <Plus /> Add deal
                  </button>
                )}
                {c.cards.map((d) => (
                  <div key={d.id} className={d === before ? "marker" : ""}>
                    <Card d={d} keyboard={keyboard} disabled={locked} />
                  </div>
                ))}
                {dest && !before && <div className="marker" />}
              </div>
            );
          })}
        </div>
        <DragOverlay style={{ pointerEvents: "none" }} dropAnimation={null}>
          {drag && <article>{drag.name}</article>}
        </DragOverlay>
      </DndContext>
    </>
  );
}

function keyboardDestination(board: Board, intent: Intent, key: string) {
  const d = intent.card;
  const stage = next(
    allowed(d),
    intent.stage,
    key === "ArrowLeft" ? -1 : key === "ArrowRight" ? 1 : 0,
  );
  const max =
    board.columns.find((c) => c.stage === stage)!.count -
    Number(stage === d.stage);
  const position = Math.min(
    max,
    Math.max(
      0,
      intent.position + (key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0),
    ),
  );

  return { stage, position };
}
