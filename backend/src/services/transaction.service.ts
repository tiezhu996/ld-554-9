import { type WhereOptions, fn, col, Op } from 'sequelize';
import { Transaction, Employee, Store } from '../models/index.js';
import { getPagination } from '../utils/pagination.js';
import { storeScope } from './scope.service.js';
import type { AuthUser } from '../types/request.js';
import { TransactionType } from '../constants/enums.js';
import type { ProfitSummaryRow } from '../utils/excel-export.js';

export async function listTransactions(query: Record<string, unknown>, user?: AuthUser) {
  const { page, pageSize, limit, offset } = getPagination(query);
  const where: WhereOptions = { ...storeScope(user) };
  if (query.type) Object.assign(where, { type: query.type });
  if (query.category) Object.assign(where, { category: query.category });
  if (query.storeId) Object.assign(where, { storeId: query.storeId });
  const { rows, count } = await Transaction.findAndCountAll({
    where,
    limit,
    offset,
    include: [{ model: Employee, as: 'relatedEmployee' }, Store],
    order: [['date', 'DESC']]
  });
  return { list: rows, total: count, page, pageSize };
}

export async function createTransaction(payload: Record<string, unknown>) {
  return Transaction.create(payload as never);
}

export async function updateTransaction(id: number, payload: Record<string, unknown>) {
  const transaction = await Transaction.findByPk(id);
  if (!transaction) throw Object.assign(new Error('财务记录不存在'), { status: 404 });
  return transaction.update(payload);
}

export async function deleteTransaction(id: number) {
  const transaction = await Transaction.findByPk(id);
  if (!transaction) throw Object.assign(new Error('财务记录不存在'), { status: 404 });
  await transaction.destroy();
}

export async function getProfitSummary(query: Record<string, unknown>, user?: AuthUser): Promise<ProfitSummaryRow[]> {
  const where: WhereOptions = { ...storeScope(user) };
  if (query.storeId) Object.assign(where, { storeId: query.storeId });
  if (query.startDate || query.endDate) {
    const dateCondition: Record<string, unknown> = {};
    if (query.startDate) dateCondition[Op.gte as string] = query.startDate;
    if (query.endDate) dateCondition[Op.lte as string] = query.endDate;
    Object.assign(where, { date: dateCondition });
  }

  const monthlyData = await Transaction.findAll({
    attributes: [
      'storeId',
      [fn('DATE_FORMAT', col('date'), '%Y-%m'), 'month'],
      'type',
      [fn('SUM', col('amount')), 'amount']
    ],
    where,
    include: [{ model: Store, attributes: ['name'] }],
    group: ['storeId', 'type', fn('DATE_FORMAT', col('date'), '%Y-%m')],
    order: [[fn('DATE_FORMAT', col('date'), '%Y-%m'), 'DESC'], ['storeId', 'ASC']],
    raw: true
  });

  const summaryMap = new Map<string, ProfitSummaryRow>();

  monthlyData.forEach((item: any) => {
    const key = `${item.storeId}-${item.month}`;
    const storeName = item['Store.name'] || '未知门店';
    const amount = Number(item.amount) || 0;

    if (!summaryMap.has(key)) {
      summaryMap.set(key, {
        storeName,
        month: item.month,
        income: 0,
        expense: 0,
        profit: 0
      });
    }

    const row = summaryMap.get(key)!;
    if (item.type === TransactionType.INCOME) {
      row.income += amount;
    } else if (item.type === TransactionType.EXPENSE) {
      row.expense += amount;
    }
    row.profit = row.income - row.expense;
  });

  return Array.from(summaryMap.values());
}
