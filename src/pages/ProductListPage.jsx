import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

const LIMIT = 10;

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const q = (searchParams.get('q') || '').trim();
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const rawPage = Number(searchParams.get('page') || 1);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchText, setSearchText] = useState(q);
  const [categories, setCategories] = useState([]);
  const [toast, setToast] = useState(location.state?.toast || null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const {
    data: products,
    setData: setProducts,
    total,
    setTotal,
    loading,
    error,
    reload,
  } = useProductSearch({ q, category, status, page, limit: LIMIT });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const updateParams = useCallback(
    (overrides, { replace = false } = {}) => {
      const next = {
        q,
        category,
        status,
        page,
        ...overrides,
      };
      const params = new URLSearchParams();
      if (next.q) params.set('q', next.q);
      if (next.category) params.set('category', next.category);
      if (next.status) params.set('status', next.status);
      if (next.page > 1) params.set('page', String(next.page));
      setSearchParams(params, { replace });
    },
    [q, category, status, page, setSearchParams],
  );

  // Tải danh sách danh mục cho bộ lọc và bảng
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

  // Đồng bộ ô tìm kiếm khi URL thay đổi (Back/Forward hoặc mở thẳng URL)
  useEffect(() => {
    setSearchText(q);
  }, [q]);

  // Debounce 400 ms khi người dùng gõ vào ô tìm kiếm
  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed === q) return;
    const timer = setTimeout(() => {
      updateParams({ q: trimmed, page: 1 });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText, q, updateParams]);

  // Chuẩn hoá trang nếu URL có page không hợp lệ hoặc vượt quá tổng số trang
  useEffect(() => {
    if (!loading && !error && total > 0 && page > totalPages) {
      updateParams({ page: totalPages }, { replace: true });
    }
  }, [loading, error, total, page, totalPages, updateParams]);

  async function handleConfirmDelete() {
    if (!confirmTarget) return;
    const target = confirmTarget;
    setDeletingId(target.id);
    setDeleteError(null);
    try {
      await api.delete(`/products/${target.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== target.id));
      setTotal((prev) => Math.max(0, prev - 1));
      setConfirmTarget(null);
      setToast('Đã xoá sản phẩm');
    } catch (err) {
      setConfirmTarget(null);
      setDeleteError(err.response?.data?.message || 'Không thể xoá sản phẩm');
    } finally {
      setDeletingId(null);
    }
  }

  const displayError = error || deleteError;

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

      <div className="filters">
        <input
          type="text"
          className="filter-input"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select
          className="filter-select"
          data-testid="category-filter"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
        >
          <option value="">Tất cả</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          className="filter-select"
          data-testid="status-filter"
          value={status}
          onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {toast && (
        <div className="alert alert-ok" data-testid="toast" role="status">
          <span>{toast}</span>
          <button type="button" className="btn-sm" onClick={() => setToast(null)}>
            ×
          </button>
        </div>
      )}

      {displayError && (
        <div className="alert alert-err" data-testid="error-message" role="alert">
          <span>{displayError}</span>
          <button
            type="button"
            className="btn-sm"
            data-testid="retry-button"
            onClick={() => {
              setDeleteError(null);
              reload();
            }}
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
        !error && (
          <>
            <ProductTable
              products={products}
              categories={categories}
              onEdit={(p) => navigate(`/products/${p.id}/edit`)}
              onDelete={(p) => setConfirmTarget(p)}
              deletingId={deletingId}
            />

            <div className="pagination">
              <button
                type="button"
                className="btn-sm"
                data-testid="page-prev"
                disabled={page <= 1}
                onClick={() => updateParams({ page: page - 1 })}
              >
                Trước
              </button>
              <span data-testid="page-current">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                className="btn-sm"
                data-testid="page-next"
                disabled={page >= totalPages}
                onClick={() => updateParams({ page: page + 1 })}
              >
                Sau
              </button>
            </div>
          </>
        )
      )}

      {confirmTarget && (
        <div className="modal-bg" data-testid="confirm-dialog" role="dialog" aria-modal="true">
          <div className="modal">
            <h3>Xác nhận xoá</h3>
            <p>
              Bạn có chắc chắn muốn xoá <strong>{confirmTarget.name}</strong> ({confirmTarget.sku})?
            </p>
            <div className="form-actions">
              <button
                type="button"
                className="btn"
                data-testid="confirm-no"
                onClick={() => setConfirmTarget(null)}
                disabled={deletingId !== null}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="btn btn-primary"
                data-testid="confirm-yes"
                onClick={handleConfirmDelete}
                disabled={deletingId !== null}
              >
                {deletingId !== null ? 'Đang xoá...' : 'Xoá'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
