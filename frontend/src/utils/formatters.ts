// Utilidades para formateo de números y datos

/**
 * Formatea números como moneda en pesos argentinos
 */
export const formatCurrency = (amount: number): string => {
  if (amount === 0) return '$0';
  if (amount < 1000) return `$${amount.toFixed(0)}`;
  if (amount < 1000000) return `$${(amount / 1000).toFixed(1)}K`;
  if (amount < 1000000000) return `$${(amount / 1000000).toFixed(1)}M`;
  return `$${(amount / 1000000000).toFixed(1)}B`;
};

/**
 * Formatea números grandes con separadores de miles
 */
export const formatNumber = (num: number): string => {
  if (num === 0) return '0';
  if (num < 1000) return num.toFixed(0);
  if (num < 1000000) return `${(num / 1000).toFixed(1)}K`;
  if (num < 1000000000) return `${(num / 1000000).toFixed(1)}M`;
  return `${(num / 1000000000).toFixed(1)}B`;
};

/**
 * Formatea números con separadores de miles estilo argentino
 */
export const formatNumberWithSeparators = (num: number): string => {
  return new Intl.NumberFormat('es-AR').format(num);
};

/**
 * Formatea porcentajes
 */
export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

/**
 * Formatea confianza/probabilidad como porcentaje
 */
export const formatConfidence = (confidence: number): string => {
  return `${(confidence * 100).toFixed(0)}%`;
};

/**
 * Formatea días (para recencia)
 */
export const formatDays = (days: number): string => {
  if (days === 0) return 'Hoy';
  if (days === 1) return '1 día';
  if (days < 30) return `${days} días`;
  if (days < 365) return `${Math.round(days / 30)} meses`;
  return `${Math.round(days / 365)} años`;
};

/**
 * Formatea frecuencia de transacciones
 */
export const formatFrequency = (frequency: number): string => {
  if (frequency === 0) return 'Sin transacciones';
  if (frequency === 1) return '1 transacción';
  return `${frequency} transacciones`;
};

/**
 * Obtiene el color para un segmento RFM
 */
export const getSegmentColor = (segment: string): string => {
  const colors: { [key: string]: string } = {
    'Alto Valor': '#2e7d32', // Verde
    'Valor Medio': '#1976d2', // Azul
    'Valor Bajo': '#f57c00', // Naranja
    'En Riesgo': '#d32f2f', // Rojo
    'Nuevo/Inactivo': '#757575', // Gris
  };
  return colors[segment] || '#757575';
};

/**
 * Obtiene el color de fondo para un segmento RFM
 */
export const getSegmentBackgroundColor = (segment: string): string => {
  const colors: { [key: string]: string } = {
    'Alto Valor': '#e8f5e8', // Verde claro
    'Valor Medio': '#e3f2fd', // Azul claro
    'Valor Bajo': '#fff3e0', // Naranja claro
    'En Riesgo': '#ffebee', // Rojo claro
    'Nuevo/Inactivo': '#f5f5f5', // Gris claro
  };
  return colors[segment] || '#f5f5f5';
};

/**
 * Formatea el nivel de prioridad
 */
export const formatPriority = (priority: 'high' | 'medium' | 'low'): string => {
  const priorities = {
    high: 'Alta',
    medium: 'Media',
    low: 'Baja',
  };
  return priorities[priority];
};

/**
 * Obtiene el color para el nivel de prioridad
 */
export const getPriorityColor = (priority: 'high' | 'medium' | 'low'): string => {
  const colors = {
    high: '#d32f2f', // Rojo
    medium: '#f57c00', // Naranja
    low: '#2e7d32', // Verde
  };
  return colors[priority];
};

/**
 * Formatea edad con contexto
 */
export const formatAge = (age: number): string => {
  if (age < 25) return `${age} años (Joven)`;
  if (age < 40) return `${age} años (Adulto Joven)`;
  if (age < 60) return `${age} años (Adulto)`;
  return `${age} años (Senior)`;
};

/**
 * Formatea ROI con color
 */
export const formatROI = (roi: number): { text: string; color: string } => {
  const text = formatPercentage(roi, 1);
  let color = '#2e7d32'; // Verde por defecto
  
  if (roi < 0) color = '#d32f2f'; // Rojo para negativo
  else if (roi < 10) color = '#f57c00'; // Naranja para bajo
  else if (roi > 25) color = '#1b5e20'; // Verde oscuro para excelente
  
  return { text, color };
};

/**
 * Trunca texto largo con ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};
