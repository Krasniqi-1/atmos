export async function refreshRollups(sql, start, end) {
  return sql`
    INSERT INTO atmos_reading_rollups (
      device_id, bucket_start, sample_count, temperature_min, temperature_avg, temperature_max,
      humidity_min, humidity_avg, humidity_max
    )
    SELECT device_id, date_bin('5 minutes', measured_at, TIMESTAMPTZ '2000-01-01 00:00:00+00'),
      count(*)::integer, min(temperature), avg(temperature), max(temperature),
      min(humidity), avg(humidity), max(humidity)
    FROM atmos_readings
    WHERE measured_at >= ${start}::timestamptz AND measured_at < ${end}::timestamptz
    GROUP BY 1, 2
    ON CONFLICT (device_id, bucket_start) DO UPDATE SET
      sample_count = EXCLUDED.sample_count,
      temperature_min = EXCLUDED.temperature_min,
      temperature_avg = EXCLUDED.temperature_avg,
      temperature_max = EXCLUDED.temperature_max,
      humidity_min = EXCLUDED.humidity_min,
      humidity_avg = EXCLUDED.humidity_avg,
      humidity_max = EXCLUDED.humidity_max
    WHERE NOT atmos_reading_rollups.compacted
    RETURNING device_id, bucket_start`;
}

export async function compactHistory(sql) {
  return sql`
    WITH bounds AS (
      SELECT date_bin('5 minutes', now()-interval '24 hours', timestamptz '2000-01-01') AS cutoff,
        date_bin('5 minutes', now()-interval '1 year', timestamptz '2000-01-01') AS oldest
    ), moved AS (
      DELETE FROM atmos_readings USING bounds WHERE measured_at < cutoff
      RETURNING device_id, measured_at, temperature, humidity
    ), expired AS (
      DELETE FROM atmos_reading_rollups USING bounds WHERE bucket_start < oldest
    )
    INSERT INTO atmos_reading_rollups AS r (device_id,bucket_start,sample_count,temperature_min,
      temperature_avg,temperature_max,humidity_min,humidity_avg,humidity_max,compacted)
    SELECT device_id,date_bin('5 minutes', measured_at,timestamptz '2000-01-01'),count(*)::integer,
      min(temperature),avg(temperature),max(temperature),min(humidity),avg(humidity),max(humidity),true
    FROM moved,bounds WHERE measured_at >= oldest GROUP BY 1,2
    ON CONFLICT (device_id,bucket_start) DO UPDATE SET
      sample_count = excluded.sample_count + CASE WHEN r.compacted THEN r.sample_count ELSE 0 END,
      temperature_avg = CASE WHEN r.compacted THEN (r.temperature_avg*r.sample_count + excluded.temperature_avg*excluded.sample_count)/(r.sample_count+excluded.sample_count) ELSE excluded.temperature_avg END,
      humidity_avg = CASE WHEN r.compacted THEN (r.humidity_avg*r.sample_count + excluded.humidity_avg*excluded.sample_count)/(r.sample_count+excluded.sample_count) ELSE excluded.humidity_avg END,
      temperature_min = least(r.temperature_min,excluded.temperature_min),
      temperature_max = greatest(r.temperature_max,excluded.temperature_max),
      humidity_min = least(r.humidity_min,excluded.humidity_min),
      humidity_max = greatest(r.humidity_max,excluded.humidity_max), compacted = true
    RETURNING bucket_start`;
}
