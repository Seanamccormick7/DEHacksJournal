"use client";

import { useState, useEffect } from "react";

interface DebugInfo {
  status?: string;
  supabaseUrl?: string;
  hasAnonKey?: boolean;
  session?: string;
  error?: string | null;
  message?: string;
  timestamp?: string;
}

export default function DebugPage() {
  const [debugInfo, setDebugInfo] = useState<DebugInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/test-supabase")
      .then((res) => res.json())
      .then((data) => {
        setDebugInfo(data);
        setLoading(false);
      })
      .catch((err) => {
        setDebugInfo({ error: err.message });
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Supabase Debug Information</h1>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="glass-card p-6 space-y-4">
            <div>
              <h2 className="font-semibold mb-2">Environment Variables</h2>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Supabase URL:</span>{" "}
                  <code className="bg-muted px-2 py-1 rounded">
                    {debugInfo?.supabaseUrl || "NOT SET"}
                  </code>
                </p>
                <p>
                  <span className="font-medium">Has Anon Key:</span>{" "}
                  <span
                    className={
                      debugInfo?.hasAnonKey ? "text-green-500" : "text-red-500"
                    }
                  >
                    {debugInfo?.hasAnonKey ? "✓ Yes" : "✗ No"}
                  </span>
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-semibold mb-2">Connection Status</h2>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Status:</span>{" "}
                  <span
                    className={
                      debugInfo?.status === "ok"
                        ? "text-green-500"
                        : "text-red-500"
                    }
                  >
                    {debugInfo?.status || "Unknown"}
                  </span>
                </p>
                {debugInfo?.error && (
                  <p>
                    <span className="font-medium">Error:</span>{" "}
                    <span className="text-red-500">{debugInfo.error}</span>
                  </p>
                )}
                {debugInfo?.message && (
                  <p>
                    <span className="font-medium">Message:</span>{" "}
                    <span className="text-red-500">{debugInfo.message}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t">
              <h3 className="font-medium mb-2">What to check:</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>
                  Ensure your .env.local file is in the trading-journal
                  directory
                </li>
                <li>Make sure the Supabase URL includes https:// protocol</li>
                <li>Verify your Supabase project is active (not paused)</li>
                <li>Check that both environment variables are set correctly</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
