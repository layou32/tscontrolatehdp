import * as MuiIcons from '@mui/icons-material';

/**
 * Get Material-UI icon component by name
 * @param {string} iconName - Name of the Material-UI icon
 * @returns {React.Component} Icon component
 */
export const getIconByName = (iconName) => {
  if (!iconName || !MuiIcons[iconName]) {
    return MuiIcons.HelpOutline; // Default icon if not found
  }
  return MuiIcons[iconName];
};

/**
 * Commonly used icons for categories
 */
export const commonCategoryIcons = [
  'Restaurant',
  'DirectionsCar',
  'Theaters',
  'ShoppingCart',
  'ReceiptLong',
  'Subscriptions',
  'LocalHospital',
  'School',
  'Flight',
  'Pets',
  'Home',
  'LocalGasStation',
  'Coffee',
  'Fastfood',
  'LocalMall',
  'SportsSoccer',
  'FitnessCenter',
  'ElectricBolt',
  'Water',
  'Wifi',
  'Phone',
  'AccountBalance',
  'Work',
  'Business',
  'TrendingUp',
  'Savings',
  'CardGiftcard',
  'AttachMoney',
  'LocalAtm',
  'CreditCard',
  'Wallet',
  'MoreHoriz'
];
