/**
 * dataAggregator.js
 * 
 * Groups raw CSV pollution records by identical location and type.
 * Averages their pollution value and keeps the latest timestamp to 
 * produce a clean, deduplicated dataset for the frontend maps and charts.
 */

exports.aggregateData = (rawData) => {
  // Group by a unique key: "district|station_name|type"
  const grouped = rawData.reduce((acc, row) => {
    const key = `${row.district}|${row.station_name}|${row.type}`;
    if (!acc[key]) {
      acc[key] = {
        ...row,
        _count: 1,
        _sum: parseFloat(row.value) || 0,
        _doSum: parseFloat(row.do) || 0, // Track DO sum
        timestamp: new Date(row.timestamp)
      };
    } else {
      acc[key]._count += 1;
      acc[key]._sum += (parseFloat(row.value) || 0);
      acc[key]._doSum += (parseFloat(row.do) || 0); // Accumulate DO
      
      const rowDate = new Date(row.timestamp);
      if (rowDate > acc[key].timestamp) {
        acc[key].timestamp = rowDate;
      }
    }
    return acc;
  }, {});

  // Convert the grouped mapping back to an array and resolve the averages
  const aggregatedArray = Object.values(grouped).map(group => {
    const averageValue = group._sum / group._count;
    const averageDo = group._doSum / group._count;
    
    // Create a clean record without our tracking fields
    const { _count, _sum, _doSum, ...cleanRecord } = group;
    cleanRecord.value = Number(averageValue.toFixed(2));
    if (group.type === 'water') {
      cleanRecord.do = Number(averageDo.toFixed(2));
    }
    cleanRecord.observations = _count;
    
    return cleanRecord;
  });

  // console.log(`[Aggregator] Compressed ${rawData.length} rows into ${aggregatedArray.length} unique locations.`);
  return aggregatedArray;
};
