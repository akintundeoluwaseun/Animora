/** A rounded surface. Becomes a tappable block when rendered `as="a"`/Link/button. tone: 'video' | 'flyer'. */
export default function Card({ as: As = 'div', tone, className = '', children, ...rest }) {
  return <As className={`m-card ${className}`} data-tone={tone} {...rest}>{children}</As>;
}
