import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteBill, getBill, getCreditCards, getCustomer, getItems, getProducts, getSellers } from "../api/data";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { AuthContext } from "../context/authContext";

export function BillDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const [bill, setBill] = useState(null);
  const [items, setItems] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [sellers, setSellers] = useState([]);
  const [creditCards, setCreditCards] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getBill(id, token)
      .then((b) => {
        if (cancelled) return;
        setBill(b);
        return Promise.all([getItems(b.id, token), b.customerId ? getCustomer(b.customerId, token) : null, getSellers(token), getCreditCards(token), getProducts(token)]);
      })
      .then(([itemList, cust, sellerList, cardList, productList]) => {
        if (cancelled) return;
        setItems(itemList || []);
        setCustomer(cust || null);
        setSellers(sellerList || []);
        setCreditCards(cardList || []);
        setProducts(productList || []);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, token]);

  const sellerName = (sid) => sellers.find((s) => s.id === sid)?.name ?? sid;
  const cardLabel = (cid) => {
    const c = creditCards.find((x) => x.id === cid);
    return c ? `${c.type} ****${(c.cardNumber || "").slice(-4)}` : cid;
  };
  const productName = (pid) => products.find((p) => p.id === pid)?.name ?? pid;

  const handleDelete = () => {
    if (!window.confirm("Delete this bill?")) return;
    deleteBill(id, token)
      .then(() => navigate(bill?.customerId ? `/customers/${bill.customerId}` : "/"))
      .catch((e) => setError(e.message));
  };

  if (loading) return <p className="text-muted">Loading…</p>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!bill) return <div className="alert alert-warning">Bill not found.</div>;

  const customerId = bill.customerId;
  const customerName = customer ? `${customer.name} ${customer.surname}`.trim() : `Customer #${customerId}`;
  const breadcrumbs = [
    { label: "Customers", to: "/" },
    { label: customerName, to: customerId ? `/customers/${customerId}` : null },
    { label: `Bill #${bill.billNumber}`, to: null },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbs} />
      <header className="page-header">
        <h1 className="page-title">Bill #{bill.billNumber}</h1>
      </header>

      <div className="content-card">
        <dl className="app-dl">
          <dt>Date</dt>
          <dd>{bill.date}</dd>
          <dt>Customer</dt>
          <dd>{customer ? `${customer.name} ${customer.surname}` : bill.customerId}</dd>
          <dt>Seller</dt>
          <dd>{sellerName(bill.sellerId)}</dd>
          <dt>Credit card</dt>
          <dd>{cardLabel(bill.creditCardId)}</dd>
          <dt>Comment</dt>
          <dd>{bill.comment ?? "-"}</dd>
        </dl>
        <div className="action-bar">
          <Link className="btn btn-primary" to={`/bills/${id}/edit`}>
            Edit
          </Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            Delete
          </button>
          <Link className="btn btn-outline-secondary" to={customerId ? `/customers/${customerId}` : "/"}>
            Back to customer
          </Link>
          <Link className="btn btn-sm btn-success" to={`/bills/${id}/items/new`} state={{ billNumber: bill.billNumber, customerName, customerId }}>
            Add Item
          </Link>
        </div>
      </div>

      <h2 className="page-title" style={{ fontSize: "1.2rem", marginBottom: "0.75rem" }}>
        Items
      </h2>
      <div className="content-card">
        <div className="app-table-wrap">
          <table className="app-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Total price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-muted">
                    No items.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>{productName(item.productId)}</td>
                    <td>{item.quantity}</td>
                    <td>{item.totalPrice}</td>
                    <td>
                      <Link className="btn btn-sm btn-outline-primary me-1" to={`/bills/${id}/items/${item.id}/edit`} state={{ billNumber: bill.billNumber, customerName, customerId }}>
                        Edit
                      </Link>
                      <Link className="btn btn-sm btn-outline-danger" to={`/bills/${id}/items/${item.id}`} state={{ billNumber: bill.billNumber }}>
                        Delete
                      </Link>
                    </td>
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
