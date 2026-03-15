require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');

const User = require('./models/User');
const MonitoringStation = require('./models/MonitoringStation');
const PollutionData = require('./models/PollutionData');
const Alert = require('./models/Alert');

const seed = async () => {
  await connectDB();

  // Clean existing data
  await User.deleteMany({});
  await MonitoringStation.deleteMany({});
  await PollutionData.deleteMany({});
  await Alert.deleteMany({});

  console.log('🗑️  Cleared existing data');

  // Users
  await User.create([
    { name: 'Admin Operator', email: 'operator@prithvinet.com', password: 'Operator@123', role: 'operator' },
    { name: 'Rahul Citizen', email: 'citizen@prithvinet.com', password: 'Citizen@123', role: 'citizen' },
  ]);
  console.log('✅ Users seeded');

  // Monitoring Stations (across India)
  const stations = await MonitoringStation.insertMany([
    { name: 'Delhi Air Monitor', location: { lat: 28.6139, lng: 77.2090 }, district: 'New Delhi', type: 'air', status: 'active' },
    { name: 'Yamuna Water Station', location: { lat: 28.6448, lng: 77.2167 }, district: 'New Delhi', type: 'water', status: 'active' },
    { name: 'Connaught Place Noise', location: { lat: 28.6315, lng: 77.2167 }, district: 'New Delhi', type: 'noise', status: 'active' },
    { name: 'Mumbai AQI Station', location: { lat: 19.0760, lng: 72.8777 }, district: 'Mumbai', type: 'air', status: 'active' },
    { name: 'Mithi River Monitor', location: { lat: 19.0620, lng: 72.8350 }, district: 'Mumbai', type: 'water', status: 'active' },
    { name: 'Bangalore Air Quality', location: { lat: 12.9716, lng: 77.5946 }, district: 'Bangalore', type: 'air', status: 'active' },
    { name: 'Bellandur Lake Monitor', location: { lat: 12.9261, lng: 77.6468 }, district: 'Bangalore', type: 'water', status: 'active' },
    { name: 'Chennai Air Station', location: { lat: 13.0827, lng: 80.2707 }, district: 'Chennai', type: 'air', status: 'active' },
    { name: 'Cooum River Station', location: { lat: 13.0780, lng: 80.2785 }, district: 'Chennai', type: 'water', status: 'active' },
    { name: 'Kolkata Air Monitor', location: { lat: 22.5726, lng: 88.3639 }, district: 'Kolkata', type: 'air', status: 'active' },
    { name: 'Delhi Noise Highway', location: { lat: 28.5530, lng: 77.2473 }, district: 'New Delhi', type: 'noise', status: 'active' },
    { name: 'Pune Air Monitor', location: { lat: 18.5204, lng: 73.8567 }, district: 'Pune', type: 'air', status: 'active' },
  ]);
  console.log('✅ Stations seeded');

  // Pollution Data - generate 7 days of hourly data
  const pollutionReadings = [];
  const now = new Date();
  const days = 7;

  for (let d = days; d >= 0; d--) {
    for (let h = 0; h < 24; h += 4) {
      const ts = new Date(now - d * 86400000 - h * 3600000);
      // Air data
      pollutionReadings.push({ stationId: stations[0]._id, parameter: 'AQI', value: Math.floor(Math.random() * 120 + 80), unit: 'AQI', timestamp: ts, type: 'air' });
      pollutionReadings.push({ stationId: stations[3]._id, parameter: 'AQI', value: Math.floor(Math.random() * 90 + 50), unit: 'AQI', timestamp: ts, type: 'air' });
      pollutionReadings.push({ stationId: stations[5]._id, parameter: 'AQI', value: Math.floor(Math.random() * 60 + 40), unit: 'AQI', timestamp: ts, type: 'air' });
      pollutionReadings.push({ stationId: stations[7]._id, parameter: 'AQI', value: Math.floor(Math.random() * 100 + 60), unit: 'AQI', timestamp: ts, type: 'air' });
      // Water data
      pollutionReadings.push({ stationId: stations[1]._id, parameter: 'pH', value: +(Math.random() * 2 + 6).toFixed(1), unit: 'pH', timestamp: ts, type: 'water' });
      pollutionReadings.push({ stationId: stations[4]._id, parameter: 'Turbidity', value: Math.floor(Math.random() * 50 + 20), unit: 'NTU', timestamp: ts, type: 'water' });
      // Noise data
      pollutionReadings.push({ stationId: stations[2]._id, parameter: 'dB', value: Math.floor(Math.random() * 30 + 60), unit: 'dB', timestamp: ts, type: 'noise' });
      pollutionReadings.push({ stationId: stations[10]._id, parameter: 'dB', value: Math.floor(Math.random() * 25 + 70), unit: 'dB', timestamp: ts, type: 'noise' });
    }
  }
  await PollutionData.insertMany(pollutionReadings);
  console.log(`✅ Pollution data seeded (${pollutionReadings.length} readings)`);

  // Alerts
  await Alert.insertMany([
    { type: 'air', level: 'critical', message: 'AQI exceeded 200 in New Delhi – hazardous conditions', district: 'New Delhi', timestamp: new Date(now - 3600000) },
    { type: 'water', level: 'high', message: 'pH level critically low in Yamuna River at 5.2', district: 'New Delhi', timestamp: new Date(now - 7200000) },
    { type: 'noise', level: 'medium', message: 'Noise level above 85dB at Connaught Place', district: 'New Delhi', timestamp: new Date(now - 10800000) },
    { type: 'air', level: 'high', message: 'PM2.5 concentration high in Mumbai Industrial Zone', district: 'Mumbai', timestamp: new Date(now - 14400000) },
    { type: 'water', level: 'critical', message: 'Bellandur Lake foam detected – toxic levels', district: 'Bangalore', timestamp: new Date(now - 18000000) },
    { type: 'air', level: 'low', message: 'AQI improving in Chennai after rain', district: 'Chennai', timestamp: new Date(now - 21600000) },
  ]);
  console.log('✅ Alerts seeded');

  console.log('\n🎉 Database seeded successfully!');
  console.log('📧 Operator: operator@prithvinet.com | Password: Operator@123');
  console.log('📧 Citizen:  citizen@prithvinet.com  | Password: Citizen@123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
