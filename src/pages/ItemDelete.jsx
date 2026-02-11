import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/authContext';
import { getItem, deleteItem, getProducts } from '../api/data';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function ItemDelete() {
  const { id, billId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useContext(AuthContext);
  const [item, setItem] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([getItem(id, token), getProducts(token)])
      .then(([i, p]) => {
        setItem(i);
        setProducts(p);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, token]);

  const productName = item && products.find((p) => p.id === item.productId)?.name;

  const handleConfirm = () => {
    deleteItem(id, token)
      .then(() => navigate(`/bills/${billId}`))
      .catch((e) => setError(e.message));
  };

  if (loading) return <p className="text-muted">Loading…</p>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!item) return <div className="alert alert-warning">Item not found.</div>;

  const billLabel = location.state?.billNumber ? `Bill #${location.state.billNumber}` : `Bill #${billId}`;
  const breadcrumbs = [
    { label: 'Customers', to: '/' },
    { label: billLabel, to: `/bills/${billId}` },
    { label: 'Delete item', to: null },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbs} />
      <header className="page-header">
        <h1 className="page-title">Delete Item</h1>
      </header>
      <div className="content-card">
        <p className="mb-3">Delete item: <strong>{productName}</strong> (Qty: {item.quantity}, Price: {item.totalPrice})?</p>
        <div className="action-bar">
          <button type="button" className="btn btn-danger" onClick={handleConfirm}>Delete</button>
          <Link className="btn btn-outline-secondary" to={`/bills/${billId}`}>Cancel</Link>
        </div>
      </div>
    </div>
  );
}
