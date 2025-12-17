export default function Panel({
  title,
  subtitle = null,
  right = null,
  children,
  className = ""
}) {
  return (
    <div className={`card fade-in ${className}`}>
      <div className="panel-header">
        <div>
          {title && <h3>{title}</h3>}
          {subtitle && <div className="panel-subtitle">{subtitle}</div>}
        </div>

        {right}
      </div>

      <div className="card-content">{children}</div>
    </div>
  );
}
