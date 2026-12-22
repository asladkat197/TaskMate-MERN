import { AlertIcon } from './Icons';

/** Inline error panel with a retry button, shown when data could not be loaded. */
export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-panel" role="alert">
      <AlertIcon />
      <div>
        <strong>Something went wrong</strong>
        <p>{message}</p>
      </div>
      <button className="btn btn-secondary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
