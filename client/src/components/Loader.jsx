/** Spinner with a short text, used while data is loading. */
export default function Loader({ text = 'Loading…' }) {
  return (
    <div className="loader" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
