import {
  startOfMonth,
  endOfMonth,
  subMonths,
  subDays,
  format,
  eachDayOfInterval,
  isSameDay,
  differenceInDays
} from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Analytics Service
 * Provides advanced analytics and insights for expenses
 */

export const analyticsService = {
  /**
   * Get spending trends over time
   */
  getSpendingTrends(expenses, monthsBack = 6) {
    try {
      const trends = [];
      const now = new Date();

      for (let i = monthsBack - 1; i >= 0; i--) {
        const month = subMonths(now, i);
        const start = startOfMonth(month);
        const end = endOfMonth(month);

        const monthExpenses = expenses.filter(e => {
          const expenseDate = e.date?.toDate ? e.date.toDate() : new Date(e.date);
          return e.type === 'expense' &&
                 expenseDate >= start &&
                 expenseDate <= end;
        });

        const total = monthExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        const count = monthExpenses.length;
        const average = count > 0 ? total / count : 0;

        trends.push({
          month: format(month, 'MMMM yyyy', { locale: es }),
          monthShort: format(month, 'MMM', { locale: es }),
          date: month,
          total,
          count,
          average
        });
      }

      return trends;
    } catch (error) {
      console.error('Error calculating spending trends:', error);
      return [];
    }
  },

  /**
   * Predict next month spending based on historical data
   */
  predictNextMonthSpending(expenses) {
    try {
      const trends = this.getSpendingTrends(expenses, 6);

      if (trends.length < 3) {
        return {
          predicted: 0,
          confidence: 'low',
          message: 'Necesitas más datos históricos para hacer predicciones'
        };
      }

      // Calculate average of last 3 months
      const recentMonths = trends.slice(-3);
      const avgRecent = recentMonths.reduce((sum, t) => sum + t.total, 0) / recentMonths.length;

      // Calculate overall average
      const avgOverall = trends.reduce((sum, t) => sum + t.total, 0) / trends.length;

      // Weighted prediction (70% recent, 30% overall)
      const predicted = (avgRecent * 0.7) + (avgOverall * 0.3);

      // Calculate variance for confidence
      const variance = recentMonths.reduce((sum, t) =>
        sum + Math.pow(t.total - avgRecent, 2), 0
      ) / recentMonths.length;

      const stdDev = Math.sqrt(variance);
      const coefficientOfVariation = (stdDev / avgRecent) * 100;

      let confidence = 'high';
      if (coefficientOfVariation > 30) confidence = 'low';
      else if (coefficientOfVariation > 15) confidence = 'medium';

      // Calculate trend direction
      const firstHalf = trends.slice(0, Math.floor(trends.length / 2));
      const secondHalf = trends.slice(Math.floor(trends.length / 2));

      const avgFirstHalf = firstHalf.reduce((sum, t) => sum + t.total, 0) / firstHalf.length;
      const avgSecondHalf = secondHalf.reduce((sum, t) => sum + t.total, 0) / secondHalf.length;

      const trendDirection = avgSecondHalf > avgFirstHalf ? 'increasing' : 'decreasing';
      const trendPercentage = Math.abs(((avgSecondHalf - avgFirstHalf) / avgFirstHalf) * 100);

      return {
        predicted,
        confidence,
        trendDirection,
        trendPercentage: trendPercentage.toFixed(1),
        message: this.getPredictionMessage(predicted, confidence, trendDirection, trendPercentage)
      };
    } catch (error) {
      console.error('Error predicting spending:', error);
      return {
        predicted: 0,
        confidence: 'low',
        message: 'No se pudo calcular la predicción'
      };
    }
  },

  getPredictionMessage(predicted, confidence, direction, percentage) {
    let message = `Se predice un gasto de $${predicted.toFixed(2)} para el próximo mes. `;

    if (confidence === 'high') {
      message += 'Predicción con alta confianza. ';
    } else if (confidence === 'medium') {
      message += 'Predicción con confianza media. ';
    } else {
      message += 'Predicción con baja confianza (pocos datos históricos). ';
    }

    if (direction === 'increasing') {
      message += `Tus gastos han aumentado un ${percentage}% en los últimos meses.`;
    } else {
      message += `Tus gastos han disminuido un ${percentage}% en los últimos meses.`;
    }

    return message;
  },

  /**
   * Get category breakdown with insights
   */
  getCategoryAnalysis(expenses, monthsBack = 1) {
    try {
      const now = new Date();
      const start = startOfMonth(subMonths(now, monthsBack - 1));
      const end = endOfMonth(now);

      const periodExpenses = expenses.filter(e => {
        const expenseDate = e.date?.toDate ? e.date.toDate() : new Date(e.date);
        return e.type === 'expense' && expenseDate >= start && expenseDate <= end;
      });

      const total = periodExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);

      // Group by category
      const categories = {};
      periodExpenses.forEach(expense => {
        const category = expense.category || 'Sin categoría';
        if (!categories[category]) {
          categories[category] = {
            name: category,
            total: 0,
            count: 0,
            transactions: []
          };
        }
        categories[category].total += expense.amount || 0;
        categories[category].count += 1;
        categories[category].transactions.push(expense);
      });

      // Calculate percentages and insights
      const categoryArray = Object.values(categories).map(cat => ({
        ...cat,
        percentage: total > 0 ? (cat.total / total) * 100 : 0,
        average: cat.count > 0 ? cat.total / cat.count : 0
      }));

      // Sort by total spending
      categoryArray.sort((a, b) => b.total - a.total);

      // Add insights
      categoryArray.forEach(cat => {
        cat.insights = this.getCategoryInsights(cat);
      });

      return {
        categories: categoryArray,
        total,
        topCategory: categoryArray[0]?.name || 'N/A',
        topCategoryAmount: categoryArray[0]?.total || 0,
        averageTransaction: total / periodExpenses.length || 0
      };
    } catch (error) {
      console.error('Error analyzing categories:', error);
      return {
        categories: [],
        total: 0,
        topCategory: 'N/A',
        topCategoryAmount: 0,
        averageTransaction: 0
      };
    }
  },

  getCategoryInsights(category) {
    const insights = [];

    if (category.percentage > 40) {
      insights.push({
        type: 'warning',
        message: `${category.name} representa el ${category.percentage.toFixed(1)}% de tus gastos totales. Considera reducir gastos en esta categoría.`
      });
    }

    if (category.count > 50) {
      insights.push({
        type: 'info',
        message: `Tienes ${category.count} transacciones en ${category.name}. Promedio: $${category.average.toFixed(2)}`
      });
    }

    if (category.average > 500) {
      insights.push({
        type: 'info',
        message: `El gasto promedio en ${category.name} es alto ($${category.average.toFixed(2)})`
      });
    }

    return insights;
  },

  /**
   * Detect unusual spending patterns
   */
  detectAnomalies(expenses, category = null) {
    try {
      let filteredExpenses = expenses.filter(e => e.type === 'expense');

      if (category) {
        filteredExpenses = filteredExpenses.filter(e => e.category === category);
      }

      if (filteredExpenses.length < 5) {
        return [];
      }

      // Calculate average and standard deviation
      const amounts = filteredExpenses.map(e => e.amount || 0);
      const average = amounts.reduce((sum, a) => sum + a, 0) / amounts.length;

      const variance = amounts.reduce((sum, a) =>
        sum + Math.pow(a - average, 2), 0
      ) / amounts.length;

      const stdDev = Math.sqrt(variance);

      // Find anomalies (expenses > 2 standard deviations from mean)
      const anomalies = filteredExpenses.filter(e => {
        const amount = e.amount || 0;
        return Math.abs(amount - average) > (2 * stdDev);
      }).map(expense => ({
        ...expense,
        average,
        deviation: Math.abs((expense.amount - average) / average * 100).toFixed(1)
      }));

      return anomalies;
    } catch (error) {
      console.error('Error detecting anomalies:', error);
      return [];
    }
  },

  /**
   * Get daily spending pattern
   */
  getDailyPattern(expenses, daysBack = 30) {
    try {
      const now = new Date();
      const start = subDays(now, Math.max(daysBack - 1, 0));

      const days = eachDayOfInterval({ start, end: now });

      const pattern = days.map(day => {
        const dayExpenses = expenses.filter(e => {
          const expenseDate = e.date?.toDate ? e.date.toDate() : new Date(e.date);
          return e.type === 'expense' && isSameDay(expenseDate, day);
        });

        const total = dayExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);

        return {
          date: day,
          dateStr: format(day, 'dd MMM', { locale: es }),
          dayName: format(day, 'EEEE', { locale: es }),
          total,
          count: dayExpenses.length
        };
      });

      // Find patterns by day of week
      const byDayOfWeek = {};
      pattern.forEach(p => {
        if (!byDayOfWeek[p.dayName]) {
          byDayOfWeek[p.dayName] = { total: 0, count: 0 };
        }
        byDayOfWeek[p.dayName].total += p.total;
        byDayOfWeek[p.dayName].count += 1;
      });

      const dayAverages = Object.entries(byDayOfWeek).map(([day, data]) => ({
        day,
        average: data.count > 0 ? data.total / data.count : 0
      })).sort((a, b) => b.average - a.average);

      return {
        daily: pattern,
        byDayOfWeek: dayAverages,
        highestSpendingDay: dayAverages[0]
      };
    } catch (error) {
      console.error('Error calculating daily pattern:', error);
      return {
        daily: [],
        byDayOfWeek: [],
        highestSpendingDay: null
      };
    }
  },

  /**
   * Calculate burn rate (daily spending rate vs budget)
   */
  calculateBurnRate(expenses, budgets) {
    try {
      const now = new Date();
      const start = startOfMonth(now);
      const daysInMonth = differenceInDays(endOfMonth(now), start) + 1;
      const daysPassed = differenceInDays(now, start) + 1;
      const daysRemaining = daysInMonth - daysPassed;

      const monthExpenses = expenses.filter(e => {
        const expenseDate = e.date?.toDate ? e.date.toDate() : new Date(e.date);
        return e.type === 'expense' && expenseDate >= start && expenseDate <= now;
      });

      const totalSpent = monthExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
      const dailyBurnRate = daysPassed > 0 ? totalSpent / daysPassed : 0;

      // Calculate by category
      const categoryBurnRates = budgets.map(budget => {
        const categoryExpenses = monthExpenses.filter(e => e.category === budget.category);
        const spent = categoryExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        const dailyRate = daysPassed > 0 ? spent / daysPassed : 0;
        const projectedTotal = dailyRate * daysInMonth;
        const remaining = budget.amount - spent;
        const daysUntilBudgetExhausted = dailyRate > 0 ? remaining / dailyRate : Infinity;

        return {
          category: budget.category,
          budget: budget.amount,
          spent,
          remaining,
          dailyRate,
          projectedTotal,
          daysUntilExhausted: daysUntilBudgetExhausted,
          willExceed: projectedTotal > budget.amount,
          status: this.getBurnRateStatus(spent, budget.amount, projectedTotal)
        };
      });

      return {
        overall: {
          totalSpent,
          dailyBurnRate,
          daysPassed,
          daysRemaining,
          projectedMonthTotal: dailyBurnRate * daysInMonth
        },
        byCategory: categoryBurnRates
      };
    } catch (error) {
      console.error('Error calculating burn rate:', error);
      return {
        overall: {},
        byCategory: []
      };
    }
  },

  getBurnRateStatus(spent, budget, projected) {
    const percentage = (spent / budget) * 100;
    const projectedPercentage = (projected / budget) * 100;

    if (percentage >= 100) return 'exceeded';
    if (projectedPercentage >= 100) return 'danger';
    if (projectedPercentage >= 80) return 'warning';
    return 'ok';
  },

  /**
   * Get comparative analysis (month over month)
   */
  getComparativeAnalysis(expenses) {
    try {
      const now = new Date();
      const thisMonth = startOfMonth(now);
      const lastMonth = startOfMonth(subMonths(now, 1));
      const twoMonthsAgo = startOfMonth(subMonths(now, 2));

      const getMonthStats = (start, end) => {
        const monthExpenses = expenses.filter(e => {
          const expenseDate = e.date?.toDate ? e.date.toDate() : new Date(e.date);
          return e.type === 'expense' && expenseDate >= start && expenseDate <= end;
        });

        const total = monthExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        return {
          month: format(start, 'MMMM yyyy', { locale: es }),
          total,
          count: monthExpenses.length,
          average: monthExpenses.length > 0 ? total / monthExpenses.length : 0
        };
      };

      const thisMonthStats = getMonthStats(thisMonth, endOfMonth(now));
      const lastMonthStats = getMonthStats(lastMonth, endOfMonth(lastMonth));
      const twoMonthsAgoStats = getMonthStats(twoMonthsAgo, endOfMonth(twoMonthsAgo));

      const change = lastMonthStats.total > 0
        ? ((thisMonthStats.total - lastMonthStats.total) / lastMonthStats.total) * 100
        : 0;

      return {
        current: thisMonthStats,
        previous: lastMonthStats,
        twoMonthsAgo: twoMonthsAgoStats,
        change: change.toFixed(1),
        changeDirection: change > 0 ? 'increase' : 'decrease',
        message: this.getComparativeMessage(change)
      };
    } catch (error) {
      console.error('Error in comparative analysis:', error);
      return null;
    }
  },

  getComparativeMessage(change) {
    if (Math.abs(change) < 5) {
      return 'Tus gastos se han mantenido estables comparado con el mes pasado.';
    } else if (change > 0) {
      return `Tus gastos han aumentado un ${Math.abs(change).toFixed(1)}% comparado con el mes pasado.`;
    } else {
      return `¡Bien hecho! Tus gastos han disminuido un ${Math.abs(change).toFixed(1)}% comparado con el mes pasado.`;
    }
  }
};
