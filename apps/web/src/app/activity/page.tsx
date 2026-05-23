"use client";

import { useEffect, useState } from "react";
import { getActivity } from "@/lib/api";
import Link from "next/link";

interface FeedCard {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  txSignature: string | null;
  status: "success" | "failed" | "rejected";
}

const STATUS_STYLES = {
  success: "bg-success/10 text-success",
  failed: "bg-danger/10 text-danger",
  rejected: "bg-warning/10 text-warning",
};

export default function ActivityPage() {
  const [cards, setCards] = useState<FeedCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getActivity(50)
      .then((data) => setCards(data as FeedCard[]))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="flex-1 p-6 max-w-3xl mx-auto w-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Activity Feed</h1>
        <Link
          href="/dashboard"
          className="text-sm text-accent hover:text-accent-light"
        >
          Back to Dashboard
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
        </div>
      ) : cards.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted text-lg mb-2">No activity yet</p>
          <p className="text-muted text-sm">
            Your agent will log every action here once it starts.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className="bg-card border border-card-border rounded-xl p-5"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_STYLES[card.status]}`}
                  >
                    {card.status}
                  </span>
                  <h3 className="font-medium">{card.title}</h3>
                </div>
                <span className="text-xs text-muted whitespace-nowrap ml-4">
                  {new Date(card.timestamp).toLocaleString()}
                </span>
              </div>

              <p className="text-sm text-muted">{card.description}</p>

              {card.txSignature && (
                <div className="mt-3 pt-3 border-t border-card-border">
                  <span className="text-xs text-muted">TX: </span>
                  <span className="text-xs font-mono text-accent break-all">
                    {card.txSignature}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
