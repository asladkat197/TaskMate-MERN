import { toClassName } from '../utils/constants';

/** Coloured label for a priority ("High") or a status ("In Progress"). */
export default function Badge({ kind, value }) {
  return <span className={`badge badge-${kind}-${toClassName(value)}`}>{value}</span>;
}
