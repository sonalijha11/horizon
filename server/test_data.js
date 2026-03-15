const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

const dataAggregator = {
  aggregateData: (rawData) => {
    const grouped = rawData.reduce((acc, row) => {
      const key = `${row.district}|${row.station_name}|${row.type}`;
      if (!acc[key]) {
        acc[key] = {
          ...row,
          _count: 1,
          _sum: parseFloat(row.value) || 0,
          _doSum: parseFloat(row.do) || 0,
          timestamp: new Date(row.timestamp)
        };
      } else {
        acc[key]._count += 1;
        acc[key]._sum += (parseFloat(row.value) || 0);
        acc[key]._doSum += (parseFloat(row.do) || 0);
        const rowDate = new Date(row.timestamp);
        if (rowDate > acc[key].timestamp) acc[key].timestamp = rowDate;
      }
      return acc;
    }, {});
    return Object.values(grouped).map(group => {
      const averageValue = group._sum / group._count;
      const averageDo = group._doSum / group._count;
      const { _count, _sum, _doSum, ...cleanRecord } = group;
      cleanRecord.value = Number(averageValue.toFixed(2));
      if (group.type === 'water') cleanRecord.do = Number(averageDo.toFixed(2));
      return cleanRecord;
    });
  }
};

const rows = [];
fs.createReadStream('C:/Users/sonal/Documents/Prithvinet2/server/data/water_pollution.csv')
  .pipe(csv())
  .on('data', (row) => {
    if(!row.Date || !row.District) return;
    rows.push({
      type: 'water',
      district: row.District,
      station_name: row.Monitoring_Station,
      latitude: parseFloat(row.Latitude),
      longitude: parseFloat(row.Longitude),
      value: parseFloat(row.pH) || 7.0,
      timestamp: new Date(row.Date),
      do: parseFloat(row.Dissolved_Oxygen_mg_L) || 0
    });
  })
  .on('end', () => {
    console.log('Total Raw Rows:', rows.length);
    if (rows.length > 0) {
        console.log('First Row Sample:', JSON.stringify(rows[0], null, 2));
        const aggregated = dataAggregator.aggregateData(rows);
        console.log('Aggregated Count:', aggregated.length);
        if (aggregated.length > 0) {
            console.log('Aggregated Sample:', JSON.stringify(aggregated[0], null, 2));
        }
    }
  });
