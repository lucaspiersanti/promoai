import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 60 segundos para predicciones por lote
});

// Tipos de datos
export interface Customer {
  id: string;
  sexo: string;
  edad: number;
  recencia: number;
  frecuencia_transacciones: number;
  valor_monetario_total: number;
  monto_promedio_transaccion: number;
  categorias_unicas: number;
  antiguedad_cliente: number;
  created_at?: string;
  updated_at?: string;
}

export interface PredictionRequest {
  customer_id?: string;
  sexo: string;
  edad: number;
  recencia: number;
  frecuencia_transacciones: number;
  monto_promedio_transaccion: number;
  categorias_unicas: number;
  antiguedad_cliente: number;
}

export interface PredictionResponse {
  customer_id?: string;
  predicted_spending: number;
  confidence_score: number;
  segment: string;
  model_version: string;
  created_at: string;
}

export interface DashboardData {
  kpis: {
    total_customers: number;
    average_predicted_spending: number;
    high_value_customers: number;
    active_campaigns: number;
  };
  segments: Array<{
    segment_name: string;
    customer_count: number;
    avg_spending: number;
    avg_frequency: number;
    avg_recency: number;
  }>;
  spending_distribution: Array<{
    range: string;
    count: number;
  }>;
  age_distribution: Array<{
    age_range: string;
    count: number;
  }>;
  category_analysis: Array<{
    categories_count: number;
    customer_count: number;
    avg_spending: number;
  }>;
}

export interface SegmentAnalysis {
  segment_name: string;
  customer_count: number;
  characteristics: {
    avg_spending: number;
    avg_frequency: number;
    avg_recency: number;
    customer_count: number;
  };
  recommendations: string[];
}

// API Functions

// Clientes
export const getCustomers = async (skip = 0, limit = 100): Promise<Customer[]> => {
  const response = await api.get(`/api/customers/?skip=${skip}&limit=${limit}`);
  return response.data;
};

export const getCustomer = async (customerId: string): Promise<Customer> => {
  const response = await api.get(`/api/customers/${customerId}`);
  return response.data;
};

export const createCustomer = async (customer: Omit<Customer, 'created_at' | 'updated_at'>): Promise<Customer> => {
  const response = await api.post('/api/customers/', customer);
  return response.data;
};

// Predicciones
export const predictSpending = async (request: PredictionRequest): Promise<PredictionResponse> => {
  const response = await api.post('/api/predict/', request);
  return response.data;
};

export const predictBatchSpending = async (customerIds: string[]): Promise<any> => {
  const response = await api.post('/api/predict/batch/', customerIds);
  return response.data;
};

// Dashboard
export const getDashboardData = async (): Promise<DashboardData> => {
  const response = await api.get('/api/dashboard/');
  return response.data;
};

export const getSegmentAnalysis = async (): Promise<SegmentAnalysis[]> => {
  const response = await api.get('/api/segments/');
  return response.data;
};

// Datos
export const loadCsvData = async (): Promise<any> => {
  const response = await api.post('/api/data/load-csv/');
  return response.data;
};

// Health check
export const getHealthStatus = async (): Promise<any> => {
  const response = await api.get('/api/health/');
  return response.data;
};

export default api;
