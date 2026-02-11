import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/authContext';
import { getCustomer, getCities, deleteCustomer, getBills } from '../api/data';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const [customer, setCustomer] = useState(null);
  const [cities, setCities] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getCustomer(id, token),
      getCities(token),
      getBills(id, token),
    ])
      .then(([cust, cityList, billList]) => {
        if (!cancelled) {
          setCustomer(cust);
          setCities(cityList);
          setBills(billList || []);
        }
      })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, token]);

  const cityName = customer && cities.find((c) => c.id === customer.cityId)?.name;

  const handleDelete = () => {
    if (!window.confirm('Delete this customer?')) return;
    deleteCustomer(id, token)
      .then(() => navigate('/'))
      .catch((e) => setError(e.message));
  };

  if (loading) return <p className="text-muted">Loading…</p>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!customer) return <div className="alert alert-warning">Customer not found.</div>;

  const customerName = `${customer.name} ${customer.surname}`.trim() || `Customer #${id}`;
  const breadcrumbs = [
    { label: 'Customers', to: '/' },
    { label: customerName, to: null },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbs} />
      <header className="page-header">
        <h1 className="page-title">Customer</h1>
      </header>

      <div className="content-card">
        <dl className="app-dl">
          <dt>Name</dt>
          <dd>{customer.name}</dd>
          <dt>Surname</dt>
          <dd>{customer.surname}</dd>
          <dt>Email</dt>
          <dd>{customer.email}</dd>
          <dt>Telephone</dt>
          <dd>{customer.telephone}</dd>
          <dt>City</dt>
          <dd>{cityName ?? customer.cityId}</dd>
        </dl>
        <div className="action-bar">
          <Link className="btn btn-primary" to={`/customers/${id}/edit`}>Edit</Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete</button>
          <Link className="btn btn-outline-secondary" to="/">Back to list</Link>
        </div>
      </div>

      <h2 className="page-title" style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>Bills</h2>
      <div className="content-card">
        <div className="action-bar">
          <Link className="btn btn-sm btn-success" to={`/bills/new?customerId=${id}`} state={{ customerName, customerId: id }}>Add Bill</Link>
        </div>
        <div className="app-table-wrap">
          <table className="app-table">
            <thead>
              <tr>
                <th>Bill #</th>
                <th>Date</th>
                <th>Comment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.length === 0 ? (
                <tr><td colSpan={4} className="text-muted">No bills.</td></tr>
              ) : (
                bills.map((b) => (
                  <tr key={b.id}>
                    <td>{b.billNumber}</td>
                    <td>{b.date}</td>
                    <td>{b.comment ?? '-'}</td>
                    <td><Link className="btn btn-sm btn-outline-primary" to={`/bills/${b.id}`}>View</Link></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
