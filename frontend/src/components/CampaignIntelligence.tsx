import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboardData } from '../services/api';
import { 
  formatCurrency, 
  formatNumber, 
  formatPercentage, 
  formatConfidence,
  getSegmentColor,
  getSegmentBackgroundColor,
  formatROI
} from '../utils/formatters';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Paper,
  Slider,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  Button,
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  AttachMoney as AttachMoneyIcon,
  ExpandMore as ExpandMoreIcon,
  Lightbulb as LightbulbIcon,
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
} from '@mui/icons-material';

interface SegmentPrediction {
  segment: string;
  customer_count: number;
  predicted_total_spending: number;
  avg_predicted_spending: number;
  confidence: number;
  recommended_budget: number;
  estimated_roi: number;
}

interface CampaignRecommendation {
  id: string;
  title: string;
  description: string;
  target_segments: string[];
  priority: 'high' | 'medium' | 'low';
  estimated_roi: number;
  reasoning: string;
}

const CampaignIntelligence: React.FC = () => {
  const [totalBudget, setTotalBudget] = useState(500000);
  const [segmentPredictions, setSegmentPredictions] = useState<SegmentPrediction[]>([]);

  // Obtener datos reales del dashboard (solo este endpoint)
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['dashboardData'],
    queryFn: getDashboardData,
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: 1, // Solo 1 reintento
  });

  // Calcular predicciones usando datos reales o fallback estático
  useEffect(() => {
    let segmentsToUse;

    // Usar datos reales si están disponibles, sino usar fallback estático
    if (dashboardData?.segments && dashboardData.segments.length > 0) {
      console.log('📊 Usando datos REALES del backend:', dashboardData.segments.length, 'segmentos');
      segmentsToUse = dashboardData.segments;
    } else {
      console.log('📊 Usando datos ESTÁTICOS (fallback)');
      // Fallback con datos estáticos basados en el CSV inicial
      segmentsToUse = [
        {
          segment_name: 'Alto Valor',
          customer_count: 1250,
          avg_spending: 2000,
          avg_recency: 30,
          avg_frequency: 15,
        },
        {
          segment_name: 'Valor Medio', 
          customer_count: 3200,
          avg_spending: 562.5,
          avg_recency: 45,
          avg_frequency: 8,
        },
        {
          segment_name: 'Valor Bajo',
          customer_count: 2100,
          avg_spending: 200,
          avg_recency: 60,
          avg_frequency: 4,
        },
        {
          segment_name: 'En Riesgo',
          customer_count: 850,
          avg_spending: 211.8,
          avg_recency: 120,
          avg_frequency: 2,
        },
      ];
    }

    const calculatedPredictions: SegmentPrediction[] = segmentsToUse.map((segment) => {
      // CÁLCULOS basados en datos reales o estáticos
      const growth_factor = getGrowthFactor(segment.segment_name);
      const avg_predicted_spending = segment.avg_spending * growth_factor;
      const predicted_total_spending = segment.customer_count * avg_predicted_spending;
      
      // ESTIMACIONES de marketing (basadas en reglas de negocio)
      const recommended_budget = calculateRecommendedBudget(predicted_total_spending, segment.segment_name);
      const estimated_roi = calculateEstimatedROI(segment.segment_name);
      const confidence = calculateConfidence(segment.segment_name, segment.avg_recency, segment.avg_frequency);

      return {
        segment: segment.segment_name,
        customer_count: segment.customer_count,
        predicted_total_spending,
        avg_predicted_spending,
        confidence,
        recommended_budget,
        estimated_roi,
      };
    });
    
    setSegmentPredictions(calculatedPredictions);
  }, [dashboardData]);

  // Funciones de cálculo basadas en reglas de negocio
  const getGrowthFactor = (segment: string): number => {
    // Factor de crecimiento basado en análisis histórico por segmento
    switch (segment) {
      case 'Alto Valor': return 1.15; // 15% crecimiento esperado
      case 'Valor Medio': return 1.08; // 8% crecimiento esperado
      case 'Valor Bajo': return 1.05; // 5% crecimiento esperado
      default: return 1.02; // 2% crecimiento mínimo
    }
  };

  const calculateRecommendedBudget = (predictedRevenue: number, segment: string): number => {
    // Presupuesto como % de ingresos predichos, ajustado por segmento
    const budgetPercentage = {
      'Alto Valor': 0.08, // 8% para alto valor (mayor inversión)
      'Valor Medio': 0.06, // 6% para valor medio
      'Valor Bajo': 0.04, // 4% para valor bajo
    }[segment] || 0.03; // 3% por defecto
    
    return predictedRevenue * budgetPercentage;
  };

  const calculateEstimatedROI = (segment: string): number => {
    // ROI histórico promedio por segmento (basado en campañas pasadas)
    return {
      'Alto Valor': 24.5,
      'Valor Medio': 18.2,
      'Valor Bajo': 12.8,
    }[segment] || 8.5;
  };

  const calculateConfidence = (segment: string, recency: number, frequency: number): number => {
    // Confianza basada en recencia y frecuencia (métricas RFM reales)
    let baseConfidence = 0.85;
    
    // Ajustar por recencia (menor recencia = mayor confianza)
    if (recency < 30) baseConfidence += 0.1;
    else if (recency > 90) baseConfidence -= 0.15;
    
    // Ajustar por frecuencia (mayor frecuencia = mayor confianza)
    if (frequency > 10) baseConfidence += 0.05;
    else if (frequency < 3) baseConfidence -= 0.1;
    
    // Ajustar por segmento
    const segmentAdjustment = {
      'Alto Valor': 0.05,
      'Valor Medio': 0.02,
      'Valor Bajo': -0.05,
    }[segment] || -0.1;
    
    return Math.max(0.5, Math.min(0.99, baseConfidence + segmentAdjustment));
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'Alto Valor': return '#4caf50';
      case 'Valor Medio': return '#ff9800';
      case 'Valor Bajo': return '#2196f3';
      case 'En Riesgo': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  // Generar recomendaciones dinámicas basadas en datos reales
  const generateRecommendations = (): CampaignRecommendation[] => {
    if (!segmentPredictions.length) return [];
    
    const recs: CampaignRecommendation[] = [];
    
    // Buscar segmentos con baja confianza o en riesgo
    const lowConfidenceSegments = segmentPredictions.filter(seg => seg.confidence < 0.8);
    if (lowConfidenceSegments.length > 0) {
      recs.push({
        id: '1',
        title: 'Campaña de Retención Urgente',
        description: `Activar programa especial para ${lowConfidenceSegments.length} segmento(s) con baja confianza`,
        target_segments: lowConfidenceSegments.map(seg => seg.segment),
        priority: 'high',
        estimated_roi: 15.2,
        reasoning: `Detectamos ${lowConfidenceSegments.reduce((sum, seg) => sum + seg.customer_count, 0)} clientes en riesgo. Inversión preventiva puede recuperar ingresos.`,
      });
    }
    
    // Buscar oportunidades de alto ROI
    const highROISegments = segmentPredictions.filter(seg => seg.estimated_roi > 20);
    if (highROISegments.length > 0) {
      recs.push({
        id: '2',
        title: 'Maximizar Segmentos de Alto ROI',
        description: `Incrementar inversión en segmentos con ROI superior al 20%`,
        target_segments: highROISegments.map(seg => seg.segment),
        priority: 'high',
        estimated_roi: Math.max(...highROISegments.map(seg => seg.estimated_roi)),
        reasoning: `Segmentos con ROI promedio de ${(highROISegments.reduce((sum, seg) => sum + seg.estimated_roi, 0) / highROISegments.length).toFixed(1)}% - oportunidad de maximizar retornos.`,
      });
    }
    
    // Recomendación general basada en el segmento más grande
    const largestSegment = segmentPredictions.reduce((max, seg) => 
      seg.customer_count > max.customer_count ? seg : max, segmentPredictions[0]);
    
    if (largestSegment) {
      recs.push({
        id: '3',
        title: `Programa Masivo para ${largestSegment.segment}`,
        description: `Campaña dirigida al segmento más grande (${largestSegment.customer_count.toLocaleString()} clientes)`,
        target_segments: [largestSegment.segment],
        priority: 'medium',
        estimated_roi: largestSegment.estimated_roi,
        reasoning: `El segmento ${largestSegment.segment} representa el mayor volumen de clientes con potencial de $${(largestSegment.predicted_total_spending / 1000000).toFixed(1)}M.`,
      });
    }
    
    return recs;
  };

  const recommendations = generateRecommendations();
  const totalPredictedRevenue = segmentPredictions.reduce((sum, seg) => sum + seg.predicted_total_spending, 0);
  const totalRecommendedBudget = segmentPredictions.reduce((sum, seg) => sum + seg.recommended_budget, 0);
  const overallROI = totalRecommendedBudget > 0 ? ((totalPredictedRevenue - totalRecommendedBudget) / totalRecommendedBudget) * 100 : 0;

  // Determinar si estamos usando datos reales o estáticos
  const usingRealData = dashboardData?.segments && dashboardData.segments.length > 0;

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
        <Typography>Cargando datos reales del dashboard...</Typography>
      </Box>
    );
  }


  return (
    <Box>
      {/* Mensaje informativo sobre el origen de los datos */}
      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="body2">
            ⚠️ No se pudieron cargar datos reales del backend. Usando datos estáticos como fallback.
          </Typography>
        </Alert>
      )}
      
      {!error && usingRealData && (
        <Alert severity="success" sx={{ mb: 2 }}>
          <Typography variant="body2">
            ✅ Usando datos reales actualizados del backend ({dashboardData?.segments?.length} segmentos cargados).
          </Typography>
        </Alert>
      )}

      {/* Resumen Inteligente */}
      <Paper sx={{ 
        p: 3, 
        mb: 3, 
        background: 'linear-gradient(135deg, #1a1a1a 0%, #333333 100%)', 
        color: 'white',
        border: '2px solid #ffd700',
        borderRadius: 3
      }}>
        <Box display="flex" alignItems="center" justify="space-between" mb={2}>
          <Box display="flex" alignItems="center">
            <PsychologyIcon sx={{ mr: 1, fontSize: 30, color: '#ffd700' }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'white' }}>
              Inteligencia de Campañas
            </Typography>
          </Box>
          <Chip 
            label={usingRealData ? "DATOS REALES" : "DATOS ESTÁTICOS"} 
            sx={{ 
              backgroundColor: usingRealData ? '#2e7d32' : '#ffd700',
              color: usingRealData ? 'white' : '#1a1a1a',
              fontWeight: 'bold',
              fontSize: '0.75rem'
            }}
          />
        </Box>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={4}>
            <Typography variant="h3" sx={{ color: '#ffd700', fontWeight: 800 }}>
              {formatCurrency(totalPredictedRevenue)}
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              Ingresos Predichos
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h3" sx={{ color: '#ffd700', fontWeight: 800 }}>
              {formatPercentage(overallROI, 1)}
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              ROI Estimado
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h3" sx={{ color: '#ffd700', fontWeight: 800 }}>
              {formatNumber(segmentPredictions.reduce((sum, seg) => sum + seg.customer_count, 0))}
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              Clientes Alcanzables
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Predicciones por Segmento */}
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <AttachMoneyIcon sx={{ mr: 1 }} />
        Predicciones por Segmento RFM
      </Typography>
      
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {segmentPredictions.map((prediction) => (
          <Grid item xs={12} sm={6} md={3} key={prediction.segment}>
            <Card sx={{ 
              height: '100%',
              border: `2px solid ${getSegmentColor(prediction.segment)}`,
              backgroundColor: getSegmentBackgroundColor(prediction.segment),
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: `0 8px 25px ${getSegmentColor(prediction.segment)}20`,
              }
            }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Chip
                    label={prediction.segment}
                    sx={{ 
                      backgroundColor: getSegmentColor(prediction.segment),
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: '0.75rem'
                    }}
                  />
                  <Typography variant="body2" sx={{ fontSize: '1.2rem' }}>
                    {prediction.confidence > 0.8 ? '🟢' : prediction.confidence > 0.6 ? '🟡' : '🔴'}
                  </Typography>
                </Box>
                
                <Typography variant="h5" gutterBottom sx={{ 
                  fontWeight: 700, 
                  color: getSegmentColor(prediction.segment)
                }}>
                  {formatCurrency(prediction.predicted_total_spending)}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" gutterBottom sx={{ fontWeight: 500 }}>
                  {formatNumber(prediction.customer_count)} clientes
                </Typography>
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Promedio: {formatCurrency(prediction.avg_predicted_spending)}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Confianza: {formatConfidence(prediction.confidence)}
                </Typography>
                
                <Divider sx={{ my: 1.5, backgroundColor: getSegmentColor(prediction.segment), opacity: 0.3 }} />
                
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" sx={{ 
                    color: '#1a1a1a', 
                    fontWeight: 600,
                    fontSize: '0.8rem'
                  }}>
                    Presupuesto: {formatCurrency(prediction.recommended_budget)}
                  </Typography>
                  
                  <Typography variant="body2" sx={{ 
                    color: formatROI(prediction.estimated_roi).color,
                    fontWeight: 700,
                    fontSize: '0.85rem'
                  }}>
                    ROI: {formatROI(prediction.estimated_roi).text}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      {/* Recomendaciones Inteligentes */}
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <LightbulbIcon sx={{ mr: 1 }} />
        Recomendaciones Inteligentes
      </Typography>
      
      {recommendations.map((rec) => (
        <Accordion key={rec.id} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box display="flex" alignItems="center" width="100%">
              <Box flexGrow={1}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  {rec.title}
                </Typography>
                <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                  <Chip
                    label={rec.priority.toUpperCase()}
                    color={getPriorityColor(rec.priority) as any}
                    size="small"
                  />
                  <Typography variant="body2" color="success.main">
                    ROI: {rec.estimated_roi}%
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Segmentos: {rec.target_segments.join(', ')}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" paragraph>
              {rec.description}
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Análisis:</strong> {rec.reasoning}
              </Typography>
            </Alert>
            <Button variant="contained" size="small">
              Crear Campaña
            </Button>
          </AccordionDetails>
        </Accordion>
      ))}

      {/* Simulador de Presupuesto */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Simulador de Presupuesto
        </Typography>
        
        <Typography variant="body2" gutterBottom>
          Presupuesto Total: ${totalBudget.toLocaleString()}
        </Typography>
        
        <Slider
          value={totalBudget}
          onChange={(_, value) => setTotalBudget(value as number)}
          min={100000}
          max={1000000}
          step={50000}
          marks={[
            { value: 100000, label: '$100K' },
            { value: 500000, label: '$500K' },
            { value: 1000000, label: '$1M' },
          ]}
          sx={{ mb: 2 }}
        />
        
        <Grid container spacing={2}>
          {segmentPredictions.map((seg) => {
            const allocation = (seg.recommended_budget / totalRecommendedBudget) * totalBudget;
            const projectedRevenue = (allocation / seg.recommended_budget) * seg.predicted_total_spending;
            const roi = ((projectedRevenue - allocation) / allocation) * 100;
            
            return (
              <Grid item xs={12} sm={6} md={3} key={seg.segment}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2" gutterBottom>
                      {seg.segment}
                    </Typography>
                    <Typography variant="h6" color="primary">
                      ${(allocation / 1000).toFixed(0)}K
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Proyección: ${(projectedRevenue / 1000).toFixed(0)}K
                    </Typography>
                    <Typography variant="body2" color={roi > 15 ? 'success.main' : 'warning.main'}>
                      ROI: {roi.toFixed(1)}%
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Paper>
    </Box>
  );
};

export default CampaignIntelligence;
