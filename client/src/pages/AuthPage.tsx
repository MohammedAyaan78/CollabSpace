import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import {
  Layers,
  ArrowRight,
  UserCheck,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  CheckCircle,
} from 'lucide-react';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, login, register, demoLogin, fetchDemoUsers } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Forgot Password modal state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
    fetchDemoUsers();
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ email, password, name, jobTitle });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setError(null);
    setIsLoading(true);
    try {
      await demoLogin(demoEmail);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setResetSent(true);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] flex flex-col justify-center py-12 px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 cursor-pointer mb-6"
        >
          <div className="h-8 w-8 rounded-lg bg-[#364BEB] flex items-center justify-center text-white shadow-xs">
            <Layers className="h-4 w-4" />
          </div>
          <span className="font-bold text-xl tracking-tight text-[#18181B]">
            CollabSpace
          </span>
        </div>

        <h2 className="text-xl font-bold tracking-tight text-[#18181B]">
          {mode === 'login' ? 'Sign in to your workspace' : 'Create your CollabSpace account'}
        </h2>
        <p className="mt-1.5 text-xs text-[#71717A]">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError(null);
            }}
            className="font-medium text-[#364BEB] hover:underline"
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md space-y-4">
        {/* Instant Multi-User Demo Switcher */}
        <div className="p-4 rounded-xl bg-white border border-[#E8E8EC] shadow-subtle">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
              <UserCheck className="h-4 w-4 text-[#364BEB]" />
              <span>Instant Demo Personas</span>
            </div>
            <span className="text-[10px] font-medium bg-[#F4F4F6] text-[#52525B] px-2 py-0.5 rounded">
              Multi-user ready
            </span>
          </div>

          <p className="text-[11px] text-[#71717A] mb-3 leading-relaxed">
            Select a persona to test live collaboration in two browser windows:
          </p>

          <div className="grid grid-cols-2 gap-2">
            {[
              { email: 'alex@nexvia.io', name: 'Alex Rivera', role: 'Architect', color: '#364BEB' },
              { email: 'sarah@nexvia.io', name: 'Sarah Chen', role: 'Lead Designer', color: '#EC4899' },
              { email: 'marcus@nexvia.io', name: 'Marcus Vance', role: 'Staff Eng', color: '#10B981' },
              { email: 'elena@nexvia.io', name: 'Elena Rostova', role: 'Product VP', color: '#F59E0B' },
            ].map((persona) => (
              <button
                key={persona.email}
                type="button"
                onClick={() => handleDemoLogin(persona.email)}
                disabled={isLoading}
                className="flex items-center gap-2 p-2 rounded-lg bg-[#FAFAFA] border border-[#E8E8EC] hover:border-[#364BEB] hover:bg-white text-left transition-colors"
              >
                <div
                  className="h-6 w-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                  style={{ backgroundColor: persona.color }}
                >
                  {persona.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold text-[#18181B] truncate">
                    {persona.name}
                  </div>
                  <div className="text-[10px] text-[#71717A] truncate">{persona.role}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Regular Login Form */}
        <div className="bg-white p-6 shadow-subtle rounded-xl border border-[#E8E8EC]">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FEE2E2] text-xs text-[#DC2626]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#27272A] mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-[#A1A1AA]" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#364BEB] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#27272A] mb-1">
                    Job Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Product Designer"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#364BEB] transition-colors"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#27272A] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#A1A1AA]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#364BEB] transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-[#27272A]">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-[11px] text-[#364BEB] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#A1A1AA]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs pl-9 pr-9 py-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#364BEB] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-[#A1A1AA] hover:text-[#71717A]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2 px-4 rounded-lg text-xs font-semibold text-white bg-[#364BEB] hover:bg-[#2B3AD4] disabled:opacity-50 transition-colors shadow-xs"
            >
              {isLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-sm p-6 rounded-xl bg-white border border-[#E4E4E7] shadow-modal">
            <h3 className="font-semibold text-sm text-[#18181B] mb-1">Reset Password</h3>
            <p className="text-xs text-[#71717A] mb-4">
              Enter your email address and we'll send you instructions to reset your password.
            </p>

            {resetSent ? (
              <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#047857] flex items-center gap-2 mb-4">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>Password reset instructions sent to {forgotEmail}.</span>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-3">
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#364BEB]"
                />
                <button
                  type="submit"
                  className="w-full py-2 text-xs font-semibold rounded-lg bg-[#364BEB] text-white hover:bg-[#2B3AD4]"
                >
                  Send Reset Link
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(false);
                setResetSent(false);
              }}
              className="w-full mt-3 text-xs text-[#71717A] hover:text-[#18181B]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
