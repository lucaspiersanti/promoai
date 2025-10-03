import React from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
} from '@mui/material';
import {
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingUpIcon,
  Campaign as CampaignIcon,
} from '@mui/icons-material';
import { useQuery } from 'react-query';
import { getDashboardData } from '../services/api';

// Tipos para los datos del dashboard
interface CategoryAnalysisItem {
  categories_count: number;
  customer_count: number;
  avg_spending: number;
}

interface KPIData {
  total_customers: number;
  average_predicted_spending: number;
  high_value_customers: number;
  active_campaigns: number;
}
import KPICard from '../components/KPICard';
// import SpendingChart from '../components/SpendingChart';
// import SegmentChart from '../components/SegmentChart';
// import AgeDistributionChart from '../components/AgeDistributionChart';

const Dashboard: React.FC = () => {
  const { data: dashboardData, isLoading, error } = useQuery(
    'dashboardData',
    getDashboardData,
    {
      refetchInterval: 30000, // Refrescar cada 30 segundos
    }
  );

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Cargando dashboard...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography color="error">Error al cargar los datos del dashboard</Typography>
      </Box>
    );
  }

  const kpis: KPIData = dashboardData?.kpis || {
    total_customers: 0,
    average_predicted_spending: 0,
    high_value_customers: 0,
    active_campaigns: 0
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard Ejecutivo
      </Typography>
      
      {/* KPIs Principales */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Total Clientes"
            value={kpis.total_customers?.toLocaleString() || '0'}
            icon={<PeopleIcon />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Gasto Promedio Predicho"
            value={`$${kpis.average_predicted_spending?.toLocaleString() || '0'}`}
            icon={<MoneyIcon />}
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Clientes Alto Valor"
            value={kpis.high_value_customers?.toLocaleString() || '0'}
            icon={<TrendingUpIcon />}
            color="#ed6c02"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Campañas Activas"
            value={kpis.active_campaigns?.toString() || '0'}
            icon={<CampaignIcon />}
            color="#9c27b0"
          />
        </Grid>
      </Grid>

      {/* Gráficos */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              Distribución de Gastos
            </Typography>
            {/* <SpendingChart data={dashboardData?.spending_distribution || []} /> */}
            <Typography variant="body2" color="textSecondary">
              Gráfico de distribución de gastos (temporalmente deshabilitado)
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              Segmentos de Clientes
            </Typography>
            {/* <SegmentChart data={dashboardData?.segments || []} /> */}
            <Typography variant="body2" color="textSecondary">
              Gráfico de segmentos de clientes (temporalmente deshabilitado)
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              Distribución por Edad
            </Typography>
            {/* <AgeDistributionChart data={dashboardData?.age_distribution || []} /> */}
            <Typography variant="body2" color="textSecondary">
              Gráfico de distribución por edad (temporalmente deshabilitado)
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              Análisis de Categorías
            </Typography>
            <Box sx={{ p: 2 }}>
              {(dashboardData?.category_analysis as CategoryAnalysisItem[] || []).map((item: CategoryAnalysisItem, index: number) => (
                <Box key={index} sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>{item.categories_count} categorías:</strong> {item.customer_count} clientes
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Gasto promedio: ${item.avg_spending?.toLocaleString()}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
