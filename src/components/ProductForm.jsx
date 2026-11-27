import React, { useEffect, useState } from 'react';

const SKU_RE = /^[A-Z]{3}-\d{4}$/;

const DEFAULT_VALUES = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '0',
  status: 'active',
};

export default function ProductForm({
  initialValues = null,
  categories = [],
  onSubmit,
  onCancel,
  submitting = false,
  serverError = null,
  submitLabel = 'Lưu sản phẩm',
}) {
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setValues({
        name: initialValues.name ?? '',
        sku: initialValues.sku ?? '',
        category: initialValues.category ?? '',
        price: initialValues.price !== undefined ? String(initialValues.price) : '',
        stock: initialValues.stock !== undefined ? String(initialValues.stock) : '0',
        status: initialValues.status ?? 'active',
      });
    }
  }, [initialValues]);

  useEffect(() => {
    if (!serverError) return;
    if (serverError.field) {
      setErrors((prev) => ({ ...prev, [serverError.field]: serverError.message }));
    } else {
      setErrors((prev) => ({ ...prev, _form: serverError.message }));
    }
  }, [serverError]);

  function validate(current) {
    const next = {};
    const name = current.name.trim();
    if (name.length < 3 || name.length > 100) {
      next.name = 'Tên sản phẩm từ 3 đến 100 ký tự';
    }
    if (!SKU_RE.test(current.sku.trim())) {
      next.sku = 'SKU phải có dạng ABC-1234';
    }
    if (!current.category) {
      next.category = 'Vui lòng chọn danh mục';
    }
    const price = Number(current.price);
    if (current.price === '' || Number.isNaN(price) || price <= 0) {
      next.price = 'Giá phải lớn hơn 0';
    }
    const stock = Number(current.stock);
    if (current.stock === '' || !Number.isInteger(stock) || stock < 0) {
      next.stock = 'Tồn kho phải là số nguyên không âm';
    }
    return next;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name] || errors._form) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        delete copy._form;
        return copy;
      });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onSubmit({
      name: values.name.trim(),
      sku: values.sku.trim(),
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status,
    });
  }

  return (
    <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
      {errors._form && (
        <div className="alert alert-err" role="alert">
          {errors._form}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={values.name}
            onChange={handleChange}
            disabled={submitting}
          />
          {errors.name && (
            <span className="field-error" data-testid="field-error-name">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={values.sku}
            onChange={handleChange}
            disabled={submitting}
          />
          {errors.sku && (
            <span className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={values.category}
            onChange={handleChange}
            disabled={submitting}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="field-error" data-testid="field-error-category">
              {errors.category}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={values.status}
            onChange={handleChange}
            disabled={submitting}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá</label>
          <input
            id="price"
            name="price"
            type="number"
            value={values.price}
            onChange={handleChange}
            disabled={submitting}
          />
          {errors.price && (
            <span className="field-error" data-testid="field-error-price">
              {errors.price}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={values.stock}
            onChange={handleChange}
            disabled={submitting}
          />
          {errors.stock && (
            <span className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </span>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel} disabled={submitting}>
          Huỷ
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          data-testid="submit-button"
          disabled={submitting}
        >
          {submitting ? 'Đang lưu...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
