import { useState } from 'react';
import { Route, Switch, Router as WouterRouter } from 'wouter';

type Result = {
  status: number;
  ok: boolean;
  body: unknown;
  ms: number;
};

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

const ENDPOINTS = [
  { label: 'Health check', method: 'GET', path: '/api/healthz' },
];

function ApiTester() {
  const [selected, setSelected] = useState(ENDPOINTS[0]);
  const [customPath, setCustomPath] = useState('');
  const [customMethod, setCustomMethod] = useState('GET');
  const [body, setBody] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useCustom, setUseCustom] = useState(false);

  const path = useCustom ? customPath : selected.path;
  const method = useCustom ? customMethod : selected.method;

  async function run() {
    setLoading(true);
    setResult(null);
    setError(null);
    const start = Date.now();
    try {
      const opts: RequestInit = { method };
      if (body && method !== 'GET' && method !== 'HEAD') {
        opts.body = body;
        opts.headers = { 'Content-Type': 'application/json' };
      }
      const res = await fetch(path, opts);
      const ms = Date.now() - start;
      let parsed: unknown;
      try {
        parsed = await res.json();
      } catch {
        parsed = await res.text();
      }
      setResult({ status: res.status, ok: res.ok, body: parsed, ms });
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-mono">
      {/* Header */}
      <div className="border-b border-slate-800 px-6 py-4 flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-emerald-400" />
        <span className="text-sm font-semibold tracking-wide text-slate-300">API Tester</span>
        <span className="ml-auto text-xs text-slate-500">Express 5 · Port 8080</span>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">

        {/* Endpoint picker */}
        <div className="space-y-3">
          <label className="text-xs uppercase tracking-widest text-slate-500">Endpoint</label>
          <div className="flex flex-wrap gap-2">
            {ENDPOINTS.map((ep) => (
              <button
                key={ep.path}
                onClick={() => { setSelected(ep); setUseCustom(false); }}
                className={`px-3 py-1.5 rounded text-xs border transition-colors ${
                  !useCustom && selected.path === ep.path
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span className="text-slate-400 mr-1">{ep.method}</span> {ep.path}
              </button>
            ))}
            <button
              onClick={() => setUseCustom(true)}
              className={`px-3 py-1.5 rounded text-xs border transition-colors ${
                useCustom
                  ? 'bg-violet-600 border-violet-600 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              + Custom
            </button>
          </div>
        </div>

        {/* Custom input */}
        {useCustom && (
          <div className="flex gap-2">
            <select
              value={customMethod}
              onChange={e => setCustomMethod(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded px-2 py-2 focus:outline-none focus:border-violet-500"
            >
              {['GET','POST','PUT','PATCH','DELETE'].map(m => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="/api/your-endpoint"
              value={customPath}
              onChange={e => setCustomPath(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded px-3 py-2 focus:outline-none focus:border-violet-500 placeholder-slate-600"
            />
          </div>
        )}

        {/* Body */}
        {method !== 'GET' && method !== 'HEAD' && (
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-slate-500">Request body (JSON)</label>
            <textarea
              rows={4}
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder='{ "key": "value" }'
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded px-3 py-2 focus:outline-none focus:border-emerald-500 placeholder-slate-600 resize-y"
            />
          </div>
        )}

        {/* Send */}
        <button
          onClick={run}
          disabled={loading || (!path)}
          className="w-full py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-semibold transition-colors"
        >
          {loading ? 'Sending…' : `Send ${method}`}
        </button>

        {/* Result */}
        {error && (
          <div className="rounded border border-red-800 bg-red-950/50 px-4 py-3 text-red-300 text-xs">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className={`text-sm font-bold ${result.ok ? 'text-emerald-400' : 'text-red-400'}`}>
                {result.status}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${result.ok ? 'bg-emerald-900/50 text-emerald-300' : 'bg-red-900/50 text-red-300'}`}>
                {result.ok ? 'OK' : 'Error'}
              </span>
              <span className="text-xs text-slate-500 ml-auto">{result.ms}ms</span>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800">
                <span className="text-xs text-slate-500">Response</span>
              </div>
              <pre className="px-4 py-3 text-xs text-slate-300 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(result.body, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Info box */}
        {!result && !error && !loading && (
          <div className="rounded border border-dashed border-slate-800 px-4 py-6 text-center text-xs text-slate-600">
            Pick an endpoint above and press Send to test the API.
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
  return (
    <WouterRouter base={BASE}>
      <Switch>
        <Route path="/" component={ApiTester} />
      </Switch>
    </WouterRouter>
  );
}

export default App;
