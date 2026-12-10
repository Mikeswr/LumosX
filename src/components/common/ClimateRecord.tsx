import React from 'react';
import climate from '../../data/climate.json';

// Data comes from EarthScope (scripts/export_lumosx.py). Do not edit climate.json by hand.
const SHOWN = [
  { key: 'T2M', title: 'Average air temperature', unit: '°C' },
  { key: 'PRECTOTCORR', title: 'Average daily rainfall', unit: 'mm per day' },
  { key: 'ALLSKY_SFC_SW_DWN', title: 'Sunlight energy reaching the ground', unit: 'kWh per m² per day' },
] as const;

type Result = { first_year: number; last_year: number; sen_per_decade: number; sen_ci_low_per_decade: number; sen_ci_high_per_decade: number; evidence_class: string };
const TOWN_DATA: Record<string, { variables: Record<string, Result> }> = climate.towns;

export const ClimateRecord: React.FC<{ townId: string; townName: string }> = ({ townId, townName }) => {
  const data = TOWN_DATA[townId];
  if (!data) return null;
  return (
    <div className="bg-surface shadow-sm border border-line rounded-2xl p-5 space-y-4">
      <h3 className="text-base font-bold text-ink">Long-term climate record near {townName}</h3>
      <dl className="space-y-3">
        {SHOWN.map(({ key, title, unit }) => {
          const r = data.variables[key];
          if (!r) return null;
          const clear = r.evidence_class === 'significant_after_fdr';
          return (
            <div key={key}>
              <dt className="text-sm font-semibold text-ink">{title}, {r.first_year} to {r.last_year}</dt>
              <dd className="text-sm text-ink-2">
                {clear
                  ? `${r.sen_per_decade > 0 ? 'Rising' : 'Falling'} by about ${Math.abs(r.sen_per_decade).toFixed(2)} ${unit} every 10 years (95% range of change: ${r.sen_ci_low_per_decade.toFixed(2)} to ${r.sen_ci_high_per_decade.toFixed(2)}).`
                  : 'No clear long-term trend detected. This does not prove that nothing changed.'}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="text-xs text-ink-3">These are NASA POWER estimates from satellite and model data for one point near the town, not weather station measurements. They cover a much wider area than the pictures and do not explain what you see in them.</p>
      <a href={climate.dashboard} target="_blank" rel="noreferrer" className="text-sm text-brand underline">See the methods and full results on EarthScope</a>
    </div>
  );
};
