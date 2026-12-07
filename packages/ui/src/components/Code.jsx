export function Code({ children, className, ...props }) {
  return (
    <code {...props} className={className}>
      {children}
    </code>
  );
}
