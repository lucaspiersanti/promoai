import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  SelectChangeEvent,
  CircularProgress,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { predictSpending, PredictionRequest, PredictionResponse } from '../services/api';

const Predictions: React.FC = () => {
  const [formData, setFormData] = useState<PredictionRequest>({
    customer_id: '',
    sexo: 'M',
    edad: 30,
    recencia: 10,
    frecuencia_transacciones: 5,
    monto_promedio_transaccion: 1000,
    categorias_unicas: 3,
    antiguedad_cliente: 365,
  });

  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);

  const predictionMutation = useMutation({
    mutationFn: predictSpending,
    onSuccess: (data) => {
      setPrediction(data);
    },
  });

  const handleInputChange = (field: keyof PredictionRequest) => (
    event: React.ChangeEvent<HTMLInputElement | { value: unknown }>
  ) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
  };

  const handleSelectChange = (field: keyof PredictionRequest) => (
    event: SelectChangeEvent<string>
  ) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    predictionMutation.mutate(formData);
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'Alto Valor':
        return '#4caf50';
      case 'Valor Medio':
        return '#ff9800';
      case 'Valor Bajo':
        return '#2196f3';
      default:
        return '#9e9e9e';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Predicción de Gasto de Clientes
      </Typography>

      <Grid container spacing={3}>
        {/* Formulario de Predicción */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Datos del Cliente
            </Typography>
            
            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="ID Cliente (opcional)"
                    value={formData.customer_id}
                    onChange={handleInputChange('customer_id')}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Sexo</InputLabel>
                    <Select
                      value={formData.sexo}
                      onChange={handleSelectChange('sexo')}
                      label="Sexo"
                    >
                      <MenuItem value="M">Masculino</MenuItem>
                      <MenuItem value="F">Femenino</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Edad"
                    value={formData.edad}
                    onChange={handleInputChange('edad')}
                    inputProps={{ min: 18, max: 100 }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Recencia (días)"
                    value={formData.recencia}
                    onChange={handleInputChange('recencia')}
                    inputProps={{ min: 1 }}
                    helperText="Días desde la última transacción"
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Frecuencia de Transacciones"
                    value={formData.frecuencia_transacciones}
                    onChange={handleInputChange('frecuencia_transacciones')}
                    inputProps={{ min: 1 }}
                    helperText="Total de transacciones"
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Monto Promedio por Transacción"
                    value={formData.monto_promedio_transaccion}
                    onChange={handleInputChange('monto_promedio_transaccion')}
                    inputProps={{ min: 0, step: 0.01 }}
                    helperText="Gasto promedio por transacción"
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Categorías Únicas"
                    value={formData.categorias_unicas}
                    onChange={handleInputChange('categorias_unicas')}
                    inputProps={{ min: 1 }}
                    helperText="Número de categorías diferentes"
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Antigüedad Cliente (días)"
                    value={formData.antiguedad_cliente}
                    onChange={handleInputChange('antiguedad_cliente')}
                    inputProps={{ min: 1 }}
                    helperText="Días como cliente del banco"
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    size="large"
                    disabled={predictionMutation.isLoading}
                    startIcon={predictionMutation.isLoading ? <CircularProgress size={20} /> : null}
                  >
                    {predictionMutation.isLoading ? 'Prediciendo...' : 'Predecir Gasto'}
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>

        {/* Resultado de la Predicción */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Resultado de la Predicción
            </Typography>
            
            {predictionMutation.isError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Error al realizar la predicción. Por favor, intente nuevamente.
              </Alert>
            )}
            
            {prediction && (
              <Box>
                <Card sx={{ mb: 2, border: `2px solid ${getSegmentColor(prediction.segment)}` }}>
                  <CardContent>
                    <Typography variant="h4" component="div" gutterBottom>
                      ${prediction.predicted_spending.toLocaleString()}
                    </Typography>
                    <Typography color="textSecondary" gutterBottom>
                      Gasto Predicho
                    </Typography>
                    
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body1">
                        <strong>Segmento:</strong> 
                        <span style={{ color: getSegmentColor(prediction.segment), marginLeft: 8 }}>
                          {prediction.segment}
                        </span>
                      </Typography>
                      
                      <Typography variant="body1" sx={{ mt: 1 }}>
                        <strong>Confianza:</strong> {(prediction.confidence_score * 100).toFixed(1)}%
                      </Typography>
                      
                      <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                        Modelo: {prediction.model_version}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
                
                {/* Recomendaciones basadas en el segmento */}
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Recomendaciones
                    </Typography>
                    {prediction.segment === 'Alto Valor' && (
                      <Box>
                        <Typography variant="body2" paragraph>
                          • Programa VIP con beneficios exclusivos
                        </Typography>
                        <Typography variant="body2" paragraph>
                          • Asesoramiento financiero personalizado
                        </Typography>
                        <Typography variant="body2" paragraph>
                          • Productos premium y servicios concierge
                        </Typography>
                      </Box>
                    )}
                    {prediction.segment === 'Valor Medio' && (
                      <Box>
                        <Typography variant="body2" paragraph>
                          • Programas de cashback y recompensas
                        </Typography>
                        <Typography variant="body2" paragraph>
                          • Ofertas de upgrade a productos premium
                        </Typography>
                        <Typography variant="body2" paragraph>
                          • Cross-selling de productos complementarios
                        </Typography>
                      </Box>
                    )}
                    {(prediction.segment === 'Valor Bajo' || prediction.segment === 'Nuevo/Inactivo') && (
                      <Box>
                        <Typography variant="body2" paragraph>
                          • Educación financiera y consejos de ahorro
                        </Typography>
                        <Typography variant="body2" paragraph>
                          • Productos básicos con tarifas competitivas
                        </Typography>
                        <Typography variant="body2" paragraph>
                          • Incentivos para aumentar frecuencia de uso
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Box>
            )}
            
            {!prediction && !predictionMutation.isLoading && (
              <Typography color="textSecondary" textAlign="center" sx={{ py: 4 }}>
                Complete el formulario y haga clic en "Predecir Gasto" para ver los resultados
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Predictions;
