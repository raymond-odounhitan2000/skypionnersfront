
import React, { FC } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { LocationData, PollutantData } from '../types';
import { AQI_LEVELS, IconWind, IconTemp, IconHumidity } from '../constants';

const getAqiInfo = (aqi: number) => {
  if (aqi <= 50) return AQI_LEVELS.GOOD;
  if (aqi <= 100) return AQI_LEVELS.MODERATE;
  if (aqi <= 150) return AQI_LEVELS.UNHEALTHY_SENSITIVE;
  if (aqi <= 200) return AQI_LEVELS.UNHEALTHY;
  if (aqi <= 300) return AQI_LEVELS.VERY_UNHEALTHY;
  return AQI_LEVELS.HAZARDOUS;
};

const AQIGauge: FC<{ aqi: number }> = ({ aqi }) => {
  const aqiInfo = getAqiInfo(aqi);
  const rotation = Math.min(Math.max((aqi / 300) * 180, 0), 180);

  return (
    <div className="relative w-full max-w-sm mx-auto flex flex-col items-center justify-center p-4">
      <div className="relative w-64 h-32 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute w-full h-full rounded-t-full border-t-[40px] border-l-[40px] border-r-[40px] border-green-500/30" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}></div>
          <div className="absolute w-full h-full rounded-t-full border-t-[40px] border-l-[40px] border-r-[40px] border-yellow-500/30" style={{ clipPath: 'polygon(15% 0, 85% 0, 85% 100%, 15% 100%)', transform: 'rotate(30deg) scale(1.02) translate(0px, 14px)' }}></div>
          <div className="absolute w-full h-full rounded-t-full border-t-[40px] border-l-[40px] border-r-[40px] border-orange-500/30" style={{ clipPath: 'polygon(30% 0, 70% 0, 70% 100%, 30% 100%)', transform: 'rotate(60deg) scale(1.05) translate(-1px, 20px)'}}></div>
          <div className="absolute w-full h-full rounded-t-full border-t-[40px] border-l-[40px] border-r-[40px] border-red-500/30" style={{ clipPath: 'polygon(45% 0, 55% 0, 55% 100%, 45% 100%)', transform: 'rotate(90deg) scale(1.07) translate(0px, 26px)'}}></div>
        </div>
      </div>
       <div 
        className="absolute bottom-16 w-2 h-32 bg-slate-200 rounded-t-full origin-bottom transition-transform duration-1000"
        style={{ transform: `rotate(${rotation - 90}deg)` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-200 border-2 border-slate-800"></div>
      </div>
      <div className="absolute bottom-12 flex flex-col items-center">
        <span className={`text-6xl font-bold ${aqiInfo.textColor}`}>{aqi}</span>
        <span className={`text-xl font-semibold px-4 py-1 rounded-full ${aqiInfo.color} text-slate-900`}>{aqiInfo.label}</span>
      </div>
    </div>
  );
};

const PollutantCard: FC<{ pollutant: PollutantData }> = ({ pollutant }) => {
    const aqiInfo = getAqiInfo(pollutant.value * 2); // Approximation for visualization
    return (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 hover:bg-slate-700/70 hover:scale-105">
            <div>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-slate-200">{pollutant.name}</h3>
                    <span className={`w-3 h-3 rounded-full ${aqiInfo.color}`}></span>
                </div>
                <p className="text-3xl font-bold text-white">{pollutant.value} <span className="text-base font-normal text-slate-400">{pollutant.unit}</span></p>
                <p className={`${aqiInfo.textColor} text-sm`}>{aqiInfo.label}</p>
            </div>
            <div className="h-16 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={pollutant.trend.map((v, i) => ({ name: i, value: v }))}>
                        <defs>
                            <linearGradient id={`color${pollutant.name}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.4}/>
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="value" stroke="#8884d8" fillOpacity={1} fill={`url(#color${pollutant.name})`} strokeWidth={2}/>
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const Dashboard: FC<{ data: LocationData }> = ({ data }) => {
  return (
    <div className="p-4 md:p-8 space-y-8">
      {/* Top Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400">Real-time air quality for {data.name}</p>
        </div>
      </div>

      {/* Main AQI and Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 flex flex-col md:flex-row items-center justify-around">
          <div className="w-full md:w-1/2">
             <AQIGauge aqi={data.currentAQI} />
          </div>
          <div className="w-full md:w-1/2 space-y-4 text-center md:text-left mt-6 md:mt-0">
            <p className="text-slate-300">Dominant Pollutant: <span className="font-bold text-white">{data.dominantPollutant}</span></p>
            <div className="flex items-center justify-center md:justify-start space-x-4 text-slate-300">
                <IconTemp /> <span>{data.weather.temperature}°C</span>
            </div>
             <div className="flex items-center justify-center md:justify-start space-x-4 text-slate-300">
                <IconHumidity /> <span>{data.weather.humidity}% Humidity</span>
            </div>
            <div className="flex items-center justify-center md:justify-start space-x-4 text-slate-300">
                <IconWind /> <span>{data.weather.windSpeed} km/h {data.weather.windDirection}</span>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-700">
                <p className="text-sm text-slate-400">Satellite (TEMPO): <span className="font-semibold text-white">{data.satelliteAQI} AQI</span></p>
                <p className="text-sm text-slate-400">Ground Station: <span className="font-semibold text-white">{data.groundAQI} AQI</span></p>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6">
            <h3 className="text-xl font-semibold mb-4 text-white">24-Hour Forecast</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.forecast} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <XAxis dataKey="hour" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} interval={5} />
                        <YAxis tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', color: 'white' }} />
                        <Line type="monotone" dataKey="aqi" stroke="#4f46e5" strokeWidth={2} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
      
      {/* Pollutants Grid */}
      <div>
        <h2 className="text-2xl font-bold mb-4 text-white">Pollutant Details</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {data.pollutants.map(p => <PollutantCard key={p.name} pollutant={p} />)}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
