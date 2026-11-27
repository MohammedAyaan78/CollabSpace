import React, { useState, useEffect, useRef } from 'react';
import { Editor } from '@tiptap/react';
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Table as TableIcon,
  Minus,
  Type,
  Image as ImageIcon,
} from 'lucide-react';

interface Props {
  editor: Editor | null;
  isOpen: boolean;
  onClose: () => void;
}

interface CommandItem {
  title: string;
  description: string;
  icon: React.ReactNode;
  action: (editor: Editor) => void;
}

export const SlashCommandMenu: React.FC<Props> = ({ editor, isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  const commands: CommandItem[] = [
    {
      title: 'Text',
      description: 'Start writing with plain body text.',
      icon: <Type className="h-4 w-4 text-[#71717A]" />,
      action: (ed) => ed.chain().focus().setParagraph().run(),
    },
    {
      title: 'Heading 1',
      description: 'Big section heading.',
      icon: <Heading1 className="h-4 w-4 text-[#364BEB]" />,
      action: (ed) => ed.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      title: 'Heading 2',
      description: 'Medium section heading.',
      icon: <Heading2 className="h-4 w-4 text-[#364BEB]" />,
      action: (ed) => ed.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      title: 'Heading 3',
      description: 'Small subsection heading.',
      icon: <Heading3 className="h-4 w-4 text-[#364BEB]" />,
      action: (ed) => ed.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      title: 'Bullet List',
      description: 'Create a simple bulleted list.',
      icon: <List className="h-4 w-4 text-amber-600" />,
      action: (ed) => ed.chain().focus().toggleBulletList().run(),
    },
    {
      title: 'Numbered List',
      description: 'Create a list with numbering.',
      icon: <ListOrdered className="h-4 w-4 text-emerald-600" />,
      action: (ed) => ed.chain().focus().toggleOrderedList().run(),
    },
    {
      title: 'To-do List',
      description: 'Track tasks with checkboxes.',
      icon: <CheckSquare className="h-4 w-4 text-blue-600" />,
      action: (ed) => ed.chain().focus().toggleTaskList().run(),
    },
    {
      title: 'Quote',
      description: 'Capture a quote or callout.',
      icon: <Quote className="h-4 w-4 text-purple-600" />,
      action: (ed) => ed.chain().focus().toggleBlockquote().run(),
    },
    {
      title: 'Code Block',
      description: 'Syntax-highlighted code snippet.',
      icon: <Code className="h-4 w-4 text-[#71717A]" />,
      action: (ed) => ed.chain().focus().toggleCodeBlock().run(),
    },
    {
      title: 'Table',
      description: 'Insert a 3x3 interactive table.',
      icon: <TableIcon className="h-4 w-4 text-[#364BEB]" />,
      action: (ed) =>
        ed.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    },
    {
      title: 'Divider',
      description: 'Visually separate sections.',
      icon: <Minus className="h-4 w-4 text-[#A1A1AA]" />,
      action: (ed) => ed.chain().focus().setHorizontalRule().run(),
    },
    {
      title: 'Image',
      description: 'Embed an image with URL.',
      icon: <ImageIcon className="h-4 w-4 text-teal-600" />,
      action: (ed) => {
        const url = window.prompt('Enter Image URL:');
        if (url) {
          ed.chain().focus().setImage({ src: url }).run();
        }
      },
    },
  ];

  const filtered = commands.filter((cmd) =>
    cmd.title.toLowerCase().includes(query.toLowerCase()) ||
    cmd.description.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex] && editor) {
          filtered[selectedIndex].action(editor);
          onClose();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filtered, editor, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      className="fixed z-50 w-68 max-h-80 overflow-y-auto rounded-lg border border-[#E4E4E7] bg-white shadow-modal p-1"
      style={{
        top: '32%',
        left: '50%',
        transform: 'translateX(-50%)',
      }}
    >
      <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
        Insert Block
      </div>

      <div className="space-y-0.5">
        {filtered.map((cmd, idx) => (
          <button
            key={cmd.title}
            type="button"
            onClick={() => {
              if (editor) {
                cmd.action(editor);
                onClose();
              }
            }}
            className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-left transition-colors ${
              idx === selectedIndex
                ? 'bg-[#EBF0FF] text-[#18181B] font-medium'
                : 'text-[#52525B] hover:bg-[#F4F4F6]'
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded bg-[#F4F4F6] shrink-0">
              {cmd.icon}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-medium text-[#18181B]">{cmd.title}</div>
              <div className="text-[10px] text-[#71717A] truncate">
                {cmd.description}
              </div>
            </div>
          </button>
        ))}

        {filtered.length === 0 && (
          <div className="py-4 text-center text-xs text-[#A1A1AA]">
            No matching blocks found
          </div>
        )}
      </div>
    </div>
  );
};
