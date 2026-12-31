import { useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  BarChart,
  Bar,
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
        {stages.map((s, i) => (
          <div key={s.stage}>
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
                  background: ["#06d6a0", "#ffc145", "#f78c6b", "#118ab2"][i],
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
        <i style={{ background: "#00785e" }} />
        Revenue won (USD)
        <i style={{ background: "#f78c6b" }} />
        Deals won
      </div>
      <div className="plot">
        <ResponsiveContainer width="100%" height={138}>
          <ComposedChart data={data} margin={margin}>
            <CartesianGrid
              vertical={false}
              stroke="#cdd8db"
              strokeDasharray="4 4"
            />
            <XAxis hide dataKey="label" scale="band" />
            <YAxis
              width={52}
              interval={0}
              tick={{ fill: "#526f79" }}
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
              fill="#00785e"
              fillOpacity={0.07}
              isAnimationActive={false}
            />
            <Line
              dataKey="won_cents"
              isAnimationActive={false}
              stroke="#00785e"
              strokeWidth={3}
              dot={{ r: 5, fill: "white", strokeWidth: 3 }}
            >
              <LabelList
                className="revenue-label"
                position="top"
                fill="#073b4c"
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
              tick={{ fill: "#526f79" }}
              interval={0}
              height={23}
              padding={{ left: 52 }}
            />
            <Bar
              dataKey="won_count"
              barSize={38}
              isAnimationActive={false}
              fill="#f78c6b"
              radius={[4, 4, 0, 0]}
            >
              <LabelList
                position="center"
                fill="#073b4c"
                formatter={(v) => Number(v) || ""}
              />
              <LabelList
                position="top"
                fill="#073b4c"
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
