import PropTypes from 'prop-types';

/**
 * Returns the avatar configuration based on user role.
 * @param {string} role - The user role ('admin' or 'user').
 * @returns {{ emoji: string, bgClass: string }} The avatar configuration.
 */
export function getAvatar(role) {
  if (role === 'admin') {
    return { emoji: '👑', bgClass: 'bg-violet-500' };
  }
  return { emoji: '📖', bgClass: 'bg-indigo-500' };
}

/**
 * Reusable avatar component with role-distinct visuals.
 * Displays a crown emoji with violet background for admin role,
 * and a book emoji with indigo background for user role.
 * @param {object} props
 * @param {string} props.role - The user role ('admin' or 'user').
 * @param {string} [props.size] - Size variant: 'sm', 'md', or 'lg'. Defaults to 'md'.
 * @param {string} [props.className] - Additional CSS classes.
 * @returns {JSX.Element} The rendered avatar.
 */
function Avatar({ role = 'user', size = 'md', className = '' }) {
  const { emoji, bgClass } = getAvatar(role);

  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-14 h-14 text-xl',
  };

  const sizeClass = sizeClasses[size] || sizeClasses.md;

  return (
    <div
      className={`${bgClass} ${sizeClass} rounded-full flex items-center justify-center text-white select-none shrink-0 ${className}`}
      role="img"
      aria-label={role === 'admin' ? 'Admin avatar' : 'User avatar'}
    >
      <span>{emoji}</span>
    </div>
  );
}

Avatar.propTypes = {
  role: PropTypes.oneOf(['admin', 'user']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};

export default Avatar;