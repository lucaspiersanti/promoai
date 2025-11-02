import React from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
} from '@mui/material';
import {
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingUpIcon,
  Campaign as CampaignIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { getDashboardData } from '../services/api';
import { 
  formatCurrency, 
  formatNumber
} from '../utils/formatters';

interface KPIData {
  total_customers: number;
  average_predicted_spending: number;
  high_value_customers: number;
  active_campaigns: number;
}
import KPICard from '../components/KPICard';
import SpendingChart from '../components/SpendingChart';
import SegmentChart from '../components/SegmentChart';
import AgeDistributionChart from '../components/AgeDistributionChart';

const Dashboard: React.FC = () => {
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['dashboardData'],
    queryFn: getDashboardData,
    refetchInterval: 30000, // Refrescar cada 30 segundos
  });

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
      {/* Header con estilo negro/amarillo */}
      <Paper sx={{ 
        p: 3, 
        mb: 4, 
        background: 'linear-gradient(135deg, #1a1a1a 0%, #333333 100%)', 
        color: 'white',
        border: '2px solid #ffd700',
        borderRadius: 3
      }}>
        <Typography variant="h3" sx={{ 
          fontWeight: 800, 
          color: '#ffd700',
          textAlign: 'center',
          textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
        }}>
          📊 Dashboard Ejecutivo
        </Typography>
        <Typography variant="h6" sx={{ 
          color: 'rgba(255,255,255,0.8)', 
          textAlign: 'center',
          mt: 1
        }}>
          Análisis en tiempo real de tu negocio
        </Typography>
      </Paper>
      
      {/* KPIs Principales con nuevo diseño */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #1a1a1a 0%, #333333 100%)',
            color: 'white',
            border: '2px solid #ffd700',
            '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 25px rgba(255,215,0,0.3)' }
          }}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <PeopleIcon sx={{ fontSize: 40, color: '#ffd700', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#ffd700', mb: 1 }}>
                {formatNumber(kpis.total_customers || 0)}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                Total Clientes
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)',
            color: 'white',
            border: '2px solid #66bb6a',
            '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 25px rgba(46,125,50,0.3)' }
          }}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <MoneyIcon sx={{ fontSize: 40, color: 'white', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 800, color: 'white', mb: 1 }}>
                {formatCurrency(kpis.average_predicted_spending || 0)}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                Gasto Promedio Predicho
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #f57c00 0%, #ff9800 100%)',
            color: 'white',
            border: '2px solid #ffb74d',
            '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 25px rgba(245,124,0,0.3)' }
          }}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <TrendingUpIcon sx={{ fontSize: 40, color: 'white', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 800, color: 'white', mb: 1 }}>
                {formatNumber(kpis.high_value_customers || 0)}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                Clientes Alto Valor
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #9c27b0 0%, #ba68c8 100%)',
            color: 'white',
            border: '2px solid #ce93d8',
            '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 25px rgba(156,39,176,0.3)' }
          }}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <CampaignIcon sx={{ fontSize: 40, color: 'white', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 800, color: 'white', mb: 1 }}>
                {kpis.active_campaigns || 0}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                Campañas Activas
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Gráficos con nuevo estilo */}
      <Grid container spacing={3}>
        {/* Gráfico principal - Distribución de Gastos */}
        <Grid item xs={12}>
          <Paper sx={{ 
            p: 3, 
            height: 450,
            border: '2px solid #e0e0e0',
            borderRadius: 3,
            '&:hover': { 
              borderColor: '#ffd700',
              boxShadow: '0 4px 20px rgba(255,215,0,0.1)'
            }
          }}>
            <Box display="flex" alignItems="center" mb={2}>
              <MoneyIcon sx={{ mr: 1, color: '#1a1a1a' }} />
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#1a1a1a' }}>
                Distribución de Gastos
              </Typography>
            </Box>
            <SpendingChart data={dashboardData?.spending_distribution || []} />
          </Paper>
        </Grid>
        
        {/* Gráficos secundarios */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ 
            p: 3, 
            height: 450,
            border: '2px solid #e0e0e0',
            borderRadius: 3,
            '&:hover': { 
              borderColor: '#ffd700',
              boxShadow: '0 4px 20px rgba(255,215,0,0.1)'
            }
          }}>
            <Box display="flex" alignItems="center" mb={2}>
              <PeopleIcon sx={{ mr: 1, color: '#1a1a1a' }} />
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#1a1a1a' }}>
                Segmentos de Clientes
              </Typography>
            </Box>
            <SegmentChart data={dashboardData?.segments || []} />
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ 
            p: 3, 
            height: 450,
            border: '2px solid #e0e0e0',
            borderRadius: 3,
            '&:hover': { 
              borderColor: '#ffd700',
              boxShadow: '0 4px 20px rgba(255,215,0,0.1)'
            }
          }}>
            <Box display="flex" alignItems="center" mb={2}>
              <TrendingUpIcon sx={{ mr: 1, color: '#1a1a1a' }} />
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#1a1a1a' }}>
                Distribución por Edad
              </Typography>
            </Box>
            <AgeDistributionChart data={dashboardData?.age_distribution || []} />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
