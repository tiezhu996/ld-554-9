import { request } from '@/utils/request';

export function fetchTransactions(params = {}) {
  return request.get('/transactions', { params });
}

export function createTransaction(data: Record<string, unknown>) {
  return request.post('/transactions', data);
}

export function exportProfit(params = {}) {
  return request.get('/transactions/export/profit', {
    params,
    responseType: 'blob'
  });
}
