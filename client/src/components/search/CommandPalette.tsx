import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import api from '../../services/api';
import { Search, ArrowRight, X } from 'lucide-react';

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const { isCommandPaletteOpen, setCommandPaletteOpen, currentWorkspace } = useWorkspaceStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ documents?: any[]; workspaces?: any[] }>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      }
      if (e.key === 'Escape' && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen]);

  useEffect(() => {
    if (!isCommandPaletteOpen) {
      setQuery('');
      setResults({});
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await api.search(query, currentWorkspace?.id);
        if (data.results) {
          if (Array.isArray(data.results)) {
            setResults({ documents: data.results });
          } else {
            setResults(data.results);
          }
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query, isCommandPaletteOpen, currentWorkspace?.id]);

  if (!isCommandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4 bg-black/40 backdrop-blur-xs font-sans">
      <div className="w-full max-w-xl bg-white border border-[#E4E4E7] rounded-xl shadow-modal overflow-hidden">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-[#E8E8EC]">
          <Search className="h-4 w-4 text-[#71717A] mr-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documents or workspaces..."
            className="flex-1 text-xs bg-transparent border-none outline-none text-[#18181B] placeholder-[#A1A1AA]"
            autoFocus
          />
          <button
            onClick={() => setCommandPaletteOpen(false)}
            className="p-1 rounded text-[#71717A] hover:text-[#18181B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-1.5 space-y-0.5">
          {results.documents && results.documents.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
                Documents
              </div>
              {results.documents.map((doc: any) => (
                <button
                  key={doc.id}
                  onClick={() => {
                    setCommandPaletteOpen(false);
                    navigate(`/document/${doc.id}`);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[#F4F4F6] transition-colors text-left group"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <span className="text-base shrink-0">{doc.icon || '📄'}</span>
                    <div className="overflow-hidden">
                      <div className="text-xs font-semibold text-[#18181B] group-hover:text-[#364BEB] transition-colors truncate">
                        {doc.title}
                      </div>
                      <div className="text-[10px] text-[#A1A1AA]">
                        {doc.workspace?.name || 'Workspace'}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA] opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          )}

          {results.workspaces && results.workspaces.length > 0 && (
            <div className="pt-1.5">
              <div className="px-2.5 py-1 text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
                Workspaces
              </div>
              {results.workspaces.map((ws: any) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setCommandPaletteOpen(false);
                    navigate(`/workspace/${ws.id}`);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[#F4F4F6] transition-colors text-left group"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <span className="text-base shrink-0">{ws.icon || '🚀'}</span>
                    <div className="text-xs font-semibold text-[#18181B] truncate">
                      {ws.name}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA] opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          )}

          {!isLoading && (!results.documents || results.documents.length === 0) && (
            <div className="py-8 text-center text-xs text-[#A1A1AA]">
              No documents matching "{query}"
            </div>
          )}
        </div>

        <div className="px-3.5 py-2 border-t border-[#E8E8EC] bg-[#FAFAFA] flex items-center justify-between text-[11px] text-[#71717A]">
          <span>Quick document navigator</span>
          <div className="flex items-center gap-1">
            <kbd className="px-1 rounded bg-white border border-[#E4E4E7]">ESC</kbd> to close
          </div>
        </div>
      </div>
    </div>
  );
};
