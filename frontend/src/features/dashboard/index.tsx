import { Link } from "react-router-dom";
import { SalesSummary } from "../../components/SalesSummary";
import { Sales, Bands } from "./Charts";
import { Feeds } from "./Feeds";
import { useReport } from "./api";
export function Dashboard() {
  const q = useReport();
  if (!q.data)
    return q.isPending ? <section>Loading dashboard…</section> : null;
  const r = q.data;
  return (
    <>
      <Link to="/pipeline">
        <SalesSummary summary={r.summary} />
      </Link>
      <div className="grid">
        <Sales months={r.months} />
        <Bands stages={r.stages} />
        <Feeds report={r} readOnly={q.isFetching || q.isError} />
      </div>
    </>
  );
}
