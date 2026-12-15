import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const SAVED_KEY = 'socializor_saved_accounts_v1';

interface SavedAccount {
  email: string;
  displayName?: string;
  lastUsed: number;
}

function loadSaved(): SavedAccount[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as SavedAccount[];
    return Array.isArray(list) ? list.sort((a, b) => b.lastUsed - a.lastUsed) : [];
  } catch {
    return [];
  }
}

function saveAccount(email: string, displayName?: string) {
  const list = loadSaved().filter((a) => a.email !== email);
  list.unshift({ email, displayName, lastUsed: Date.now() });
  localStorage.setItem(SAVED_KEY, JSON.stringify(list.slice(0, 8)));
}

export function AuthPage() {
  const { signInWithEmail } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState<SavedAccount[]>([]);
  const [view, setView] = useState<'picker' | 'password'>('picker');
  const [selected, setSelected] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setSaved(loadSaved());
  }, []);

  async function doLogin(email: string, pwd: string) {
    setLoading(true);
    setError('');
    try {
      await signInWithEmail(email, pwd);
      saveAccount(email);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  function selectAccount(acc: SavedAccount) {
    setSelected(acc.email);
    setPassword('');
    setView('password');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-8">
        <h1 className="text-2xl font-semibold text-center mb-2">Sign in</h1>
        <p className="text-sm text-slate-500 text-center mb-6">with your Socializor Account</p>

        {view === 'picker' && (
          <div className="space-y-2">
            {saved.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">No saved accounts</p>
            )}
            {saved.map((acc) => (
              <button
                key={acc.email}
                onClick={() => selectAccount(acc)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-left"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-medium">
                  {(acc.displayName || acc.email)[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{acc.displayName || acc.email.split('@')[0]}</p>
                  <p className="text-xs text-slate-500 truncate">{acc.email}</p>
                </div>
              </button>
            ))}
            <button
              onClick={() => { setSelected(''); setView('password'); }}
              className="w-full text-sm text-blue-600 py-3"
            >
              Use another account
            </button>
          </div>
        )}

        {view === 'password' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!selected.toLowerCase().endsWith('@socializor.xyz')) {
                setError('Use name@socializor.xyz');
                return;
              }
              void doLogin(selected, password);
            }}
            className="space-y-4"
          >
            <input
              type="email"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              placeholder="name@socializor.xyz"
              className="w-full h-12 px-4 rounded-lg border"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full h-12 px-4 rounded-lg border"
              required
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-between">
              <button type="button" onClick={() => setView('picker')} className="text-sm text-blue-600">
                Back
              </button>
              <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg">
                {loading ? '...' : 'Sign in'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
