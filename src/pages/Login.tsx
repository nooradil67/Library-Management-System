import React, { useState } from 'react';
import { Library, Lock, Mail, ArrowRight, ShieldCheck, BookOpen, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface LoginProps {
  onSwitchToRegister: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSwitchToRegister }) => {
  const { login, register } = useAuth();
  const { success, error } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = (): boolean => {
    const errs: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      await login(email, password);
      success('Welcome Back!', 'Authenticated successfully.');
    } catch (err: any) {
      error('Authentication Error', err.message || 'Failed to sign in.');
    } finally {
      setIsLoading(false);
    }
  };

  // One-click demo login for fast university presentation
  const handleQuickDemoLogin = async () => {
    setIsLoading(true);
    const demoEmail = 'librarian@university.edu';
    const demoPass = 'lib123456';
    setEmail(demoEmail);
    setPassword(demoPass);

    try {
      await login(demoEmail, demoPass);
      success('Demo Librarian Signed In', 'Ready for live classroom evaluation.');
    } catch (err: any) {
      // If demo account doesn't exist yet, auto-create it
      try {
        await register('Head Librarian (Admin)', demoEmail, demoPass);
        success('Demo Account Initialized', 'Created & logged in as Demo Librarian.');
      } catch (regErr: any) {
        error('Login Failed', regErr.message || err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      id="page-login"
      className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 px-4"
    >
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Brand Banner */}
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/30">
            <Library className="w-7 h-7" />
          </div>
        </div>

        <h2 className="text-center text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          LibriVerse
        </h2>
        <p className="text-center text-xs sm:text-sm text-slate-300 mt-1 font-medium">
          Software Validation & Verification &bull; Semester Project
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl shadow-2xl border border-slate-100">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900">Librarian Sign In</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Authenticate your session to access the library dashboard
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  id="input-login-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="librarian@university.edu"
                  className={`w-full pl-9 pr-3.5 py-2.5 text-sm rounded-xl border ${
                    errors.email ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  id="input-login-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full pl-9 pr-3.5 py-2.5 text-sm rounded-xl border ${
                    errors.password ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>
              {errors.password && (
                <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              id="btn-submit-login"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying Credentials...
                </>
              ) : (
                <>
                  Sign In <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Access Bar */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <button
              type="button"
              id="btn-quick-demo-login"
              onClick={handleQuickDemoLogin}
              disabled={isLoading}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 active:bg-indigo-200 border border-indigo-100 transition-colors flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              1-Click Demo Librarian Login
            </button>
          </div>

          <div className="mt-5 text-center">
            <p className="text-xs text-slate-500">
              New librarian or student evaluator?{' '}
              <button
                type="button"
                id="btn-to-register"
                onClick={onSwitchToRegister}
                className="font-semibold text-indigo-600 hover:text-indigo-700 underline"
              >
                Register an account
              </button>
            </p>
          </div>
        </div>

        {/* Evaluation verification note */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Standalone Localhost Storage & Session Authentication</span>
        </div>
      </div>
    </div>
  );
};
