import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/authContext';
import { getCustomers, getCities } from '../api/data';
import { Breadcrumbs } from '../components/Breadcrumbs';

const PAGE_SIZES = [10, 20, 50];
const SORT_FIELDS = [
  { key: 'name', label: 'Name' },
  { key: 'surname', label: 'Surname' },
  { key: 'email', label: 'Email' },
  { key: 'telephone', label: 'Phone' },
  { key: 'cityId', label: 'City' },
];

export function CustomerList() {
  const { token } = useContext(AuthContext);
  const [cities, setCities] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sort, setSort] = useState('name');
  const [order, setOrder] = useState('asc');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [cityId, setCityId] = useState('');
  const [listState, setListState] = useState({ data: [], totalCount: 0, params: null });
  const [error, setError] = useState(null);

  const currentParams = useMemo(
    () => ({
      page,
      limit,
      sort,
      order,
      search: search.trim(),
      cityId,
    }),
    [page, limit, sort, order, search, cityId]
  );

  const paramsMatch = (a, b) =>
    a && b &&
    a.page === b.page &&
    a.limit === b.limit &&
    a.sort === b.sort &&
    a.order === b.order &&
    a.search === b.search &&
    a.cityId === b.cityId;

  const loading = listState.params === null || !paramsMatch(listState.params, currentParams);
  const customers = listState.data;
  const totalCount = listState.totalCount;

  const cityMap = useMemo(() => {
    const map = {};
    cities.forEach((c) => (map[c.id] = c.name));
    return map;
  }, [cities]);

  useEffect(() => {
    let cancelled = false;
    getCities(token)
      .then((data) => { if (!cancelled) setCities(data); })
      .catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [token]);

  useEffect(() => {
    let cancelled = false;
    const params = { page, limit, sort, order, search: search.trim(), cityId };
    const apiParams = { page, limit, sort, order };
    if (params.search) apiParams.q = params.search;
    if (params.cityId) apiParams.cityId = params.cityId;
    getCustomers(apiParams, token)
      .then(({ data, totalCount: total }) => {
        if (!cancelled) {
          setListState({
            data,
            totalCount: total !== undefined ? total : data.length,
            params,
          });
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.message);
          setListState((prev) => ({ ...prev, params }));
        }
      });
    return () => { cancelled = true; };
  }, [page, limit, sort, order, search, cityId, token]);

  const totalPages = Math.ceil(totalCount / limit) || 1;
  const handleSort = (field) => {
    setSort(field);
    setOrder((o) => (sort === field && o === 'asc' ? 'desc' : 'asc'));
    setPage(1);
  };
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const breadcrumbs = [{ label: 'Customers', to: null }];

  return (
    <div>
      <Breadcrumbs items={breadcrumbs} />
      <header className="page-header">
        <h1 className="page-title">Customers</h1>
      </header>

      <div className="content-card d-flex flex-wrap align-items-center gap-3">
        <form className="d-flex flex-wrap align-items-center gap-2" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            className="form-control"
            placeholder="Search by name, email..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={{ minWidth: '200px' }}
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
        <div className="d-flex align-items-center gap-2">
          <label className="mb-0 text-muted small">City</label>
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto', minWidth: '140px' }}
            value={cityId}
            onChange={(e) => { setCityId(e.target.value); setPage(1); }}
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="d-flex align-items-center gap-2">
          <label className="mb-0 text-muted small">Show</label>
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={limit}
            onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && listState.data.length === 0 && <p className="text-muted">Loading…</p>}

      {(!loading || listState.data.length > 0) && !error && (
        <>
          {loading && listState.data.length > 0 && (
            <p className="text-muted small mb-2">Updating…</p>
          )}
          <div className="app-table-wrap">
            <table className="app-table">
              <thead>
                <tr>
                  {SORT_FIELDS.map(({ key, label }) => (
                    <th key={key}>
                      <button type="button" className="sort-btn" onClick={() => handleSort(key)}>
                        {label} {sort === key && (order === 'asc' ? '↑' : '↓')}
                      </button>
                    </th>
                  ))}
                  {token && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{c.surname}</td>
                    <td>{c.email}</td>
                    <td>{c.telephone}</td>
                    <td>{cityMap[c.cityId] ?? c.cityId}</td>
                    {token && (
                      <td>
                        <Link className="btn btn-sm btn-outline-primary me-1" to={`/customers/${c.id}`}>View</Link>
                        <Link className="btn btn-sm btn-outline-secondary" to={`/customers/${c.id}/edit`}>Edit</Link>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="app-pagination">
            <span className="text-muted small">
              {(page - 1) * limit + 1}–{Math.min(page * limit, totalCount)} of {totalCount}
            </span>
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
                <button type="button" className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>Previous</button>
              </li>
              <li className="page-item disabled">
                <span className="page-link">{`Page ${page} of ${totalPages}`}</span>
              </li>
              <li className={`page-item ${page >= totalPages ? 'disabled' : ''}`}>
                <button type="button" className="page-link" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>Next</button>
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
