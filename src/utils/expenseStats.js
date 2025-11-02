import { parseISO } from 'date-fns';

/**
 * Normaliza la fecha de una transacción sin importar si proviene de Firestore,
 * de formularios HTML o de datos temporales creados en modo offline.
 */
export const normalizeExpenseDate = (expense) => {
  if (!expense) return null;

  const { date, createdAt } = expense;

  if (date?.toDate) {
    return date.toDate();
  }

  if (typeof date === 'string') {
    const datePart = date.split('T')[0];
    const parsed = parseISO(datePart);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  if (date instanceof Date && !Number.isNaN(date.getTime())) {
    return date;
  }

  if (createdAt?.toDate) {
    return createdAt.toDate();
  }

  if (typeof createdAt === 'string') {
    const datePart = createdAt.split('T')[0];
    const parsed = parseISO(datePart);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  if (createdAt instanceof Date && !Number.isNaN(createdAt.getTime())) {
    return createdAt;
  }

  return null;
};

/**
 * Calcula los totales de ingresos, gastos, balance y agregados por categoría
 * dentro de un rango de fechas dado.
 */
export const buildExpenseStats = (expenses = [], startDate, endDate) => {
  const summaries = expenses.reduce(
    (acc, expense) => {
      const expenseDate = normalizeExpenseDate(expense);
      if (!expenseDate) return acc;

      if (startDate && expenseDate < startDate) return acc;
      if (endDate && expenseDate > endDate) return acc;

      const amount = Number(expense.amount);
      if (Number.isNaN(amount)) return acc;

      if (expense.type === 'income') {
        acc.totalIncome += amount;
      } else {
        acc.totalExpenses += amount;
        const categoryKey = expense.category || 'Sin categoría';
        if (!acc.byCategory[categoryKey]) {
          acc.byCategory[categoryKey] = { total: 0, count: 0 };
        }
        acc.byCategory[categoryKey].total += amount;
        acc.byCategory[categoryKey].count += 1;
      }

      acc.count += 1;
      return acc;
    },
    {
      totalIncome: 0,
      totalExpenses: 0,
      byCategory: {},
      count: 0
    }
  );

  return {
    ...summaries,
    balance: summaries.totalIncome - summaries.totalExpenses
  };
};
