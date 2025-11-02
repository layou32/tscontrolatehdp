import { format } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Export Service
 * Handles exporting data to different formats (CSV, Excel, PDF)
 */

export const exportService = {
  /**
   * Export expenses to CSV
   */
  exportToCSV(expenses, filename = 'gastos') {
    try {
      if (!expenses || expenses.length === 0) {
        throw new Error('No hay datos para exportar');
      }

      // Define CSV headers
      const headers = [
        'Fecha',
        'Tipo',
        'Categoría',
        'Descripción',
        'Monto',
        'Método de Pago',
        'Tags'
      ];

      // Convert expenses to CSV rows
      const rows = expenses.map(expense => {
        const date = expense.date?.toDate
          ? format(expense.date.toDate(), 'dd/MM/yyyy', { locale: es })
          : format(new Date(expense.date), 'dd/MM/yyyy', { locale: es });

        const type = expense.type === 'income' ? 'Ingreso' : 'Gasto';

        return [
          date,
          type,
          expense.category || '',
          expense.description || '',
          expense.amount || 0,
          expense.paymentMethod || 'No especificado',
          (expense.tags || []).join('; ')
        ];
      });

      // Create CSV content
      const csvContent = [
        headers.join(','),
        ...rows.map(row =>
          row.map(cell => {
            // Escape special characters
            const cellStr = String(cell);
            if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
              return `"${cellStr.replace(/"/g, '""')}"`;
            }
            return cellStr;
          }).join(',')
        )
      ].join('\n');

      // Add BOM for UTF-8
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

      // Download file
      this.downloadFile(blob, `${filename}_${format(new Date(), 'yyyyMMdd')}.csv`);

      return true;
    } catch (error) {
      console.error('Error exporting to CSV:', error);
      throw error;
    }
  },

  /**
   * Export expenses to Excel (XLSX format using HTML table method)
   */
  exportToExcel(expenses, filename = 'gastos') {
    try {
      if (!expenses || expenses.length === 0) {
        throw new Error('No hay datos para exportar');
      }

      // Calculate totals
      const totalExpenses = expenses
        .filter(e => e.type === 'expense')
        .reduce((sum, e) => sum + (e.amount || 0), 0);

      const totalIncome = expenses
        .filter(e => e.type === 'income')
        .reduce((sum, e) => sum + (e.amount || 0), 0);

      const balance = totalIncome - totalExpenses;

      // Create HTML table
      let html = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head>
          <meta charset="UTF-8">
          <style>
            table { border-collapse: collapse; width: 100%; }
            th { background-color: #4F46E5; color: white; font-weight: bold; padding: 10px; border: 1px solid #ddd; }
            td { padding: 8px; border: 1px solid #ddd; }
            .income { color: #10b981; }
            .expense { color: #ef4444; }
            .summary { background-color: #f3f4f6; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>Reporte de Gastos e Ingresos</h1>
          <p>Generado el: ${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: es })}</p>

          <h2>Resumen</h2>
          <table>
            <tr class="summary">
              <td>Total Ingresos</td>
              <td class="income">$${totalIncome.toFixed(2)}</td>
            </tr>
            <tr class="summary">
              <td>Total Gastos</td>
              <td class="expense">$${totalExpenses.toFixed(2)}</td>
            </tr>
            <tr class="summary">
              <td>Balance</td>
              <td class="${balance >= 0 ? 'income' : 'expense'}">$${balance.toFixed(2)}</td>
            </tr>
          </table>

          <h2>Detalle de Transacciones</h2>
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Categoría</th>
                <th>Descripción</th>
                <th>Monto</th>
                <th>Método de Pago</th>
                <th>Tags</th>
              </tr>
            </thead>
            <tbody>
      `;

      // Add expense rows
      expenses.forEach(expense => {
        const date = expense.date?.toDate
          ? format(expense.date.toDate(), 'dd/MM/yyyy', { locale: es })
          : format(new Date(expense.date), 'dd/MM/yyyy', { locale: es });

        const type = expense.type === 'income' ? 'Ingreso' : 'Gasto';
        const className = expense.type === 'income' ? 'income' : 'expense';

        html += `
          <tr>
            <td>${date}</td>
            <td>${type}</td>
            <td>${expense.category || ''}</td>
            <td>${expense.description || ''}</td>
            <td class="${className}">$${(expense.amount || 0).toFixed(2)}</td>
            <td>${expense.paymentMethod || 'No especificado'}</td>
            <td>${(expense.tags || []).join(', ')}</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>
        </body>
        </html>
      `;

      // Create blob and download
      const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
      this.downloadFile(blob, `${filename}_${format(new Date(), 'yyyyMMdd')}.xls`);

      return true;
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      throw error;
    }
  },

  /**
   * Export expenses to PDF (using print functionality)
   */
  exportToPDF(expenses, filename = 'gastos') {
    try {
      if (!expenses || expenses.length === 0) {
        throw new Error('No hay datos para exportar');
      }

      // Calculate totals
      const totalExpenses = expenses
        .filter(e => e.type === 'expense')
        .reduce((sum, e) => sum + (e.amount || 0), 0);

      const totalIncome = expenses
        .filter(e => e.type === 'income')
        .reduce((sum, e) => sum + (e.amount || 0), 0);

      const balance = totalIncome - totalExpenses;

      // Create a new window for printing
      const printWindow = window.open('', '_blank');

      if (!printWindow) {
        throw new Error('No se pudo abrir la ventana de impresión. Verifica que los pop-ups estén habilitados.');
      }

      let html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Reporte de Gastos - ${filename}</title>
          <style>
            @media print {
              @page { margin: 2cm; }
              body { margin: 0; }
            }
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              max-width: 1200px;
              margin: 0 auto;
            }
            h1 { color: #4F46E5; border-bottom: 3px solid #4F46E5; padding-bottom: 10px; }
            h2 { color: #6366f1; margin-top: 30px; }
            table {
              border-collapse: collapse;
              width: 100%;
              margin: 20px 0;
            }
            th {
              background-color: #4F46E5;
              color: white;
              font-weight: bold;
              padding: 12px;
              text-align: left;
            }
            td {
              padding: 10px;
              border-bottom: 1px solid #e5e7eb;
            }
            tr:hover { background-color: #f9fafb; }
            .income { color: #10b981; font-weight: bold; }
            .expense { color: #ef4444; font-weight: bold; }
            .summary {
              background-color: #f3f4f6;
              padding: 15px;
              border-radius: 8px;
              margin: 20px 0;
            }
            .summary-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              font-size: 18px;
            }
            .date-info {
              color: #6b7280;
              font-size: 14px;
              margin: 10px 0;
            }
          </style>
        </head>
        <body>
          <h1>Reporte de Gastos e Ingresos</h1>
          <p class="date-info">Generado el: ${format(new Date(), "dd 'de' MMMM 'de' yyyy 'a las' HH:mm", { locale: es })}</p>

          <div class="summary">
            <h2>Resumen Financiero</h2>
            <div class="summary-row">
              <span>Total Ingresos:</span>
              <span class="income">$${totalIncome.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div class="summary-row">
              <span>Total Gastos:</span>
              <span class="expense">$${totalExpenses.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div class="summary-row">
              <span>Balance:</span>
              <span class="${balance >= 0 ? 'income' : 'expense'}">$${balance.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <h2>Detalle de Transacciones</h2>
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Categoría</th>
                <th>Descripción</th>
                <th style="text-align: right;">Monto</th>
              </tr>
            </thead>
            <tbody>
      `;

      // Add expense rows
      expenses.forEach(expense => {
        const date = expense.date?.toDate
          ? format(expense.date.toDate(), 'dd/MM/yyyy', { locale: es })
          : format(new Date(expense.date), 'dd/MM/yyyy', { locale: es });

        const type = expense.type === 'income' ? 'Ingreso' : 'Gasto';
        const className = expense.type === 'income' ? 'income' : 'expense';

        html += `
          <tr>
            <td>${date}</td>
            <td>${type}</td>
            <td>${expense.category || '-'}</td>
            <td>${expense.description || '-'}</td>
            <td class="${className}" style="text-align: right;">$${(expense.amount || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>

          <script>
            window.onload = function() {
              window.print();
            };
            window.onafterprint = function() {
              window.close();
            };
          </script>
        </body>
        </html>
      `;

      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();

      return true;
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      throw error;
    }
  },

  /**
   * Helper function to download a file
   */
  downloadFile(blob, filename) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  },

  /**
   * Export budget report
   */
  exportBudgetReport(budgets, expenses, format = 'csv') {
    try {
      const budgetData = budgets.map(budget => {
        const categoryExpenses = expenses.filter(
          e => e.category === budget.category && e.type === 'expense'
        );

        const spent = categoryExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        const remaining = budget.amount - spent;
        const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

        return {
          category: budget.category,
          limit: budget.amount,
          spent,
          remaining,
          percentage: percentage.toFixed(1),
          status: percentage > 100 ? 'Excedido' : percentage > 80 ? 'Alerta' : 'OK'
        };
      });

      if (format === 'csv') {
        const headers = ['Categoría', 'Límite', 'Gastado', 'Restante', 'Porcentaje %', 'Estado'];
        const rows = budgetData.map(b => [
          b.category,
          b.limit.toFixed(2),
          b.spent.toFixed(2),
          b.remaining.toFixed(2),
          b.percentage,
          b.status
        ]);

        const csvContent = [
          headers.join(','),
          ...rows.map(row => row.join(','))
        ].join('\n');

        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        this.downloadFile(blob, `presupuestos_${format(new Date(), 'yyyyMMdd')}.csv`);
      }

      return true;
    } catch (error) {
      console.error('Error exporting budget report:', error);
      throw error;
    }
  }
};
