import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { CustomerList } from './pages/CustomerList';
import { CustomerDetail } from './pages/CustomerDetail';
import { CustomerForm } from './pages/CustomerForm';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { BillDetail } from './pages/BillDetail';
import { BillForm } from './pages/BillForm';
import { ItemForm } from './pages/ItemForm';
import { ItemDelete } from './pages/ItemDelete';
import { Auth401Handler } from './components/Auth401Handler';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Auth401Handler />
        <Layout>
          <Routes>
            <Route path="/" element={<CustomerList />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/customers/new"
              element={
                <ProtectedRoute>
                  <CustomerForm />
                </ProtectedRoute>
              }
            />
            <Route path="/customers/:id" element={<ProtectedRoute><CustomerDetail /></ProtectedRoute>} />
            <Route path="/customers/:id/edit" element={<ProtectedRoute><CustomerForm /></ProtectedRoute>} />
            <Route path="/bills/new" element={<ProtectedRoute><BillForm /></ProtectedRoute>} />
            <Route path="/bills/:id" element={<ProtectedRoute><BillDetail /></ProtectedRoute>} />
            <Route path="/bills/:id/edit" element={<ProtectedRoute><BillForm /></ProtectedRoute>} />
            <Route path="/bills/:billId/items/new" element={<ProtectedRoute><ItemForm /></ProtectedRoute>} />
            <Route path="/bills/:billId/items/:id/edit" element={<ProtectedRoute><ItemForm /></ProtectedRoute>} />
            <Route path="/bills/:billId/items/:id" element={<ProtectedRoute><ItemDelete /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
