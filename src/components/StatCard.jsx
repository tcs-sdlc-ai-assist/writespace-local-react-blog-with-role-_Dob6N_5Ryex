import PropTypes from 'prop-types';

/**
 * Admin dashboard stat tile component.
 * Displays a label, value, and icon with configurable background color.
 * Used for total posts, total users, admin count, and user count stats.
 * @param {object} props
 * @param {string} props.label - The stat label text (e.g., "Total Posts").
 * @param {number|string} props.value - The stat value to display.
 * @param {React.ReactNode} props.icon - The icon element to render.
 * @param {string} [props.bgClass] - Tailwind background color class for the icon container. Defaults to 'bg-primary-100'.
 * @param {string} [props.iconColorClass] - Tailwind text color class for the icon. Defaults to 'text-primary-600'.
 * @param {string} [props.className] - Additional CSS classes for the card container.
 * @returns {JSX.Element} The rendered stat card.
 */
function StatCard({ label, value, icon, bgClass = 'bg-primary-100', iconColorClass = 'text-primary-600', className = '' }) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-surface-200 p-5 flex items-center space-x-4 ${className}`}>
      <div className={`${bgClass} ${iconColorClass} w-12 h-12 rounded-lg flex items-center justify-center shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-surface-500">{label}</p>
        <p className="text-2xl font-bold text-surface-900">{value}</p>
      </div>
    </div>
  );
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  icon: PropTypes.node.isRequired,
  bgClass: PropTypes.string,
  iconColorClass: PropTypes.string,
  className: PropTypes.string,
};

export default StatCard;