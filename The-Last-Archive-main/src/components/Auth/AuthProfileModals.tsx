import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Eye,
  EyeOff,
  Key,
  LogOut,
  Mail,
  Shield,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useGame } from '../../systems/GameStore';
import { ALL_ACHIEVEMENTS } from '../../systems/AchievementSystem';

export interface PlayerAccount {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
}

const ACCOUNT_KEY = 'the_last_archive_account_v1';
const GUEST_SAVE_KEY = 'the_last_archive_save_v1_guest';

export function getSavedAccount(): PlayerAccount | null {
  try {
    const raw = window.localStorage.getItem(ACCOUNT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAccount(account: PlayerAccount): void {
  try {
    window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  } catch {
    // Ignore storage errors
  }
}

export function clearAccount(): void {
  try {
    window.localStorage.removeItem(ACCOUNT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function exitGuestSession(): void {
  try {
    window.localStorage.removeItem(GUEST_SAVE_KEY);
    window.localStorage.removeItem('the_last_archive_save_v1');
  } catch {
    // Ignore storage errors
  }
}

export const AuthModal: React.FC = () => {
  const { closeModal, pushToast } = useGame();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'register') {
      if (!name) {
        setErrorMsg('Please enter your player name.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    const account: PlayerAccount = {
      id: `archivist_${Date.now().toString(36)}`,
      name: name || email.split('@')[0],
      email,
      joinedAt: new Date().toLocaleDateString(),
    };

    saveAccount(account);
    pushToast('Authentication Successful', `Welcome back, Archivist ${account.name}!`, 'emerald');
    closeModal();
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4 md:p-8">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#0a101d] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-cyan-400" />
            <h3 className="font-display text-lg font-bold text-white">
              {mode === 'login' ? 'Sign In to Archive Neural Link' : 'Create Archivist Profile'}
            </h3>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="mt-4 flex rounded-xl border border-slate-800 bg-[#060911] p-1">
          <button
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'register'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Register Account
          </button>
        </div>

        {errorMsg && (
          <div className="mt-3 rounded-lg border border-rose-500/40 bg-rose-950/30 p-2.5 font-mono text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
          {mode === 'register' && (
            <div>
              <label className="block text-[11px] font-mono text-slate-400 uppercase">
                Player Name / Call-Sign
              </label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Archivist_Kestrel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-[#060911] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-mono text-slate-400 uppercase">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="email"
                placeholder="archivist@forumkingdom.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#060911] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 uppercase">
              Security Password
            </label>
            <div className="relative mt-1">
              <Key className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#060911] pl-9 pr-9 py-2 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-[11px] font-mono text-slate-400 uppercase">
                Confirm Security Password
              </label>
              <div className="relative mt-1">
                <Key className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-[#060911] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-cyan-400 py-2.5 font-display text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-300"
          >
            {mode === 'login' ? 'Authenticate & Link Profile' : 'Register New Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export const PlayerProfileModal: React.FC = () => {
  const { state, closeModal, pushToast } = useGame();
  const account = getSavedAccount();

  const handleSignOut = () => {
    clearAccount();
    pushToast('Account Signed Out', 'Session terminated.', 'cyan');
    closeModal();
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4 md:p-8">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#0a101d] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-cyan-950 p-2.5 text-cyan-400 border border-cyan-500/40">
              <User className="h-6 w-6" />
            </div>
            <div>
              <div className="font-mono text-xs uppercase text-cyan-400">
                Archivist Profile · Rank: Senior Cyber-Archaeologist
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                {account ? account.name : 'Guest Archivist'}
              </h3>
              <div className="text-xs text-slate-400">
                {account ? account.email : 'Local Session · No Account Linked'}
              </div>
            </div>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Player Stats Overview */}
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-slate-800 bg-[#060911] p-3">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Archive Points</div>
            <div className="font-display text-lg font-bold text-cyan-300">
              {state.archivePoints}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#060911] p-3">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Relics Recovered</div>
            <div className="font-display text-lg font-bold text-amber-400">
              {state.collectedRelics.length}/5
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#060911] p-3">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Archive Stability</div>
            <div className="font-display text-lg font-bold text-emerald-400">
              {state.dominoState.archiveStability}%
            </div>
          </div>
        </div>

        {/* Achievements Section */}
        <div className="mt-5">
          <div className="flex items-center gap-1.5 font-mono text-xs text-amber-300 uppercase mb-2">
            <Award className="h-4 w-4 text-amber-400" />
            <span>Unlocked Achievements</span>
          </div>

          <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
            {ALL_ACHIEVEMENTS.map((ach) => {
              const isUnlocked =
                (ach.id === 'first_memory' && state.collectedRelics.length >= 1) ||
                (ach.id === 'archive_explorer' && state.visitedLocations.length >= 5) ||
                (ach.id === 'truth_seeker' && state.completedInvestigations.length >= 1) ||
                (ach.id === 'memory_keeper' &&
                  Object.values(state.dominoState.memoryDecisions).includes('preserve')) ||
                (ach.id === 'containment_protocol' &&
                  Object.values(state.dominoState.memoryDecisions).includes('quarantine')) ||
                (ach.id === 'history_reconstructed' && state.timelineCompleted) ||
                (ach.id === 'the_last_archivist' && state.forumRestored);

              return (
                <div
                  key={ach.id}
                  className={`flex items-center justify-between rounded-xl border p-3 text-xs ${
                    isUnlocked
                      ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                      : 'border-slate-800 bg-[#060911]/50 text-slate-500'
                  }`}
                >
                  <div>
                    <div className="font-bold">{ach.title}</div>
                    <div className="text-[11px] text-slate-400">{ach.description}</div>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-amber-400 whitespace-nowrap">
                    +{ach.points} pts
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {account && (
          <div className="mt-5 border-t border-slate-800 pt-3 flex justify-end">
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-900/40"
            >
              <LogOut className="h-4 w-4" />
              Sign Out Account
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
