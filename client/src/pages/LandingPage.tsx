import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import {
  Layers,
  Users,
  Zap,
  Shield,
  History,
  ArrowRight,
  FileText,
  MessageSquare,
  Search,
  Check,
  CheckSquare,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] flex flex-col font-sans">
      {/* Refined Navigation Bar */}
      <header className="sticky top-0 z-40 w-full bg-[#FAFAFA]/90 backdrop-blur-md border-b border-[#E8E8EC]">
        <div className="max-w-6xl mx-auto px-6 h-15 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#364BEB] flex items-center justify-center text-white font-bold shadow-sm">
              <Layers className="h-4 w-4" />
            </div>
            <span className="font-bold text-lg tracking-tight text-[#18181B]">
              CollabSpace
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#71717A]">
            <a href="#features" className="hover:text-[#18181B] transition-colors">
              Features
            </a>
            <a href="#collaboration" className="hover:text-[#18181B] transition-colors">
              Real-Time
            </a>
            <a href="#editor" className="hover:text-[#18181B] transition-colors">
              Editor
            </a>
            <a href="#security" className="hover:text-[#18181B] transition-colors">
              Permissions
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#364BEB] text-white hover:bg-[#2B3AD4] transition-colors shadow-xs"
              >
                <span>Open Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/auth')}
                  className="px-3 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] transition-colors"
                >
                  Sign in
                </button>
                <button
                  onClick={() => navigate('/auth')}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#364BEB] text-white hover:bg-[#2B3AD4] transition-colors shadow-xs"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-16 md:pt-28 md:pb-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F6] border border-[#E8E8EC] text-[#52525B] text-xs font-medium mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-[#364BEB]"></span>
            Next-generation real-time workspace
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-[#18181B] leading-[1.15] mb-6">
            Great work happens together.
          </h1>

          <p className="max-w-2xl mx-auto text-base md:text-lg text-[#71717A] leading-relaxed mb-8">
            A shared space for your team's ideas, documents and conversations. Work together in real time, wherever you are.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => navigate('/auth')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#364BEB] text-white hover:bg-[#2B3AD4] shadow-xs flex items-center justify-center gap-2 transition-colors"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('/auth')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-medium bg-white border border-[#E4E4E7] hover:bg-[#F4F4F6] text-[#27272A] transition-colors"
            >
              Sign In to Workspace
            </button>
          </div>
        </div>

        {/* Realistic Workspace Interface Preview */}
        <div className="max-w-5xl mx-auto px-6 mt-16">
          <div className="rounded-xl border border-[#E4E4E7] bg-white shadow-modal overflow-hidden">
            {/* Window chrome header */}
            <div className="px-4 py-3 bg-[#FBFBFC] border-b border-[#E8E8EC] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E4E4E7] border border-[#D4D4D8]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E4E4E7] border border-[#D4D4D8]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E4E4E7] border border-[#D4D4D8]" />
                <span className="ml-3 text-xs font-medium text-[#71717A] flex items-center gap-1.5">
                  <span>CollabSpace Studio</span>
                  <span className="text-[#A1A1AA]">/</span>
                  <span className="text-[#18181B] font-semibold">Q3 Strategic Roadmap & Product Specs</span>
                </span>
              </div>

              {/* Collaborator Avatars in Header */}
              <div className="flex items-center gap-2">
                <div className="flex items-center -space-x-1.5">
                  <div
                    className="h-6 w-6 rounded-full bg-[#364BEB] border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-xs"
                    title="Alex Rivera"
                  >
                    AR
                  </div>
                  <div
                    className="h-6 w-6 rounded-full bg-[#EC4899] border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-xs"
                    title="Sarah Chen"
                  >
                    SC
                  </div>
                  <div
                    className="h-6 w-6 rounded-full bg-[#10B981] border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-xs"
                    title="Marcus Vance"
                  >
                    MV
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                  3 online
                </span>
              </div>
            </div>

            {/* Document Content Canvas with Live Presence */}
            <div className="relative p-8 md:p-12 space-y-5 bg-white">
              {/* Simulated Collaborator 1 Cursor */}
              <div className="absolute top-20 right-1/3 pointer-events-none transition-all">
                <svg className="h-4 w-4 drop-shadow-xs" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5.65 12.36H5.46L5.31 12.5L0.5 16.88V1.2L11.78 12.36H5.65Z"
                    fill="#EC4899"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                </svg>
                <div className="rounded-md bg-[#EC4899] text-white text-[10px] font-medium px-2 py-0.5 shadow-xs">
                  Sarah Chen
                </div>
              </div>

              {/* Simulated Collaborator 2 Cursor */}
              <div className="absolute bottom-16 left-1/4 pointer-events-none transition-all">
                <svg className="h-4 w-4 drop-shadow-xs" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5.65 12.36H5.46L5.31 12.5L0.5 16.88V1.2L11.78 12.36H5.65Z"
                    fill="#10B981"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                </svg>
                <div className="rounded-md bg-[#10B981] text-white text-[10px] font-medium px-2 py-0.5 shadow-xs">
                  Marcus Vance
                </div>
              </div>

              <div className="text-2xl mb-1">🗺️</div>
              <h2 className="text-2xl md:text-3xl font-bold text-[#18181B] tracking-tight">
                Q3 Strategic Roadmap & Product Specs
              </h2>

              <p className="text-sm text-[#52525B] leading-relaxed max-w-2xl">
                CollabSpace brings the clarity of Notion and the immediacy of Figma into one focused writing environment. Every edit merges seamlessly in sub-50ms using conflict-free replicated data types.
              </p>

              <div className="pt-2 space-y-2 max-w-lg">
                <div className="text-xs font-semibold text-[#71717A] uppercase tracking-wider mb-2">
                  Key Sprint Milestones
                </div>
                <div className="flex items-center gap-2 text-xs text-[#27272A]">
                  <CheckSquare className="h-4 w-4 text-[#364BEB]" />
                  <span>Real-time Yjs CRDT synchronization with persistent database snapshots</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#27272A]">
                  <CheckSquare className="h-4 w-4 text-[#364BEB]" />
                  <span>Figma-style colored cursors and live awareness</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#71717A]">
                  <div className="h-4 w-4 rounded border border-[#D4D4D8]" />
                  <span>Granular permission matrix (Viewer, Commenter, Editor)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 border-t border-[#E8E8EC] bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#18181B] mb-3">
              Crafted for thoughtful collaboration
            </h2>
            <p className="text-sm text-[#71717A] leading-relaxed">
              Every detail has been carefully designed to give teams an uncluttered, responsive writing and planning experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-xl border border-[#E8E8EC] bg-[#FAFAFA]">
              <div className="h-9 w-9 rounded-lg bg-white border border-[#E4E4E7] flex items-center justify-center text-[#364BEB] mb-4 shadow-xs">
                <Zap className="h-4 w-4" />
              </div>
              <h3 className="font-semibold text-sm text-[#18181B] mb-2">Real-Time CRDT Sync</h3>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Powered by Yjs conflict-free data types. Multiple teammates can write simultaneously with zero conflicts or lost edits.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#E8E8EC] bg-[#FAFAFA]">
              <div className="h-9 w-9 rounded-lg bg-white border border-[#E4E4E7] flex items-center justify-center text-[#364BEB] mb-4 shadow-xs">
                <FileText className="h-4 w-4" />
              </div>
              <h3 className="font-semibold text-sm text-[#18181B] mb-2">Notion-Style Block Editor</h3>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Slash commands, interactive checklists, code blocks, tables, callouts, and clean floating formatting menus.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#E8E8EC] bg-[#FAFAFA]">
              <div className="h-9 w-9 rounded-lg bg-white border border-[#E4E4E7] flex items-center justify-center text-[#364BEB] mb-4 shadow-xs">
                <Users className="h-4 w-4" />
              </div>
              <h3 className="font-semibold text-sm text-[#18181B] mb-2">Live Awareness & Presence</h3>
              <p className="text-xs text-[#71717A] leading-relaxed">
                See collaborator cursors move in real-time, colored by identity with live text selections and presence indicators.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#E8E8EC] bg-[#FAFAFA]">
              <div className="h-9 w-9 rounded-lg bg-white border border-[#E4E4E7] flex items-center justify-center text-[#364BEB] mb-4 shadow-xs">
                <MessageSquare className="h-4 w-4" />
              </div>
              <h3 className="font-semibold text-sm text-[#18181B] mb-2">Threaded Discussions</h3>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Attach comments to highlighted text snippets, reply in threads, resolve discussions, and notify teammates.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#E8E8EC] bg-[#FAFAFA]">
              <div className="h-9 w-9 rounded-lg bg-white border border-[#E4E4E7] flex items-center justify-center text-[#364BEB] mb-4 shadow-xs">
                <History className="h-4 w-4" />
              </div>
              <h3 className="font-semibold text-sm text-[#18181B] mb-2">Version History & Rollback</h3>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Review complete snapshot milestones with author attributions, inspect past drafts, and restore earlier versions with one click.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#E8E8EC] bg-[#FAFAFA]">
              <div className="h-9 w-9 rounded-lg bg-white border border-[#E4E4E7] flex items-center justify-center text-[#364BEB] mb-4 shadow-xs">
                <Shield className="h-4 w-4" />
              </div>
              <h3 className="font-semibold text-sm text-[#18181B] mb-2">Role-Based Access Control</h3>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Strict Viewer, Commenter, and Editor permissions enforced at both the API and WebSocket layer for full document governance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="mt-auto border-t border-[#E8E8EC] bg-[#FAFAFA] py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#18181B]">CollabSpace</span>
            <span>· Real-Time Collaborative Workspace</span>
          </div>

          <div className="flex items-center gap-5">
            <span>Yjs CRDT</span>
            <span>TipTap Editor</span>
            <span>WebSocket Live Sync</span>
            <span>PostgreSQL & Redis Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
