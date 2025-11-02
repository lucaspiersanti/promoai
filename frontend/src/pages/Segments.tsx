import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
  Schedule as ScheduleIcon,
  Lightbulb as LightbulbIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { getSegmentAnalysis, SegmentAnalysis } from '../services/api';

const Segments: React.FC = () => {
  const { data: segments = [], isLoading, error } = useQuery({
    queryKey: ['segmentAnalysis'],
    queryFn: getSegmentAnalysis,
  });

  const getSegmentColor = (segmentName: string) => {
    switch (segmentName) {
      case 'Alto Valor':
        return '#4caf50';
      case 'Valor Medio':
        return '#ff9800';
      case 'Valor Bajo':
        return '#2196f3';
      case 'Nuevo/Inactivo':
        return '#9e9e9e';
      default:
        return '#9e9e9e';
    }
  };

  const getSegmentIcon = (segmentName: string) => {
    switch (segmentName) {
      case 'Alto Valor':
        return <TrendingUpIcon sx={{ color: '#4caf50' }} />;
      case 'Valor Medio':
        return <MoneyIcon sx={{ color: '#ff9800' }} />;
      case 'Valor Bajo':
        return <PeopleIcon sx={{ color: '#2196f3' }} />;
      case 'Nuevo/Inactivo':
        return <ScheduleIcon sx={{ color: '#9e9e9e' }} />;
      default:
        return <PeopleIcon />;
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Cargando análisis de segmentos...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography color="error">Error al cargar el análisis de segmentos</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Análisis de Segmentos de Clientes
      </Typography>
      
      <Typography variant="body1" color="textSecondary" paragraph>
        Segmentación automática basada en análisis RFM (Recencia, Frecuencia, Valor Monetario)
      </Typography>

      <Grid container spacing={3}>
        {segments.map((segment: SegmentAnalysis) => (
          <Grid item xs={12} md={6} key={segment.segment_name}>
            <Card 
              sx={{ 
                height: '100%',
                border: `2px solid ${getSegmentColor(segment.segment_name)}`,
                '&:hover': {
                  boxShadow: 4,
                },
              }}
            >
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  {getSegmentIcon(segment.segment_name)}
                  <Typography variant="h5" sx={{ ml: 1, fontWeight: 'bold' }}>
                    {segment.segment_name}
                  </Typography>
                  <Chip
                    label={`${segment.customer_count} clientes`}
                    color="primary"
                    size="small"
                    sx={{ ml: 'auto' }}
                  />
                </Box>

                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'grey.50' }}>
                      <Typography variant="h6" color="primary">
                        ${segment.characteristics.avg_spending.toLocaleString()}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Gasto Promedio
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'grey.50' }}>
                      <Typography variant="h6" color="primary">
                        {segment.characteristics.avg_frequency}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Frecuencia Promedio
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'grey.50' }}>
                      <Typography variant="h6" color="primary">
                        {segment.characteristics.avg_recency} días
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Recencia Promedio
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'grey.50' }}>
                      <Typography variant="h6" color="primary">
                        {segment.customer_count}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Total Clientes
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>

                <Box>
                  <Box display="flex" alignItems="center" mb={1}>
                    <LightbulbIcon color="action" sx={{ mr: 1 }} />
                    <Typography variant="h6">
                      Recomendaciones Estratégicas
                    </Typography>
                  </Box>
                  <List dense>
                    {segment.recommendations.map((recommendation, index) => (
                      <ListItem key={index} sx={{ pl: 0 }}>
                        <ListItemIcon sx={{ minWidth: 24 }}>
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              bgcolor: getSegmentColor(segment.segment_name),
                            }}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={recommendation}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Resumen General */}
      <Paper sx={{ p: 3, mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Resumen de Segmentación
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={3}>
            <Box textAlign="center">
              <Typography variant="h4" color="primary">
                {segments.reduce((sum, s) => sum + s.customer_count, 0).toLocaleString()}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Total Clientes Analizados
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box textAlign="center">
              <Typography variant="h4" color="success.main">
                {segments.find(s => s.segment_name === 'Alto Valor')?.customer_count || 0}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Clientes Alto Valor
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box textAlign="center">
              <Typography variant="h4" color="warning.main">
                {segments.find(s => s.segment_name === 'Valor Medio')?.customer_count || 0}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Clientes Valor Medio
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box textAlign="center">
              <Typography variant="h4" color="info.main">
                {(segments.find(s => s.segment_name === 'Valor Bajo')?.customer_count || 0) + 
                 (segments.find(s => s.segment_name === 'Nuevo/Inactivo')?.customer_count || 0)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Oportunidades de Crecimiento
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default Segments;
