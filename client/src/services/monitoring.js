import API from './api';

export const fetchAirData  = () => API.get('/pollution/air').then(r => r.data);
export const fetchWaterData = () => API.get('/pollution/water').then(r => r.data);
export const fetchNoiseData = () => API.get('/pollution/noise').then(r => r.data);
export const fetchMapData   = (type) => API.get(`/pollution/map${type ? `?type=${type}` : ''}`).then(r => r.data);
export const fetchStations  = (type) => API.get(`/stations${type ? `?type=${type}` : ''}`).then(r => r.data);
export const fetchAlerts    = () => API.get('/alerts').then(r => r.data);
export const fetchStats     = () => API.get('/monitoring/stats').then(r => r.data);
export const submitContact  = (data) => API.post('/contact', data).then(r => r.data);
export const addStation     = (data) => API.post('/stations', data).then(r => r.data);
export const uploadReading  = (data) => API.post('/monitoring', data).then(r => r.data);

// Trend endpoints
export const fetchAirTrend      = () => API.get('/trends/air').then(r => r.data);
export const fetchWaterTrend    = () => API.get('/trends/water').then(r => r.data);
export const fetchNoiseTrend    = () => API.get('/trends/noise').then(r => r.data);
export const fetchCombinedTrend = () => API.get('/trends/combined').then(r => r.data);
export const fetchDistrictComparison = (type) => API.get(`/trends/district?type=${type}`).then(r => r.data);
export const fetchDataAlerts    = () => API.get('/trends/alerts').then(r => r.data);

// AI endpoints
export const fetchPollutionForecast = (district) => API.get(`/ai/pollution-forecast${district ? `?district=${district}` : ''}`).then(r => r.data);
export const postComplianceCheck = (data) => API.post('/ai/compliance-check', data).then(r => r.data);
export const fetchDistrictRisk = () => API.get('/ai/district-risk').then(r => r.data);
export const postSensorData = (data) => API.post('/sensors/data', data).then(r => r.data);

