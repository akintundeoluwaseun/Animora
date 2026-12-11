import { Spinner } from '../components/ui.jsx';

/** Thumb-sized button (min 48px). `as` lets it be a link: <Button as={Link} to="/x">. */
export default function Button({ as: As = 'button', variant = 'primary', size = 'md', full = false, loading = false, className = '', children, disabled, ...rest }) {
  const props = As === 'button' ? { type: rest.type || 'button', disabled: disabled || loading } : {};
  return (
    <As className={`m-btn ${className}`} data-variant={variant} data-size={size} data-full={full || undefined} aria-busy={loading || undefined} {...props} {...rest}>
      {loading && <Spinner className="size-4" />}
      {children}
    </As>
  );
}
