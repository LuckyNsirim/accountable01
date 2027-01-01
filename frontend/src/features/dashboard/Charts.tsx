import { useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  BarChart,
  Bar,
  Rectangle,
  Line,
  XAxis,
  YAxis,
  LabelList,
  CartesianGrid,
} from "recharts";
import { usd, title } from "../../components/format";
import type { Stage, Month } from "./types";
export function Bands({ stages }: { stages: Stage[] }) {
  const largest = Math.max(...stages.map((s) => Number(s.value_cents)));
  return (
    <section className="funnel">
      <h2>Open value by stage</h2>
      <div className="bands">
        {stages.map((s) => (
          <div key={s.stage} data-stage={s.stage}>
            <div className="row">
              <b>
                {title(s.stage)} <em>{s.count}</em>
              </b>
              <strong>{usd(s.value_cents)}</strong>
            </div>
            <div className="track">
              <div
                style={{
                  width:
                    (largest ? (100 * Number(s.value_cents)) / largest : 0) +
                    "%",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Sales({ months }: { months: Month[] }) {
  const [active, show] = useState<Month>();
  const data = months.map((m) => ({
    ...m,
    won_cents: Number(m.won_cents),
    revenueLabel: usd(m.won_cents),
    label: new Date(m.month + "-01T12:00").toLocaleString("en-US", {
      month: "short",
    }),
  }));
  const margin = { left: 0, right: 10, top: 26, bottom: 8 };
  return (
    <section>
      <h2>
        Sales won{" "}
        <small>
          {data[0].label}{" "}
          {data[0].month.slice(0, 4) !== data[5].month.slice(0, 4)
            ? data[0].month.slice(0, 4)
            : ""}{" "}
          – {data[5].label} {data[5].month.slice(0, 4)}
        </small>
      </h2>
      <div className="legend">
        <i style={{ background: "var(--revenue)" }} />
        Revenue won (USD)
        <i style={{ background: "var(--coral)" }} />
        Deals won
      </div>
      <div className="plot">
        <ResponsiveContainer width="100%" height={138}>
          <ComposedChart data={data} margin={margin}>
            <CartesianGrid
              vertical={false}
              stroke="var(--chart-grid)"
              strokeDasharray="4 4"
            />
            <XAxis hide dataKey="label" scale="band" />
            <YAxis
              width={52}
              interval={0}
              tick={{ fill: "var(--muted)" }}
              tickFormatter={(n) =>
                n >= 100000 ? "$" + n / 100000 + "k" : usd(Math.round(n))
              }
              tickCount={5}
              domain={[0, "auto"]}
              axisLine={false}
              tickLine={false}
            />
            <Area
              dataKey="won_cents"
              stroke="none"
              fill="var(--revenue)"
              fillOpacity={0.07}
              isAnimationActive={false}
            />
            <Line
              dataKey="won_cents"
              isAnimationActive={false}
              stroke="var(--revenue)"
              strokeWidth={3}
              dot={{ r: 5, fill: "var(--surface)", strokeWidth: 3 }}
            >
              <LabelList
                className="revenue-label"
                position="top"
                fill="var(--ink)"
                offset={12}
                dataKey="revenueLabel"
              />
            </Line>
          </ComposedChart>
        </ResponsiveContainer>
        <ResponsiveContainer width="100%" height={92}>
          <BarChart data={data} margin={{ ...margin, top: 16, bottom: 0 }}>
            <YAxis hide domain={[0, "dataMax"]} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted)" }}
              interval={0}
              height={23}
              padding={{ left: 52 }}
            />
            {/* An explicit shape keeps zero-height bars in the label data. */}
            <Bar
              dataKey="won_count"
              shape={<Rectangle />}
              barSize={38}
              isAnimationActive={false}
              fill="var(--coral)"
              radius={[4, 4, 0, 0]}
            >
              <LabelList
                position="center"
                fill="var(--on-bright)"
                stroke="var(--count-outline)"
                strokeWidth={3}
                paintOrder="stroke"
                formatter={(v) => Number(v) || ""}
              />
              <LabelList
                position="top"
                fill="var(--ink)"
                formatter={(v) => (Number(v) ? "" : "0")}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="points">
          {months.map((m) => (
            <button
              key={m.month}
              onFocus={() => show(m)}
              onBlur={() => show(undefined)}
              onMouseEnter={() => show(m)}
              onMouseLeave={() => show(undefined)}
              aria-label={
                m.month +
                " " +
                usd(m.won_cents) +
                " · " +
                m.won_count +
                " deals"
              }
            />
          ))}
        </div>
        {active && (
          <output>
            {active.month} · {usd(active.won_cents)} · {active.won_count} deals
          </output>
        )}
      </div>
      <details>
        <summary>Sales data</summary>
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th>Revenue won (USD)</th>
              <th>Deals won</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.month}>
                <td>{m.month}</td>
                <td className="num">{usd(m.won_cents)}</td>
                <td className="num">{m.won_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
