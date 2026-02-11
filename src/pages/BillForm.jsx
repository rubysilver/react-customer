import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/authContext';
import { getBill, getSellers, getCreditCards, getBills, createBill, updateBill } from '../api/data';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function BillForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const customerIdParam = searchParams.get('customerId');
  const isEdit = !!id;
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const [sellers, setSellers] = useState([]);
  const [creditCards, setCreditCards] = useState([]);
  const [customerBillsState, setCustomerBillsState] = useState({ cid: null, bills: [] });
  const [form, setForm] = useState({
    date: '',
    billNumber: '',
    customerId: customerIdParam || '',
    sellerId: '',
    creditCardId: '',
    comment: '',
  });
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([getSellers(token), getCreditCards(token)])
      .then(([s, c]) => {
        setSellers(s);
        setCreditCards(c);
      })
      .catch((e) => setError(e.message));
  }, [token]);

  const effectiveCustomerId = isEdit ? form.customerId : (customerIdParam || form.customerId);
  const cid = effectiveCustomerId ? Number(effectiveCustomerId) : null;

  useEffect(() => {
    if (!cid) return;
    getBills(cid, token)
      .then((bills) => setCustomerBillsState({ cid, bills: bills || [] }))
      .catch(() => setCustomerBillsState({ cid, bills: [] }));
  }, [cid, token]);

  const effectiveCustomerBills = customerBillsState.cid === cid ? customerBillsState.bills : [];

  const customerCreditCards = useMemo(() => {
    const usedIds = new Set(
      effectiveCustomerBills
        .map((b) => b.creditCardId)
        .filter((bid) => bid != null)
    );
    const currentId = form.creditCardId ? Number(form.creditCardId) : null;
    if (currentId && !usedIds.has(currentId)) usedIds.add(currentId);
    return creditCards.filter((c) => usedIds.has(c.id));
  }, [creditCards, effectiveCustomerBills, form.creditCardId]);

  useEffect(() => {
    if (!id) return;
    getBill(id, token)
      .then((b) => {
        setForm({
          date: b.date ?? '',
          billNumber: b.billNumber ?? '',
          customerId: b.customerId ?? '',
          sellerId: b.sellerId ?? '',
          creditCardId: b.creditCardId ?? '',
          comment: b.comment ?? '',
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, customerIdParam, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const numFields = ['customerId', 'sellerId', 'creditCardId'];
    setForm((f) => ({
      ...f,
      [name]: numFields.includes(name) ? (value ? Number(value) : '') : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      date: form.date,
      billNumber: form.billNumber,
      customerId: effectiveCustomerId ? Number(effectiveCustomerId) : null,
      sellerId: form.sellerId ? Number(form.sellerId) : null,
      creditCardId: form.creditCardId ? Number(form.creditCardId) : null,
      comment: form.comment,
    };
    if (isEdit) {
      updateBill(id, { ...payload, id: Number(id) }, token)
        .then(() => navigate(`/bills/${id}`))
        .catch((e) => { setError(e.message); setSaving(false); });
    } else {
      createBill(payload, token)
        .then((created) => navigate(`/bills/${created.id}`))
        .catch((e) => { setError(e.message); setSaving(false); });
    }
  };

  if (loading) return <p className="text-muted">Loading…</p>;

  const backUrl = effectiveCustomerId ? `/customers/${effectiveCustomerId}` : '/';
  const customerName = location.state?.customerName || (effectiveCustomerId ? `Customer #${effectiveCustomerId}` : null);
  const breadcrumbs = [
    { label: 'Customers', to: '/' },
    ...(customerName ? [{ label: customerName, to: effectiveCustomerId ? `/customers/${effectiveCustomerId}` : null }] : []),
    { label: isEdit ? `Edit Bill #${id}` : 'New bill', to: null },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbs} />
      <header className="page-header">
        <h1 className="page-title">{isEdit ? 'Edit Bill' : 'Add Bill'}</h1>
      </header>
      <div className="content-card">
        {error && <div className="alert alert-danger mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Customer ID</label>
            <input type="number" className="form-control" name="customerId" value={effectiveCustomerId} onChange={handleChange} readOnly={!!customerIdParam} placeholder="Customer ID" />
          </div>
          <div className="mb-3">
            <label className="form-label">Date</label>
            <input type="date" className="form-control" name="date" value={form.date} onChange={handleChange} placeholder="YYYY-MM-DD" required />
          </div>
          <div className="mb-3">
            <label className="form-label">Bill number</label>
            <input type="text" className="form-control" name="billNumber" value={form.billNumber} onChange={handleChange} placeholder="e.g. AB12345678" required />
          </div>
          <div className="mb-3">
            <label className="form-label">Seller</label>
            <select className="form-select" name="sellerId" value={form.sellerId} onChange={handleChange}>
              <option value="">— Select seller —</option>
              {sellers.map((s) => (
                <option key={s.id} value={s.id}>{s.name} {s.surname}</option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label">Credit card</label>
            <select className="form-select" name="creditCardId" value={form.creditCardId} onChange={handleChange}>
              <option value="">— Select credit card —</option>
              {customerCreditCards.map((c) => (
                <option key={c.id} value={c.id}>{c.type} ****{(c.cardNumber || '').slice(-4)}</option>
              ))}
            </select>
            {effectiveCustomerId && customerCreditCards.length === 0 && (
              <small className="text-muted">No credit card on file for this customer.</small>
            )}
          </div>
          <div className="mb-3">
            <label className="form-label">Comment</label>
            <textarea className="form-control" name="comment" value={form.comment} onChange={handleChange} rows={2} placeholder="Optional note" />
          </div>
          <div className="action-bar mt-3">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update' : 'Create'}
            </button>
            <Link className="btn btn-outline-secondary" to={isEdit ? `/bills/${id}` : backUrl}>Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
