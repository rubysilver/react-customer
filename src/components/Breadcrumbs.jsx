import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

export function Breadcrumbs({ items }) {
  if (!items || items.length === 0) return null;
  const validItems = items.filter((item) => item && String(item.label).trim() !== '');
  if (validItems.length === 0) return null;
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb-nav mb-2">
      <ol className="breadcrumb-list">
        {validItems.map((item, i) => (
          <li key={i} className="breadcrumb-item">
            {item.to != null && item.to !== '' ? (
              <Link to={item.to} className="breadcrumb-link">{item.label}</Link>
            ) : (
              <span className="breadcrumb-current" aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

Breadcrumbs.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      to: PropTypes.oneOfType([PropTypes.string, PropTypes.oneOf([null])]),
    })
  ).isRequired,
};
