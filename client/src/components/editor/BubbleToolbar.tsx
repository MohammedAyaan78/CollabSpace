import React from 'react';
import { Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Highlighter,
  MessageSquarePlus,
  Link as LinkIcon,
} from 'lucide-react';

interface Props {
  editor: Editor | null;
  onAddComment?: () => void;
}

export const BubbleToolbar: React.FC<Props> = ({ editor, onAddComment }) => {
  if (!editor) return null;

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('Enter Link URL:', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const btnClass = (isActive: boolean) =>
    `p-1.5 rounded hover:bg-[#F4F4F6] transition-colors ${
      isActive
        ? 'bg-[#EBF0FF] text-[#364BEB] font-semibold'
        : 'text-[#52525B]'
    }`;

  return (
    <div className="flex items-center gap-0.5 p-1 bg-white border border-[#E4E4E7] rounded-lg shadow-dropdown">
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={btnClass(editor.isActive('bold'))}
        title="Bold (Ctrl+B)"
      >
        <Bold className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={btnClass(editor.isActive('italic'))}
        title="Italic (Ctrl+I)"
      >
        <Italic className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={btnClass(editor.isActive('strike'))}
        title="Strikethrough"
      >
        <Strikethrough className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleCode().run()}
        className={btnClass(editor.isActive('code'))}
        title="Inline Code"
      >
        <Code className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHighlight().run()}
        className={btnClass(editor.isActive('highlight'))}
        title="Highlight"
      >
        <Highlighter className="h-3.5 w-3.5" />
      </button>

      <div className="w-[1px] h-3.5 bg-[#E4E4E7] mx-0.5" />

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={btnClass(editor.isActive('heading', { level: 1 }))}
        title="Heading 1"
      >
        <Heading1 className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={btnClass(editor.isActive('heading', { level: 2 }))}
        title="Heading 2"
      >
        <Heading2 className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={btnClass(editor.isActive('bulletList'))}
        title="Bullet list"
      >
        <List className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleTaskList().run()}
        className={btnClass(editor.isActive('taskList'))}
        title="Checklist"
      >
        <CheckSquare className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={btnClass(editor.isActive('blockquote'))}
        title="Quote"
      >
        <Quote className="h-3.5 w-3.5" />
      </button>

      <div className="w-[1px] h-3.5 bg-[#E4E4E7] mx-0.5" />

      <button
        type="button"
        onClick={setLink}
        className={btnClass(editor.isActive('link'))}
        title="Insert Link"
      >
        <LinkIcon className="h-3.5 w-3.5" />
      </button>

      {onAddComment && (
        <button
          type="button"
          onClick={onAddComment}
          className="p-1 rounded hover:bg-[#EBF0FF] text-[#364BEB] flex items-center gap-1 font-medium text-xs transition-colors ml-1"
          title="Add Comment"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
          <span>Comment</span>
        </button>
      )}
    </div>
  );
};
