import { Plus, Search, Filter } from "lucide-react";

export default function JournalPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Trading Journal</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
          <Plus className="h-5 w-5" />
          New Trade
        </button>
      </div>

      {/* Filters and Search */}
      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search trades..."
              className="w-full pl-10 pr-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-input rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors">
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Trade Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border">
              <tr>
                <th className="text-left p-4 font-medium">Date</th>
                <th className="text-left p-4 font-medium">Ticker</th>
                <th className="text-left p-4 font-medium">Side</th>
                <th className="text-right p-4 font-medium">Qty</th>
                <th className="text-right p-4 font-medium">Entry</th>
                <th className="text-right p-4 font-medium">Exit</th>
                <th className="text-right p-4 font-medium">P&L</th>
                <th className="text-left p-4 font-medium">Strategy</th>
                <th className="text-center p-4 font-medium">Emotion</th>
                <th className="text-center p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* Sample rows */}
              {[
                {
                  date: "2025-01-15",
                  ticker: "AAPL",
                  side: "Long",
                  qty: 100,
                  entry: 175.5,
                  exit: 178.25,
                  pnl: 275,
                  strategy: "Breakout",
                  emotion: "😊",
                },
                {
                  date: "2025-01-14",
                  ticker: "TSLA",
                  side: "Short",
                  qty: 50,
                  entry: 220.0,
                  exit: 215.5,
                  pnl: 225,
                  strategy: "Reversal",
                  emotion: "😎",
                },
                {
                  date: "2025-01-13",
                  ticker: "NVDA",
                  side: "Long",
                  qty: 75,
                  entry: 480.0,
                  exit: 476.5,
                  pnl: -262.5,
                  strategy: "Momentum",
                  emotion: "😔",
                },
              ].map((trade, index) => (
                <tr
                  key={index}
                  className="border-b border-border/50 hover:bg-accent/50 transition-colors"
                >
                  <td className="p-4">{trade.date}</td>
                  <td className="p-4 font-mono">{trade.ticker}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        trade.side === "Long"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {trade.side}
                    </span>
                  </td>
                  <td className="p-4 text-right font-mono">{trade.qty}</td>
                  <td className="p-4 text-right font-mono">
                    ${trade.entry.toFixed(2)}
                  </td>
                  <td className="p-4 text-right font-mono">
                    ${trade.exit.toFixed(2)}
                  </td>
                  <td
                    className={`p-4 text-right font-mono font-medium ${
                      trade.pnl >= 0 ? "text-pnl-positive" : "text-pnl-negative"
                    }`}
                  >
                    ${trade.pnl.toFixed(2)}
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                      {trade.strategy}
                    </span>
                  </td>
                  <td className="p-4 text-center text-2xl">{trade.emotion}</td>
                  <td className="p-4 text-center">
                    <button className="text-muted-foreground hover:text-foreground">
                      •••
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
