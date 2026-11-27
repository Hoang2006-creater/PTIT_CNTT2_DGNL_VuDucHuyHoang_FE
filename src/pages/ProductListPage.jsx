import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(location.state?.toast || null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products', { params: { page: 1, limit: 10 } }),
        api.get('/categories').catch(() => ({ data: [] })),
      ]);
      setProducts(prodRes.data.data || []);
      if (Array.isArray(catRes.data)) setCategories(catRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <section>
      <div className="toolbar">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {toast && (
        <div className="alert alert-ok" data-testid="toast" role="status">
          <span>{toast}</span>
          <button type="button" className="btn-sm" onClick={() => setToast(null)}>
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="alert alert-err" data-testid="error-message" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn-sm"
            data-testid="retry-button"
            onClick={loadData}
          >
            Thử lại
          </button>
        </div>
      )}

      {loading ? (
        <p className="empty" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </p>
      ) : products.length === 0 && !error ? (
        <p className="empty" data-testid="empty-state">
          Không có sản phẩm nào.
        </p>
      ) : (
        !error && <ProductTable products={products} categories={categories} />
      )}
    </section>
  );
}
