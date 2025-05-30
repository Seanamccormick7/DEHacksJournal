import { createClient } from "@/app/utils/supabase/server";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PnlChart } from "@/components/dashboard/pnl-chart";
import { HeatMap } from "@/components/dashboard/heat-map";
import { CoachSidebar } from "@/components/dashboard/coach-sidebar";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Placeholder data - will be replaced with actual queries
  const kpis = {
    totalPnl: 12500.0,
    winRate: 67.5,
    expectancy: 1.35,
    maxDrawdown: -5.2,
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total P&L"
          value={`$${kpis.totalPnl.toLocaleString()}`}
          change="+12.5%"
          trend="up"
        />
        <KpiCard
          title="Win Rate"
          value={`${kpis.winRate}%`}
          change="+2.3%"
          trend="up"
        />
        <KpiCard
          title="Expectancy"
          value={kpis.expectancy.toFixed(2)}
          change="+0.15"
          trend="up"
        />
        <KpiCard
          title="Max Drawdown"
          value={`${kpis.maxDrawdown}%`}
          change="-0.8%"
          trend="down"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Left Column - Charts */}
        <div className="space-y-6">
          {/* P&L Chart */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold mb-4">Performance</h2>
            <PnlChart />
          </div>

          {/* Heat Maps Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Hour Performance</h3>
              <HeatMap type="hour" />
            </div>
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Day Performance</h3>
              <HeatMap type="weekday" />
            </div>
          </div>
        </div>

        {/* Right Column - AI Coach */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-semibold mb-4">AI Coach</h2>
          <CoachSidebar />
        </div>
      </div>
    </div>
  );
}
