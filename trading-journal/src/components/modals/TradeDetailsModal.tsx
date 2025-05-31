"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface JournalTrade {
  id: number;
  Date: string;
  Ticker: string;
  Position?: "Long" | "Short" | null;
  Quantity?: number | null;
  EntryPrice?: number | null;
  ExitPrice?: number | null;
  NetPnL?: number | null;
  emotion?: string | null;
  market_sentiment?: string | null;
  strategy?: string | null;
  context?: string | null;
  created_at?: string;
  user_id?: string;
  "IV(%)"?: number | null;
  PE?: number | null;
  Commission?: number | null;
  GrossPnL?: number | null;
  EntryTime?: string | null;
  ExitTime?: string | null;
  strategy_id?: string | null;
}

interface TradeDetailsModalProps {
  trade: JournalTrade | null;
  onClose: () => void;
}

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div className="grid grid-cols-2 gap-2 py-2 border-b border-border/50">
    <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
    <dd className="text-sm text-right">{value ?? "N/A"}</dd>
  </div>
);

export function TradeDetailsModal({ trade, onClose }: TradeDetailsModalProps) {
  if (!trade) return null;

  const formatTime = (timeString: string | null | undefined) => {
    if (!timeString) return "N/A";
    // Check if it's already in HH:MM format or needs parsing from ISO
    if (/^\d{2}:\d{2}$/.test(timeString)) return timeString;
    if (/^\d{2}:\d{2}:\d{2}$/.test(timeString))
      return timeString.substring(0, 5); // HH:MM:SS to HH:MM
    try {
      const date = new Date(`1970-01-01T${timeString}Z`); // Use a dummy date for time parsing
      if (isNaN(date.getTime())) return "N/A"; // Invalid time string
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      // @ts-ignore
    } catch (_) {
      // Changed 'e' to '_' as it's unused
      return "N/A";
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="glass-card p-6 rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto relative">
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </Button>
        <h2 className="text-2xl font-semibold mb-2">
          Trade Details: {trade.Ticker}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {new Date(trade.Date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        <dl className="space-y-1">
          <DetailItem label="Position" value={trade.Position} />
          <DetailItem
            label="Quantity"
            value={trade.Quantity?.toLocaleString()}
          />
          <DetailItem
            label="Entry Price"
            value={trade.EntryPrice?.toFixed(2)}
          />
          <DetailItem label="Exit Price" value={trade.ExitPrice?.toFixed(2)} />
          <DetailItem label="Entry Time" value={formatTime(trade.EntryTime)} />
          <DetailItem label="Exit Time" value={formatTime(trade.ExitTime)} />
          <hr className="my-3 border-border/80" />
          <DetailItem label="Gross P&L" value={trade.GrossPnL?.toFixed(2)} />
          <DetailItem label="Commission" value={trade.Commission?.toFixed(2)} />
          <DetailItem label="Net P&L" value={trade.NetPnL?.toFixed(2)} />
          <hr className="my-3 border-border/80" />
          <DetailItem
            label="Implied Vol. (IV%)"
            value={trade["IV(%)"]?.toFixed(1)}
          />
          <DetailItem label="P/E Ratio" value={trade.PE?.toFixed(1)} />
          <hr className="my-3 border-border/80" />
          <DetailItem label="Emotion" value={trade.emotion} />
          <DetailItem label="Market Sentiment" value={trade.market_sentiment} />
          <DetailItem label="Strategy" value={trade.strategy} />
          {trade.context && (
            <div className="py-2">
              <dt className="text-sm font-medium text-muted-foreground mb-1">
                Context/Notes
              </dt>
              <dd className="text-sm whitespace-pre-wrap bg-muted/30 p-3 rounded-md">
                {trade.context}
              </dd>
            </div>
          )}
          <hr className="my-3 border-border/80" />
          <DetailItem label="Trade ID" value={trade.id} />
          <DetailItem
            label="Logged At"
            value={
              trade.created_at
                ? new Date(trade.created_at).toLocaleString()
                : "N/A"
            }
          />
        </dl>

        <Button onClick={onClose} className="mt-6 w-full">
          Close
        </Button>
      </div>
    </div>
  );
}
