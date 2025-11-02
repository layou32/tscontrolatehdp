export const defaultAchievements = [
  // Logros de inicio
  {
    id: 'first-expense',
    name: 'Primer Paso',
    description: 'Registra tu primer gasto',
    icon: '🎯',
    xpReward: 10,
    type: 'expense_count',
    criteria: { threshold: 1 }
  },
  {
    id: 'expense-10',
    name: 'Registrador',
    description: 'Registra 10 gastos',
    icon: '📝',
    xpReward: 50,
    type: 'expense_count',
    criteria: { threshold: 10 }
  },
  {
    id: 'expense-50',
    name: 'Contador Experto',
    description: 'Registra 50 gastos',
    icon: '📊',
    xpReward: 200,
    type: 'expense_count',
    criteria: { threshold: 50 }
  },
  {
    id: 'expense-100',
    name: 'Maestro del Control',
    description: 'Registra 100 gastos',
    icon: '🏆',
    xpReward: 500,
    type: 'expense_count',
    criteria: { threshold: 100 }
  },

  // Logros de rachas
  {
    id: 'streak-3',
    name: 'En Racha',
    description: 'Registra gastos 3 días seguidos',
    icon: '🔥',
    xpReward: 30,
    type: 'streak',
    criteria: { threshold: 3 }
  },
  {
    id: 'streak-7',
    name: 'Semana Perfecta',
    description: 'Registra gastos 7 días seguidos',
    icon: '⭐',
    xpReward: 100,
    type: 'streak',
    criteria: { threshold: 7 }
  },
  {
    id: 'streak-30',
    name: 'Mes Completo',
    description: 'Registra gastos 30 días seguidos',
    icon: '💎',
    xpReward: 500,
    type: 'streak',
    criteria: { threshold: 30 }
  },

  // Logros de presupuesto
  {
    id: 'first-budget',
    name: 'Planificador',
    description: 'Crea tu primer presupuesto',
    icon: '📋',
    xpReward: 20,
    type: 'budget',
    criteria: { threshold: 1 }
  },
  {
    id: 'budget-success',
    name: 'Controlado',
    description: 'Cumple un presupuesto mensual',
    icon: '✅',
    xpReward: 100,
    type: 'budget',
    criteria: { condition: 'completed' }
  },
  {
    id: 'budget-success-3',
    name: 'Maestro del Ahorro',
    description: 'Cumple 3 presupuestos mensuales consecutivos',
    icon: '🎖️',
    xpReward: 300,
    type: 'budget',
    criteria: { threshold: 3, condition: 'consecutive' }
  },

  // Logros de ahorro
  {
    id: 'first-goal',
    name: 'Soñador',
    description: 'Crea tu primer objetivo de ahorro',
    icon: '🌟',
    xpReward: 20,
    type: 'savings',
    criteria: { threshold: 1 }
  },
  {
    id: 'goal-complete',
    name: 'Cumplidor',
    description: 'Completa un objetivo de ahorro',
    icon: '🎉',
    xpReward: 200,
    type: 'savings',
    criteria: { condition: 'completed' }
  },
  {
    id: 'goal-complete-3',
    name: 'Mega Ahorrador',
    description: 'Completa 3 objetivos de ahorro',
    icon: '👑',
    xpReward: 600,
    type: 'savings',
    criteria: { threshold: 3 }
  },

  // Logros especiales
  {
    id: 'scan-receipt',
    name: 'Tecnológico',
    description: 'Escanea tu primer ticket',
    icon: '📸',
    xpReward: 30,
    type: 'feature',
    criteria: { feature: 'ocr' }
  },
  {
    id: 'share-workspace',
    name: 'Social',
    description: 'Comparte un control de gastos',
    icon: '👥',
    xpReward: 50,
    type: 'feature',
    criteria: { feature: 'workspace' }
  },
  {
    id: 'export-report',
    name: 'Profesional',
    description: 'Exporta tu primer reporte',
    icon: '📄',
    xpReward: 40,
    type: 'feature',
    criteria: { feature: 'export' }
  }
];
