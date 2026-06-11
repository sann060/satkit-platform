// MetricCard.jsx
// Reusable card for Altitude, Inclination, Velocity etc.
// Props: title (string), value (number or string), unit (string)

function MetricCard({ title, value, unit }) {
  return (
    <div className="widget-card">
      <div className="widget-card-title">{title}</div>
      <div className="widget-card-value">
        {value}
        {unit && <span className="widget-card-unit"> {unit}</span>}
      </div>
    </div>
  );
}

export default MetricCard;
