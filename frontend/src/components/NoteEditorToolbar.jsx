// NoteEditorToolbar.jsx - Font style controls for notes.
const NoteEditorToolbar = ({ fontSize, fontColor, onChange }) => {
  return (
    <div className="toolbar">
      <label className="form-field">
        Font size
        <input
          type="number"
          min="12"
          max="32"
          value={fontSize}
          onChange={(event) => onChange('fontSize', event.target.value)}
        />
      </label>
      <label className="form-field">
        Font color
        <input
          type="color"
          value={fontColor}
          onChange={(event) => onChange('fontColor', event.target.value)}
        />
      </label>
    </div>
  );
};

export default NoteEditorToolbar;
