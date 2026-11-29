// Renders plain text with blank lines as paragraph breaks.
// `tina` is the data-tina-field value that makes the text click-to-edit in /admin.
export default function Text({ children, className, tina }) {
  if (!children) return null;
  return String(children)
    .split(/\n\s*\n/)
    .map((p, i) => (
      <p key={i} className={className} data-tina-field={tina || undefined}>
        {p}
      </p>
    ));
}
