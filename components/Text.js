// Renders plain text with blank lines as paragraph breaks.
export default function Text({ children, className }) {
  if (!children) return null;
  return String(children)
    .split(/\n\s*\n/)
    .map((p, i) => (
      <p key={i} className={className}>
        {p}
      </p>
    ));
}
