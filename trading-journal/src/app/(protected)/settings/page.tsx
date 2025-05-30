"use client";

import { User, Shield, Bell, Moon, Sun } from "lucide-react";
import { useState } from "react";

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(true);
  const [streakAlerts, setStreakAlerts] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(true);

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-2">
            Manage your account and trading preferences
          </p>
        </div>

        {/* Profile Section */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <User className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Profile</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value="user@example.com"
                disabled
                className="w-full px-4 py-2 bg-background border border-input rounded-lg opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Risk Tolerance
              </label>
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">
                  Conservative
                </span>
                <input
                  type="range"
                  min="1"
                  max="5"
                  defaultValue="3"
                  className="flex-1"
                />
                <span className="text-sm text-muted-foreground">
                  Aggressive
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Default Strategy Tags
              </label>
              <div className="flex flex-wrap gap-2">
                {["Breakout", "Reversal", "Momentum", "Scalping"].map((tag) => (
                  <button
                    key={tag}
                    className="px-3 py-1 bg-primary/10 text-primary rounded-lg text-sm hover:bg-primary/20 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
                <button className="px-3 py-1 border border-dashed border-border rounded-lg text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors">
                  + Add Tag
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Discipline Toolkit */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Discipline Toolkit</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Streak Breaker Alerts</p>
                  <p className="text-sm text-muted-foreground">
                    Get notified after consecutive losses
                  </p>
                </div>
              </div>
              <button
                onClick={() => setStreakAlerts(!streakAlerts)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  streakAlerts ? "bg-primary" : "bg-muted"
                }`}
              >
                <div
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${
                    streakAlerts ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Daily Review Reminder</p>
                  <p className="text-sm text-muted-foreground">
                    End-of-day checklist notification
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDailyReminder(!dailyReminder)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  dailyReminder ? "bg-primary" : "bg-muted"
                }`}
              >
                <div
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${
                    dailyReminder ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {dailyReminder && (
              <div className="ml-8 p-4 bg-muted/50 rounded-lg">
                <label className="block text-sm font-medium mb-2">
                  Reminder Time
                </label>
                <input
                  type="time"
                  defaultValue="16:00"
                  className="px-3 py-1 bg-background border border-input rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        {/* Theme Settings */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6">
            {darkMode ? (
              <Moon className="h-5 w-5 text-primary" />
            ) : (
              <Sun className="h-5 w-5 text-primary" />
            )}
            <h2 className="text-xl font-semibold">Appearance</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Dark Mode</p>
              <p className="text-sm text-muted-foreground">
                {darkMode
                  ? "Currently using dark theme"
                  : "Currently using light theme"}
              </p>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                darkMode ? "bg-primary" : "bg-muted"
              }`}
            >
              <div
                className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${
                  darkMode ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
