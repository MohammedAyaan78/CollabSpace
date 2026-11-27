import React, { useEffect, useState, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Highlight from '@tiptap/extension-highlight';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';

import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';

import { useAuthStore } from '../../store/useAuthStore';
import { useCollabStore } from '../../store/useCollabStore';
import { DocumentItem, PermissionLevel } from '../../types';
import { BubbleToolbar } from './BubbleToolbar';
import { SlashCommandMenu } from './SlashCommandMenu';
import api from '../../services/api';
import { Check, Image as ImageIcon, Smile } from 'lucide-react';

interface Props {
  document: DocumentItem;
  permission?: PermissionLevel;
  onOpenComments?: () => void;
  onOpenVersions?: () => void;
  onOpenShare?: () => void;
  onTitleChange?: (newTitle: string) => void;
  onIconChange?: (newIcon: string) => void;
}

const EMOJI_OPTIONS = ['📄', '🚀', '💡', '📌', '🎨', '📝', '🗺️', '📊', '⚡', '🎯', '🛠️', '💎'];

export const TipTapEditor: React.FC<Props> = ({
  document,
  permission = 'EDIT',
  onOpenComments,
  onOpenVersions,
  onOpenShare,
  onTitleChange,
  onIconChange,
}) => {
  const { user } = useAuthStore();
  const { setConnectionStatus, setCollaborators } = useCollabStore();

  const [title, setTitle] = useState(document.title || 'Untitled');
  const [icon, setIcon] = useState(document.icon || '📄');
  const [coverUrl, setCoverUrl] = useState(document.coverUrl);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSlashOpen, setIsSlashOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  const ydocRef = useRef<Y.Doc | null>(null);
  const providerRef = useRef<WebsocketProvider | null>(null);
  const saveTimerRef = useRef<any>(null);

  const canEdit = permission === 'EDIT';

  useEffect(() => {
    setTitle(document.title || 'Untitled');
    setIcon(document.icon || '📄');
    setCoverUrl(document.coverUrl);
  }, [document.id]);

  // TipTap editor setup
  const editor = useEditor(
    {
      editable: canEdit,
      extensions: [
        StarterKit.configure({
          history: { depth: 100 },
          bulletList: { keepMarks: true, keepAttributes: false },
          orderedList: { keepMarks: true, keepAttributes: false },
        }),
        Placeholder.configure({
          placeholder: ({ node }) => {
            if (node.type.name === 'heading') {
              return 'Heading...';
            }
            return "Type '/' for commands or start writing...";
          },
        }),
        CharacterCount,
        TaskList,
        TaskItem.configure({ nested: true }),
        Highlight.configure({ multicolor: true }),
        TextStyle,
        Color,
        Table.configure({ resizable: true }),
        TableRow,
        TableHeader,
        TableCell,
        Image.configure({ inline: true, allowBase64: true }),
        Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-[#364BEB] underline underline-offset-2' } }),
      ],
      content: document.content ? (() => {
        try {
          return JSON.parse(document.content);
        } catch {
          return document.content;
        }
      })() : '',
      onUpdate: ({ editor }) => {
        if (!canEdit) return;

        setSaveStatus('saving');

        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(async () => {
          try {
            const json = editor.getJSON();
            await api.updateDocument(document.id, {
              content: JSON.stringify(json),
            });
            setSaveStatus('saved');
          } catch (err) {
            console.error('Failed to auto-save document content:', err);
          }
        }, 1500);

        // Detect slash command
        const { state } = editor;
        const { selection } = state;
        const currentLine = state.doc.textBetween(
          Math.max(0, selection.from - 2),
          selection.from,
          '\n'
        );
        if (currentLine.endsWith('/')) {
          setIsSlashOpen(true);
        } else {
          setIsSlashOpen(false);
        }
      },
    },
    [document.id, canEdit]
  );

  // Yjs WebSocket & Awareness Provider
  useEffect(() => {
    const token = localStorage.getItem('nexvia_auth_token') || '';
    const wsBase = import.meta.env.VITE_WS_URL;
    let wsUrl: string;
    if (wsBase) {
      wsUrl = wsBase.startsWith('ws') ? `${wsBase}/ws` : `wss://${wsBase}/ws`;
    } else {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      wsUrl = `${protocol}//${window.location.hostname}:4000/ws`;
    }

    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    const provider = new WebsocketProvider(
      wsUrl,
      document.id,
      ydoc,
      {
        params: {
          doc: document.id,
          token,
        },
      }
    );
    providerRef.current = provider;

    setConnectionStatus('connecting');

    provider.on('status', (event: { status: 'connected' | 'connecting' | 'disconnected' }) => {
      if (event.status === 'connected') {
        setConnectionStatus('connected');
      } else if (event.status === 'connecting') {
        setConnectionStatus('connecting');
      } else {
        setConnectionStatus('offline');
      }
    });

    if (user) {
      provider.awareness.setLocalStateField('user', {
        id: user.id,
        name: user.name,
        color: user.color || '#364BEB',
        avatarUrl: user.avatarUrl,
      });
    }

    const onAwarenessChange = () => {
      const states = provider.awareness.getStates();
      const collabs: any[] = [];
      states.forEach((state: any, clientID: number) => {
        if (state.user) {
          collabs.push({
            id: state.user.id || String(clientID),
            name: state.user.name,
            color: state.user.color,
            avatarUrl: state.user.avatarUrl,
            cursor: state.cursor,
          });
        }
      });
      setCollaborators(collabs);
    };

    provider.awareness.on('change', onAwarenessChange);

    const handleMouseMove = (e: MouseEvent) => {
      if (provider?.awareness) {
        provider.awareness.setLocalStateField('cursor', {
          x: e.clientX,
          y: e.clientY,
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      provider.awareness.off('change', onAwarenessChange);
      provider.disconnect();
      provider.destroy();
      ydoc.destroy();
    };
  }, [document.id, user]);

  const handleTitleBlur = async () => {
    if (title !== document.title) {
      await api.updateDocument(document.id, { title });
      onTitleChange?.(title);
    }
  };

  const handleIconSelect = async (newIcon: string) => {
    setIcon(newIcon);
    setShowEmojiPicker(false);
    await api.updateDocument(document.id, { icon: newIcon });
    onIconChange?.(newIcon);
  };

  const handleToggleCover = async () => {
    if (coverUrl) {
      setCoverUrl(null);
      await api.updateDocument(document.id, { coverUrl: null });
    } else {
      const sampleCovers = [
        'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1200&auto=format&fit=crop&q=80',
      ];
      const randomCover = sampleCovers[Math.floor(Math.random() * sampleCovers.length)];
      setCoverUrl(randomCover);
      await api.updateDocument(document.id, { coverUrl: randomCover });
    }
  };

  return (
    <div className="relative flex-1 flex flex-col min-h-screen pb-24 bg-white">
      {/* Cover Image */}
      {coverUrl && (
        <div className="relative h-44 w-full overflow-hidden group">
          <img
            src={coverUrl}
            alt="Cover"
            className="h-full w-full object-cover"
          />
          {canEdit && (
            <div className="absolute top-3 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={handleToggleCover}
                className="px-2 py-1 text-xs font-medium rounded-md bg-white/90 text-[#27272A] hover:bg-white border border-[#E4E4E7] shadow-xs"
              >
                Remove Cover
              </button>
            </div>
          )}
        </div>
      )}

      {/* Editor Center Container */}
      <div className="max-w-3xl w-full mx-auto px-6 md:px-12 pt-8">
        {/* Cover & Icon Action Trigger on Hover */}
        {canEdit && !coverUrl && (
          <div className="flex items-center gap-2 mb-2 text-xs text-[#A1A1AA] opacity-0 hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={handleToggleCover}
              className="flex items-center gap-1 hover:text-[#52525B]"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Add cover</span>
            </button>
          </div>
        )}

        {/* Icon & Title */}
        <div className="mb-6">
          <div className="relative inline-block mb-3">
            <button
              type="button"
              disabled={!canEdit}
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="text-4xl p-1 rounded-lg hover:bg-[#F4F4F6] transition-colors"
              title="Change icon"
            >
              {icon}
            </button>

            {showEmojiPicker && (
              <div className="absolute top-full left-0 mt-1 z-50 p-2 bg-white border border-[#E4E4E7] rounded-xl shadow-modal flex gap-1 flex-wrap w-52">
                {EMOJI_OPTIONS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => handleIconSelect(e)}
                    className="text-xl p-1.5 rounded hover:bg-[#F4F4F6] transition-colors"
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Clean Large Title Input */}
          <input
            type="text"
            disabled={!canEdit}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                editor?.commands.focus();
              }
            }}
            placeholder="Untitled"
            className="w-full text-3xl md:text-4xl font-bold bg-transparent outline-none border-none text-[#18181B] placeholder-[#D4D4D8] tracking-tight leading-tight"
          />

          {/* Save Status & Counts */}
          <div className="flex items-center gap-4 mt-2 text-xs text-[#A1A1AA]">
            <div className="flex items-center gap-1.5">
              {saveStatus === 'saved' ? (
                <>
                  <Check className="h-3 w-3 text-[#10B981]" />
                  <span>Saved to cloud</span>
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span>Saving...</span>
                </>
              )}
            </div>

            {editor && (
              <div>
                {editor.storage.characterCount.words()} words ·{' '}
                {editor.storage.characterCount.characters()} characters
              </div>
            )}
          </div>
        </div>

        {/* Floating Bubble Toolbar */}
        {editor && canEdit && (
          <div className="sticky top-16 z-30 mb-4 flex justify-center">
            <BubbleToolbar
              editor={editor}
              onAddComment={onOpenComments}
            />
          </div>
        )}

        {/* Notion Slash Command Menu */}
        <SlashCommandMenu
          editor={editor}
          isOpen={isSlashOpen}
          onClose={() => setIsSlashOpen(false)}
        />

        {/* ProseMirror Editor Content Canvas */}
        <div className="prose prose-slate max-w-none">
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
};
