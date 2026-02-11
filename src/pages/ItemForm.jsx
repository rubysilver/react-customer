import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/authContext';
import { getItem, getProducts, createItem, updateItem } from '../api/data';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function ItemForm() {
  const { id, billId } = useParams();
  const location = useLocation();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ billId: billId || '', productId: '', quantity: '', totalPrice: '' });
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const effectiveBillId = isEdit ? form.billId : (billId || form.billId);

  useEffect(() => {
    getProducts(token).then(setProducts).catch((e) => setError(e.message));
  }, [token]);

  useEffect(() => {
    if (!id) return;
    getItem(id, token)
      .then((item) =>
        setForm({
          billId: item.billId ?? billId,
          productId: item.productId ?? '',
          quantity: item.quantity ?? '',
          totalPrice: item.totalPrice ?? '',
        })
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, billId, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const numFields = ['productId', 'quantity', 'totalPrice'];
    setForm((f) => ({
      ...f,
      [name]: numFields.includes(name) ? (value === '' ? '' : Number(value)) : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      billId: Number(effectiveBillId),
      productId: Number(form.productId),
      quantity: Number(form.quantity),
      totalPrice: Number(form.totalPrice),
    };
    if (isEdit) {
      updateItem(id, { ...payload, id: Number(id) }, token)
        .then(() => navigate(`/bills/${effectiveBillId}`))
        .catch((e) => { setError(e.message); setSaving(false); });
    } else {
      createItem(payload, token)
        .then(() => navigate(`/bills/${effectiveBillId}`))
        .catch((e) => { setError(e.message); setSaving(false); });
    }
  };

  if (loading) return <p className="text-muted">Loading…</p>;

  const billLabel = location.state?.billNumber ? `Bill #${location.state.billNumber}` : `Bill #${billId}`;
  const customerName = location.state?.customerName;
  const customerId = location.state?.customerId;
  const breadcrumbs = [
    { label: 'Customers', to: '/' },
    ...(customerName && customerId ? [{ label: customerName, to: `/customers/${customerId}` }] : []),
    { label: billLabel, to: `/bills/${billId}` },
    { label: isEdit ? 'Edit item' : 'Add item', to: null },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbs} />
      <header className="page-header">
        <h1 className="page-title">{isEdit ? 'Edit Item' : 'Add Item'}</h1>
      </header>
      <div className="content-card">
        {error && <div className="alert alert-danger mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Bill ID</label>
<input type="text" className="form-control" value={effectiveBillId} readOnly placeholder="Bill ID" />
        </div>
        <div className="mb-3">
          <label className="form-label">Product</label>
          <select className="form-select" name="productId" value={form.productId} onChange={handleChange} required>
            <option value="">— Select product —</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.productNumber})</option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label">Quantity</label>
<input type="number" min="1" className="form-control" name="quantity" value={form.quantity} onChange={handleChange} placeholder="e.g. 2" required />
        </div>
        <div className="mb-3">
          <label className="form-label">Total price</label>
          <input type="number" step="0.01" min="0" className="form-control" name="totalPrice" value={form.totalPrice} onChange={handleChange} placeholder="e.g. 29.99" required />
          </div>
          <div className="action-bar mt-3">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update' : 'Create'}
            </button>
            <Link className="btn btn-outline-secondary" to={`/bills/${effectiveBillId}`}>Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
