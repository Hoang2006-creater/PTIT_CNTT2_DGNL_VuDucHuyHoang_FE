import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';

export default function ProductFormPage() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/categories')
      .then((res) => {
        if (!cancelled && Array.isArray(res.data)) setCategories(res.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(payload) {
    if (submitting) return;
    setSubmitting(true);
    setServerError(null);
    try {
      await api.post('/products', payload);
      navigate('/products', { state: { toast: 'Đã thêm sản phẩm' } });
    } catch (err) {
      const data = err.response?.data;
      setServerError({
        message: data?.message || 'Đã xảy ra lỗi khi lưu sản phẩm',
        field: data?.field || null,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="toolbar">
        <h1>Thêm sản phẩm</h1>
        <button type="button" className="btn" onClick={() => navigate('/products')}>
          Quay lại
        </button>
      </div>

      <div className="card card-pad">
        <ProductForm
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/products')}
          submitting={submitting}
          serverError={serverError}
          submitLabel="Lưu"
        />
      </div>
    </section>
  );
}
