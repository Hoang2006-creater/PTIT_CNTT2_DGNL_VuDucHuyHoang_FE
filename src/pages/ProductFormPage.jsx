import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [initialValues, setInitialValues] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (isEdit) setLoading(true);
      setLoadError(null);
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories').catch(() => ({ data: [] })),
          isEdit ? api.get(`/products/${id}`) : Promise.resolve(null),
        ]);
        if (cancelled) return;
        if (Array.isArray(catRes.data)) setCategories(catRes.data);
        if (prodRes) setInitialValues(prodRes.data);
      } catch (err) {
        if (!cancelled) {
          if (err.response?.status === 404) {
            setLoadError('Không tìm thấy sản phẩm');
          } else {
            setLoadError(err.response?.data?.message || 'Không thể tải thông tin sản phẩm');
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  async function handleSubmit(payload) {
    if (submitting) return;
    setSubmitting(true);
    setServerError(null);
    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        navigate('/products', { state: { toast: 'Đã cập nhật sản phẩm' } });
      } else {
        await api.post('/products', payload);
        navigate('/products', { state: { toast: 'Đã thêm sản phẩm' } });
      }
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
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <button type="button" className="btn" onClick={() => navigate('/products')}>
          Quay lại
        </button>
      </div>

      {loading && (
        <p className="empty" data-testid="loading">
          Đang tải thông tin sản phẩm...
        </p>
      )}

      {!loading && loadError && (
        <div className="alert alert-err" data-testid="error-message" role="alert">
          <span>{loadError}</span>
          <button type="button" className="btn-sm" onClick={() => navigate('/products')}>
            Quay lại
          </button>
        </div>
      )}

      {!loading && !loadError && (
        <div className="card card-pad">
          <ProductForm
            initialValues={initialValues}
            categories={categories}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/products')}
            submitting={submitting}
            serverError={serverError}
            submitLabel={isEdit ? 'Cập nhật' : 'Lưu'}
          />
        </div>
      )}
    </section>
  );
}
