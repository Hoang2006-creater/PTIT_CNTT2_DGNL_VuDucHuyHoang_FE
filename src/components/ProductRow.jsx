import React from 'react';
import { formatPrice, getCategoryName, getStatusLabel } from '../utils/format.js';

export default function ProductRow({ product, categories = [] }) {
  const isOut = Number(product.stock) === 0;
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{getCategoryName(product.category, categories)}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {isOut ? <span className="danger">Hết hàng</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`tag ${isActive ? 'tag-active' : 'tag-inactive'}`}
        >
          {getStatusLabel(product.status)}
        </span>
      </td>
      <td data-label="Thao tác"></td>
    </tr>
  );
}
