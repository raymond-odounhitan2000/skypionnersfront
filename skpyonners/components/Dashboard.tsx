
import React, { FC, useState, useEffect } from 'react';
import ReactSpeedometer from 'react-d3-speedometer';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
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

  return (
    <div className="relative w-full max-w-sm mx-auto flex flex-col items-center justify-center p-4">
      <ReactSpeedometer
        maxValue={301} // Set max to 301+ for Hazardous
        value={aqi}
        needleHeightRatio={0.7}
        ringWidth={40}
        width={280}
        height={170}
        customSegmentStops={[0, 50, 100, 150, 200, 301]}
        segmentColors={['#22c55e', '#eab308', '#f97316', '#ef4444', '#a855f7', '#9f1239']}
        needleColor="#cbd5e1" // slate-300
        startColor="#1e293b" // slate-800
        endColor="#1e293b"
        textColor="#cbd5e1" // Hide default text
      />
      <div className="absolute bottom-12 flex flex-col items-center">
        <span className={`text-6xl font-bold ${aqiInfo.textColor}`}>{aqi}</span>
        <span className={`text-xl font-semibold px-4 py-1 rounded-full ${aqiInfo.color} text-slate-900`}>{aqiInfo.label}</span>
      </div>
    </div>
  );
};

// Icônes pour chaque polluant
const getPollutantIcon = (name: string) => {
  const icons: { [key: string]: string } = {
    'PM2.5': '💨',
    'PM10': '🌫️',
    'O3': '☁️',
    'NO2': '🟡',
    'SO2': '🟠',
    'CO': '🔴'
  };
  return icons[name] || '🌫️';
};

const PollutantCard: FC<{ pollutant: PollutantData }> = ({ pollutant }) => {
    const aqiInfo = getAqiInfo(pollutant.value * 2); // Approximation for visualization
    const [isHovered, setIsHovered] = useState(false);
    
    return (
        <div 
          className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 hover:bg-slate-700/70 hover:scale-105 border border-slate-700/50 hover:border-slate-600"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
            <div>
                <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{getPollutantIcon(pollutant.name)}</span>
                      <h3 className="text-lg font-semibold text-slate-200">{pollutant.name}</h3>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`w-3 h-3 rounded-full ${aqiInfo.color} ${isHovered ? 'animate-pulse' : ''}`}></span>
                      {isHovered && (
                        <span className="text-xs text-slate-400 animate-fade-in">
                          {pollutant.trend[pollutant.trend.length - 1] > pollutant.trend[0] ? '↗️' : '↘️'}
                        </span>
                      )}
                    </div>
                </div>
                <div className="bg-slate-700/30 rounded-lg p-3 mb-2">
                  <p className="text-3xl font-bold text-white flex items-baseline">
                    {pollutant.value} 
                    <span className="text-base font-normal text-slate-400 ml-1">{pollutant.unit}</span>
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <p className={`${aqiInfo.textColor} text-sm font-medium`}>{aqiInfo.label}</p>
                    <div className="text-xs text-slate-500">
                      {pollutant.trend[pollutant.trend.length - 1] > pollutant.trend[0] ? '+' : ''}
                      {((pollutant.trend[pollutant.trend.length - 1] - pollutant.trend[0]) / pollutant.trend[0] * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
            </div>
            <div className="h-16 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={pollutant.trend.map((v, i) => ({ name: i, value: v }))}>
                        <defs>
                            <linearGradient id={`color${pollutant.name}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={aqiInfo.color.includes('green') ? '#10b981' : aqiInfo.color.includes('yellow') ? '#eab308' : aqiInfo.color.includes('orange') ? '#f97316' : '#ef4444'} stopOpacity={0.6}/>
                                <stop offset="95%" stopColor={aqiInfo.color.includes('green') ? '#10b981' : aqiInfo.color.includes('yellow') ? '#eab308' : aqiInfo.color.includes('orange') ? '#f97316' : '#ef4444'} stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Area 
                          type="monotone" 
                          dataKey="value" 
                          stroke={aqiInfo.color.includes('green') ? '#10b981' : aqiInfo.color.includes('yellow') ? '#eab308' : aqiInfo.color.includes('orange') ? '#f97316' : '#ef4444'}
                          fillOpacity={1} 
                          fill={`url(#color${pollutant.name})`} 
                          strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const Dashboard: FC<{ data: LocationData }> = ({ data }) => {
  return (
    <div className="p-4 md:p-8 space-y-8">
      {/* Top Header avec icônes animées */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl">
            <span className="text-2xl">📊</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center">
              Dashboard
              <span className="ml-3 text-lg animate-pulse">🌍</span>
            </h1>
            <p className="text-slate-400 flex items-center">
              <span className="mr-2">📍</span>
              Données temps réel pour {data.name}
              <span className="ml-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center space-x-4">
          <div className="text-center">
            <div className="text-2xl mb-1">🕐</div>
            <div className="text-xs text-slate-400">{new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        </div>
      </div>

      {/* Main AQI and Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 flex flex-col md:flex-row items-center justify-around">
          <div className="w-full md:w-1/2">
             <AQIGauge aqi={data.currentAQI} />
          </div>
          <div className="w-full md:w-1/2 space-y-4 text-center md:text-left mt-6 md:mt-0">
            <div className="bg-slate-700/50 rounded-xl p-4 mb-4">
              <p className="text-slate-300 flex items-center justify-center md:justify-start">
                <span className="mr-2 text-lg">🌫️</span>
                Polluant dominant: 
                <span className="font-bold text-white ml-2 px-2 py-1 bg-orange-500/20 rounded">{data.dominantPollutant}</span>
              </p>
            </div>
            
            {/* Cartes météo animées */}
            <div className="grid grid-cols-1 gap-3">
              <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl p-3 border border-blue-500/30 hover:scale-105 transition-transform">
                <div className="flex items-center justify-center md:justify-start space-x-3">
                  <span className="text-2xl">🌡️</span>
                  <div>
                    <div className="text-white font-bold text-lg">{data.weather.temperature}°C</div>
                    <div className="text-blue-300 text-xs">Température</div>
                  </div>
                  {data.weather.feelsLike && (
                    <div className="text-xs text-slate-400">Ressenti {data.weather.feelsLike}°C</div>
                  )}
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-3 border border-green-500/30 hover:scale-105 transition-transform">
                <div className="flex items-center justify-center md:justify-start space-x-3">
                  <span className="text-2xl">💧</span>
                  <div>
                    <div className="text-white font-bold text-lg">{data.weather.humidity}%</div>
                    <div className="text-green-300 text-xs">Humidité</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl p-3 border border-purple-500/30 hover:scale-105 transition-transform">
                <div className="flex items-center justify-center md:justify-start space-x-3">
                  <span className="text-2xl">💨</span>
                  <div>
                    <div className="text-white font-bold text-lg">{data.weather.windSpeed} km/h</div>
                    <div className="text-purple-300 text-xs">Vent {data.weather.windDirection}</div>
                  </div>
                </div>
              </div>
              
              {data.weather.pressure && (
                <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl p-3 border border-yellow-500/30 hover:scale-105 transition-transform">
                  <div className="flex items-center justify-center md:justify-start space-x-3">
                    <span className="text-2xl">🌡️</span>
                    <div>
                      <div className="text-white font-bold text-lg">{data.weather.pressure} hPa</div>
                      <div className="text-yellow-300 text-xs">Pression</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-700 space-y-2">
                <div className="flex items-center justify-center md:justify-start space-x-2">
                  <span className="text-lg">🛰️</span>
                  <p className="text-sm text-slate-400">Satellite (TEMPO): <span className="font-semibold text-white">{data.satelliteAQI} AQI</span></p>
                </div>
                <div className="flex items-center justify-center md:justify-start space-x-2">
                  <span className="text-lg">🏢</span>
                  <p className="text-sm text-slate-400">Station au sol: <span className="font-semibold text-white">{data.groundAQI} AQI</span></p>
                </div>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-lg">
                <span className="text-xl">📈</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Prévisions 24h</h3>
                <p className="text-xs text-slate-400">Tendance qualité de l'air</p>
              </div>
            </div>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.forecast} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <XAxis dataKey="hour" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} interval={5} />
                        <YAxis tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1e293b', 
                            border: '1px solid #334155', 
                            color: 'white',
                            borderRadius: '12px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                          }} 
                          labelStyle={{ color: '#94a3b8' }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="aqi" 
                          stroke="#4f46e5" 
                          strokeWidth={3} 
                          dot={{ fill: '#4f46e5', strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, stroke: '#4f46e5', strokeWidth: 2, fill: '#fff' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            
            {/* Indicateurs rapides */}
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="bg-slate-700/50 rounded-lg p-2">
                <div className="text-xs text-slate-400">Maintenant</div>
                <div className="text-sm font-bold text-white">{data.currentAQI}</div>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-2">
                <div className="text-xs text-slate-400">Max 24h</div>
                <div className="text-sm font-bold text-orange-400">{Math.max(...data.forecast.map(f => f.aqi))}</div>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-2">
                <div className="text-xs text-slate-400">Min 24h</div>
                <div className="text-sm font-bold text-green-400">{Math.min(...data.forecast.map(f => f.aqi))}</div>
              </div>
            </div>
        </div>
      </div>
      
      {/* Pollutants Grid */}
      <div>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg">
            <span className="text-xl">🧪</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Détails des Polluants</h2>
            <p className="text-sm text-slate-400">Concentrations et tendances en temps réel</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {data.pollutants.map(p => <PollutantCard key={p.name} pollutant={p} />)}
        </div>
        
        {/* Légende des polluants */}
        <div className="mt-6 bg-slate-800/30 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center">
            <span className="mr-2">📚</span>
            Guide des Polluants
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <span>💨</span>
              <span className="text-slate-400"><strong className="text-white">PM2.5:</strong> Particules fines (≤ 2.5μm)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>🌫️</span>
              <span className="text-slate-400"><strong className="text-white">PM10:</strong> Particules (≤ 10μm)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>☁️</span>
              <span className="text-slate-400"><strong className="text-white">O3:</strong> Ozone troposhérique</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>🟡</span>
              <span className="text-slate-400"><strong className="text-white">NO2:</strong> Dioxyde d'azote</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>🟠</span>
              <span className="text-slate-400"><strong className="text-white">SO2:</strong> Dioxyde de soufre</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>🔴</span>
              <span className="text-slate-400"><strong className="text-white">CO:</strong> Monoxyde de carbone</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
