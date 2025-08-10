'use client';

import { useState } from 'react';

interface Result {
  url: string;
  status_code: number;
  data: unknown;
}

interface LogEntry {
  timestamp: string;
  url: string;
  status_code: number | null;
  duration_ms: number;
  error?: string;
}

interface StatsEntry {
  url: string;
  count: number;
  avg_duration_ms: number;
  error_count: number;
}

export default function MultiApiPage() {
  const [urlsText, setUrlsText] = useState(
    'https://api.github.com\nhttps://httpbin.org/get'
  );
  const [results, setResults] = useState<Result[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [stats, setStats] = useState<StatsEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchDiagnostics = async () => {
    const [logRes, statsRes] = await Promise.all([
      fetch('/api/multi-api/logs'),
      fetch('/api/multi-api/stats'),
    ]);
    const logData = await logRes.json();
    const statsData = await statsRes.json();
    setLogs(logData.logs ?? []);
    setStats(statsData.stats ?? []);
  };

  const runMultiApi = async () => {
    setLoading(true);
    try {
      const urls = urlsText.split('\n').map((u) => u.trim()).filter(Boolean);
      const response = await fetch('/api/multi-api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls }),
      });
      const data = await response.json();
      setResults(data.results ?? []);
      await fetchDiagnostics();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold text-cyan-400 mb-4">
          Multi-API Task Demo
        </h1>
        <p className="mb-6 text-gray-400">
          Demonstrates leveraging multiple APIs simultaneously.
        </p>
        <textarea
          value={urlsText}
          onChange={(e) => setUrlsText(e.target.value)}
          className="w-full h-24 p-2 mb-4 rounded-md bg-gray-800 border border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400"
        />
        <button
          onClick={runMultiApi}
          className="px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run'}
        </button>
        <div className="mt-6 space-y-4">
          {results.map((r, i) => (
            <div
              key={i}
              className="border border-cyan-700 rounded-md p-4 bg-gray-800 shadow"
            >
              <div className="font-mono text-sm text-cyan-300">{r.url}</div>
              <div className="text-xs text-gray-400">
                Status: {r.status_code}
              </div>
              <pre className="mt-2 text-xs whitespace-pre-wrap">
                {JSON.stringify(r.data, null, 2)}
              </pre>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <h2 className="text-xl font-semibold text-cyan-400 mb-2">Stats</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-gray-400">
                <tr>
                  <th className="py-2 pr-4">URL</th>
                  <th className="py-2 pr-4">Count</th>
                  <th className="py-2 pr-4">Avg Duration (ms)</th>
                  <th className="py-2 pr-4">Errors</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((s, idx) => (
                  <tr key={idx} className="border-t border-gray-700">
                    <td className="py-2 pr-4 break-all">{s.url}</td>
                    <td className="py-2 pr-4">{s.count}</td>
                    <td className="py-2 pr-4">
                      {s.avg_duration_ms.toFixed(1)}
                    </td>
                    <td className="py-2 pr-4">{s.error_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-10">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-semibold text-cyan-400">Recent Logs</h2>
            <button
              onClick={fetchDiagnostics}
              className="px-3 py-1 rounded-md bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              Refresh
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-gray-400">
                <tr>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">URL</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Duration (ms)</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, idx) => (
                  <tr key={idx} className="border-t border-gray-700">
                    <td className="py-2 pr-4">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-2 pr-4 break-all">{log.url}</td>
                    <td className="py-2 pr-4">
                      {log.status_code ?? 'error'}
                    </td>
                    <td className="py-2 pr-4">
                      {log.duration_ms.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
