import { categoryNames } from '../data/sample.js';

export function formatPrice(price) {
  const num = Number(price);
  if (Number.isNaN(num)) return '0 ₫';
  return `${num.toLocaleString('vi-VN')} ₫`;
}

export function getCategoryName(categoryId, categoriesList = []) {
  const found = categoriesList.find((c) => c.id === categoryId);
  if (found) return found.name;
  return categoryNames[categoryId] || categoryId || '—';
}

export function getStatusLabel(status) {
  return status === 'active' ? 'Đang bán' : 'Ngừng bán';
}
