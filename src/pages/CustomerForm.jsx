import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/authContext';
import { getCustomer, getCities, createCustomer, updateCustomer } from '../api/data';
import { generateGuid } from '../utils/guid.js';
import { validateEmail, validateTelephone } from '../utils/validation.js';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function CustomerForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const [cities, setCities] = useState([]);
  const [form, setForm] = useState({ name: '', surname: '', email: '', telephone: '', cityId: '' });
  const [fieldErrors, setFieldErrors] = useState({ email: null, telephone: null });
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    getCities(token).then(setCities).catch((e) => setError(e.message));
  }, [token]);

  useEffect(() => {
    if (!id) return;
    getCustomer(id, token)
      .then((c) => setForm({
        name: c.name ?? '',
        surname: c.surname ?? '',
        email: c.email ?? '',
        telephone: c.telephone ?? '',
        cityId: c.cityId ?? '',
      }))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === 'cityId' ? (value ? Number(value) : '') : value }));
    if (name === 'email') setFieldErrors((e) => ({ ...e, email: validateEmail(value) }));
    if (name === 'telephone') setFieldErrors((e) => ({ ...e, telephone: validateTelephone(value) }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (name === 'email') setFieldErrors((e) => ({ ...e, email: validateEmail(value) }));
    if (name === 'telephone') setFieldErrors((e) => ({ ...e, telephone: validateTelephone(value) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const emailErr = validateEmail(form.email);
    const telErr = validateTelephone(form.telephone);
    setFieldErrors({ email: emailErr, telephone: telErr });
    if (emailErr || telErr) return;
    setSaving(true);
    setError(null);
    const payload = {
      name: form.name,
      surname: form.surname,
      email: form.email,
      telephone: form.telephone,
      cityId: form.cityId ? Number(form.cityId) : null,
    };
    if (isEdit) {
      updateCustomer(id, { ...payload, id: Number(id) }, token)
        .then(() => navigate(`/customers/${id}`))
        .catch((e) => { setError(e.message); setSaving(false); });
    } else {
      payload.guid = generateGuid();
      createCustomer(payload, token)
        .then((created) => navigate(`/customers/${created.id}`))
        .catch((e) => { setError(e.message); setSaving(false); });
    }
  };

  if (loading) return <p className="text-muted">Loading…</p>;

  const breadcrumbs = [
    { label: 'Customers', to: '/' },
    { label: isEdit ? 'Edit' : 'Add customer', to: null },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbs} />
      <header className="page-header">
        <h1 className="page-title">{isEdit ? 'Edit Customer' : 'Add Customer'}</h1>
      </header>
      <div className="content-card">
        {error && <div className="alert alert-danger mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input type="text" className="form-control" name="name" value={form.name} onChange={handleChange} placeholder="First name" required />
          </div>
          <div className="mb-3">
            <label className="form-label">Surname</label>
            <input type="text" className="form-control" name="surname" value={form.surname} onChange={handleChange} placeholder="Last name" required />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`} name="email" value={form.email} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. name@example.com" required />
            {fieldErrors.email && <div className="invalid-feedback d-block">{fieldErrors.email}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Telephone</label>
            <input type="text" className={`form-control ${fieldErrors.telephone ? 'is-invalid' : ''}`} name="telephone" value={form.telephone} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. +1 234 567 890" />
            {fieldErrors.telephone && <div className="invalid-feedback d-block">{fieldErrors.telephone}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">City</label>
            <select className="form-select" name="cityId" value={form.cityId} onChange={handleChange}>
              <option value="">— Select city —</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="action-bar mt-3">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update' : 'Create'}
            </button>
            <Link className="btn btn-outline-secondary" to={isEdit ? `/customers/${id}` : '/'}>Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
