import React from 'react';
import ProductRow from './ProductRow.jsx';

export default function ProductTable({
  products = [],
  categories = [],
  onEdit,
  onDelete,
  deletingId = null,
}) {
  return (
    <div className="card">
      <table className="table">
        <thead>
          <tr>
            <th>Tên</th>
            <th>SKU</th>
            <th>Danh mục</th>
            <th>Giá</th>
            <th>Tồn kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              categories={categories}
              onEdit={onEdit}
              onDelete={onDelete}
              deleting={deletingId === product.id}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
