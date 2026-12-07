import { useEffect, useState } from "react";
import { getTopics, getMyTopics, toggleTopic } from "../services/api";
import { Check } from "lucide-react";
import clsx from "clsx";

export default function MyLearning() {
  const [topics, setTopics] = useState<any[]>([]);
  const [myMap, setMyMap] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    Promise.all([getTopics(), getMyTopics()])
      .then(([t, m]) => {
        setTopics(t.data);
        const map: Record<number, boolean> = {};
        m.data.forEach((ut: any) => {
          map[ut.topic_id] = ut.completion_status;
        });
        setMyMap(map);
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = ["All", ...Array.from(new Set(topics.map((t) => t.category)))];

  const filtered =
    filter === "All" ? topics : topics.filter((t) => t.category === filter);

  const onToggle = async (id: number) => {
    try {
      const { data } = await toggleTopic(id);
      setMyMap((prev) => ({ ...prev, [id]: data.completion_status }));
    } catch {}
  };

  if (loading) {
    return <div className="text-slate">Loading topics…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-cloud">My Learning</h1>
        <p className="mt-1 text-slate">
          Mark topics you’ve completed. Select them later for targeted interviews.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={clsx(
              "rounded-full px-4 py-1.5 text-sm font-medium transition",
              filter === c
                ? "bg-violet text-white"
                : "bg-navy-100 text-slate hover:text-cloud"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => {
          const done = !!myMap[t.id];
          return (
            <button
              key={t.id}
              onClick={() => onToggle(t.id)}
              className={clsx(
                "card flex items-start gap-3 text-left transition",
                done ? "border-violet/50 bg-violet/10" : "hover:border-navy-300"
              )}
            >
              <span
                className={clsx(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                  done ? "border-violet bg-violet text-white" : "border-slate"
                )}
              >
                {done && <Check size={12} />}
              </span>
              <div>
                <p className="font-medium text-cloud">{t.topic_name}</p>
                <p className="text-xs text-slate">
                  {t.category} · {t.difficulty}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}