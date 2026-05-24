// RichTextEditor.jsx - Simple contenteditable editor with toolbar.
import { forwardRef, useEffect, useRef } from 'react';

const RichTextEditor = forwardRef(
  (
    {
      value = '',
      onChange,
      placeholder = 'Write your note...',
      showToolbar = true,
      editorClassName = '',
      editorStyle
    },
    externalRef
  ) => {
    const localRef = useRef(null);

    const setEditorRef = (node) => {
      localRef.current = node;
      if (!externalRef) return;
      if (typeof externalRef === 'function') {
        externalRef(node);
      } else {
        externalRef.current = node;
      }
    };

    useEffect(() => {
      if (localRef.current && localRef.current.innerHTML !== value) {
        localRef.current.innerHTML = value;
      }
    }, [value]);

    const handleInput = () => {
      if (!localRef.current) return;
      if (onChange) onChange(localRef.current.innerHTML);
    };

    const runCommand = (command) => {
      document.execCommand(command, false, null);
      localRef.current?.focus();
      handleInput();
    };

    return (
      <div>
        {showToolbar ? (
          <div className="editor-toolbar" role="toolbar" aria-label="Rich text tools">
            <button type="button" className="editor-button" onClick={() => runCommand('bold')}>
              Bold
            </button>
            <button type="button" className="editor-button" onClick={() => runCommand('italic')}>
              Italic
            </button>
            <button type="button" className="editor-button" onClick={() => runCommand('underline')}>
              Underline
            </button>
            <button
              type="button"
              className="editor-button"
              onClick={() => runCommand('insertUnorderedList')}
            >
              Bullet list
            </button>
            <button
              type="button"
              className="editor-button"
              onClick={() => runCommand('insertOrderedList')}
            >
              Numbered list
            </button>
          </div>
        ) : null}
        <div
          ref={setEditorRef}
          className={`editor-area${editorClassName ? ` ${editorClassName}` : ''}`}
          style={editorStyle}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={handleInput}
          aria-label="Note editor"
        />
      </div>
    );
  }
);

RichTextEditor.displayName = 'RichTextEditor';

export default RichTextEditor;
