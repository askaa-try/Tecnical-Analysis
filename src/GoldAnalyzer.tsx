import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity, DollarSign, ShoppingCart, TrendingDownIcon } from 'lucide-react';
import TradingViewWidget from './TradingViewWidget';
import TechnicalIndicators from './TechnicalIndicators';
import MarketStatus from './MarketStatus';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  color: string;
}

interface Recommendation {
  action: 'BUY' | 'SELL' | 'HOLD';
  confidence: 'High' | 'Medium' | 'Low';
  reason: string;
  entryPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
  trend: 'bullish' | 'bearish';
  riskReward: number | null;
}

const GoldAnalyzer = () => {
  const [timeframe, setTimeframe] = useState('1');
  const [supportLevels, setSupportLevels] = useState<number[]>([]);
  const [resistanceLevels, setResistanceLevels] = useState<number[]>([]);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [priceChange, setPriceChange] = useState(0);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [priceHistory, setPriceHistory] = useState<Array<{time: string, price: number}>>(() => {
    // Generate initial price history
    const now = new Date();
    const history: Array<{time: string, price: number}> = [];
    const basePrice = 4500;
    
    for (let i = 20; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60000);
      const price = basePrice + (Math.random() - 0.5) * 50;
      history.push({
        time: time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        price: parseFloat(price.toFixed(2))
      });
    }
    
    return history;
  });
  const [candleData, setCandleData] = useState<CandleData[]>(() => {
    // Generate initial dummy candles
    const now = new Date();
    const dummyCandles: CandleData[] = [];
    const basePrice = 4500;
    
    for (let i = 10; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60000);
      const open = basePrice + (Math.random() - 0.5) * 20;
      const close = open + (Math.random() - 0.5) * 15;
      const high = Math.max(open, close) + Math.random() * 10;
      const low = Math.min(open, close) - Math.random() * 10;
      
      dummyCandles.push({
        time: time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        close: parseFloat(close.toFixed(2)),
        color: close >= open ? '#10B981' : '#EF4444'
      });
    }
    
    return dummyCandles;
  });

  useEffect(() => {
    fetchGoldPrice();
    const interval = setInterval(fetchGoldPrice, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (currentPrice > 0) {
      calculateAnalysis();
    }
  }, [timeframe, currentPrice]);

  const fetchGoldPrice = async () => {
    try {
      // Try multiple APIs for reliability
      
      // API 1: gold-api.com (free, no key needed)
      const response = await fetch('https://api.gold-api.com/price/XAU');
      const data = await response.json();
      
      if (data && data.price) {
        // Convert from per troy ounce to per USD (divide by ~31.1)
        const pricePerOunce = parseFloat(data.price);
        
        // For XAU/USD we want price per ounce
        const actualPrice = pricePerOunce;
        
        // Calculate change (simulate from previous price)
        const previousPrice = currentPrice || actualPrice;
        const change = ((actualPrice - previousPrice) / previousPrice) * 100;
        
        setCurrentPrice(actualPrice);
        setPriceChange(change);
        setIsLoading(false);
        setLastUpdate(new Date());
        
        // Add to price history
        setPriceHistory(prev => {
          const newHistory = [...prev, {
            time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            price: actualPrice
          }];
          // Keep only last 20 data points
          return newHistory.slice(-20);
        });
        
        // Generate candlestick data
        setCandleData(prev => {
          const lastCandle = prev[prev.length - 1];
          const currentTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
          
          // Create new candle every minute or update current
          if (!lastCandle || lastCandle.time !== currentTime) {
            const newCandle: CandleData = {
              time: currentTime,
              open: lastCandle ? lastCandle.close : actualPrice,
              high: actualPrice,
              low: actualPrice,
              close: actualPrice,
              color: actualPrice >= (lastCandle?.close || actualPrice) ? '#10B981' : '#EF4444'
            };
            return [...prev, newCandle].slice(-15); // Keep last 15 candles
          } else {
            // Update current candle
            const updated = [...prev];
            const current = updated[updated.length - 1];
            current.high = Math.max(current.high, actualPrice);
            current.low = Math.min(current.low, actualPrice);
            current.close = actualPrice;
            current.color = actualPrice >= current.open ? '#10B981' : '#EF4444';
            return updated;
          }
        });
        
        console.log('Gold price updated:', actualPrice);
        return;
      }
    } catch (error) {
      console.error('Error fetching gold price:', error);
    }
    
    // Fallback: Use TradingView data or keep current
    setIsLoading(false);
  };

  const calculateAnalysis = () => {
    const baseSupport = Math.floor(currentPrice / 10) * 10;
    const baseResistance = Math.ceil(currentPrice / 10) * 10;
    
    setSupportLevels([
      baseSupport - 20,
      baseSupport - 10,
      baseSupport
    ]);
    
    setResistanceLevels([
      baseResistance,
      baseResistance + 10,
      baseResistance + 20
    ]);
    
    calculateRecommendationFromPrice();
  };

  const calculateRecommendationFromPrice = () => {
    const trend = priceChange >= 0 ? 'bullish' : 'bearish';
    const nearestSupport = Math.floor(currentPrice / 10) * 10;
    const nearestResistance = Math.ceil(currentPrice / 10) * 10;
    
    const distanceToSupport = ((currentPrice - nearestSupport) / currentPrice * 100);
    const distanceToResistance = ((nearestResistance - currentPrice) / currentPrice * 100);
    
    let action: 'BUY' | 'SELL' | 'HOLD' = 'HOLD';
    let confidence: 'High' | 'Medium' | 'Low' = 'Medium';
    let reason = '';
    let entryPrice = currentPrice;
    let stopLoss: number | null = null;
    let takeProfit: number | null = null;
    
    if (trend === 'bullish' && distanceToSupport < 0.5) {
      action = 'BUY';
      confidence = 'High';
      reason = `Harga mendekati support kuat di $${nearestSupport.toFixed(2)} dengan trend bullish. Peluang bounce tinggi.`;
      entryPrice = nearestSupport + 2;
      stopLoss = nearestSupport - 5;
      takeProfit = nearestResistance + 10;
    } else if (trend === 'bullish' && priceChange > 0.5) {
      action = 'BUY';
      confidence = 'Medium';
      reason = `Trend bullish kuat dengan momentum positif ${priceChange.toFixed(2)}%. Target resistance di $${nearestResistance.toFixed(2)}.`;
      entryPrice = currentPrice;
      stopLoss = nearestSupport - 5;
      takeProfit = nearestResistance + 10;
    } else if (trend === 'bearish' && distanceToResistance < 0.5) {
      action = 'SELL';
      confidence = 'High';
      reason = `Harga mendekati resistance kuat di $${nearestResistance.toFixed(2)} dengan trend bearish. Peluang rejection tinggi.`;
      entryPrice = nearestResistance - 2;
      stopLoss = nearestResistance + 5;
      takeProfit = nearestSupport - 10;
    } else if (trend === 'bearish' && priceChange < -0.5) {
      action = 'SELL';
      confidence = 'Medium';
      reason = `Trend bearish kuat dengan momentum negatif ${priceChange.toFixed(2)}%. Target support di $${nearestSupport.toFixed(2)}.`;
      entryPrice = currentPrice;
      stopLoss = nearestResistance + 5;
      takeProfit = nearestSupport - 10;
    } else {
      action = 'HOLD';
      confidence = 'Low';
      reason = 'Harga berada di zona netral. Tunggu konfirmasi breakout atau bounce dari support/resistance.';
    }
    
    setRecommendation({
      action,
      confidence,
      reason,
      entryPrice: parseFloat(entryPrice.toFixed(2)),
      stopLoss: stopLoss ? parseFloat(stopLoss.toFixed(2)) : null,
      takeProfit: takeProfit ? parseFloat(takeProfit.toFixed(2)) : null,
      trend,
      riskReward: stopLoss && takeProfit ? parseFloat((Math.abs(takeProfit - entryPrice) / Math.abs(entryPrice - stopLoss)).toFixed(2)) : null
    });
  };

  const timeframeMap: { [key: string]: string } = {
    '1': 'M1',
    '5': 'M5',
    '15': 'M15',
    '30': 'M30',
    '60': 'H1',
    '240': 'H4',
    'D': 'D1',
    'W': 'W1'
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-500 p-3 rounded-lg">
                <DollarSign className="w-8 h-8 text-gray-900" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">XAU/USD - Gold Trading</h1>
                <p className="text-gray-400">Analisis Real-Time dengan TradingView</p>
              </div>
            </div>
            <button 
              onClick={fetchGoldPrice}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Loading...' : 'Refresh Data'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Harga Live (XAU/USD)</p>
                  <p className="text-2xl font-bold text-white">
                    {isLoading ? 'Loading...' : `$${currentPrice.toFixed(2)}`}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Update: {lastUpdate.toLocaleTimeString('id-ID')}
                  </p>
                </div>
                <Activity className="w-10 h-10 text-blue-500" />
              </div>
            </div>
            
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Perubahan 24h</p>
                  <p className={`text-2xl font-bold ${priceChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                  </p>
                </div>
                {priceChange >= 0 ? 
                  <TrendingUp className="w-10 h-10 text-green-500" /> : 
                  <TrendingDown className="w-10 h-10 text-red-500" />
                }
              </div>
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Timeframe</p>
                  <p className="text-2xl font-bold text-white">{timeframeMap[timeframe]}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Technical Indicators Panel */}
        <TechnicalIndicators priceHistory={priceHistory} currentPrice={currentPrice} />

        {/* Market Status */}
        <MarketStatus />

        <div className="mb-6 flex gap-2 flex-wrap">
          {[
            { value: '1', label: 'M1' },
            { value: '5', label: 'M5' },
            { value: '15', label: 'M15' },
            { value: '30', label: 'M30' },
            { value: '60', label: 'H1' },
            { value: '240', label: 'H4' },
            { value: 'D', label: 'D1' },
            { value: 'W', label: 'W1' }
          ].map(tf => (
            <button
              key={tf.value}
              onClick={() => setTimeframe(tf.value)}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                timeframe === tf.value
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Chart TradingView - XAU/USD</h2>
            <div className="text-sm text-gray-400">
              💡 Gunakan toolbar untuk menambah indikator & drawing tools
            </div>
          </div>
          <TradingViewWidget 
            symbol="OANDA:XAUUSD"
            interval={timeframe}
            theme="dark"
            height={550}
          />
          <div className="mt-4 bg-blue-900 bg-opacity-20 border border-blue-700 rounded-lg p-4">
            <h3 className="text-sm font-bold text-blue-300 mb-2">📌 Fitur TradingView:</h3>
            <ul className="text-xs text-gray-300 space-y-1">
              <li>• <strong>Clean Chart:</strong> Tampilan bersih tanpa indikator default</li>
              <li>• <strong>Indicators:</strong> Klik ikon "fx" untuk menambah indikator (RSI, MACD, Pivot Points, dll)</li>
              <li>• <strong>Drawing Tools:</strong> Gunakan toolbar kiri untuk menggambar trendline, support/resistance manual</li>
              <li>• <strong>Timeframe:</strong> Ubah timeframe dengan tombol di atas atau gunakan selector di chart</li>
              <li>• <strong>Chart Type:</strong> Ubah ke Line, Bar, Heikin Ashi, dll dari menu chart type</li>
            </ul>
          </div>
        </div>

        {/* Support & Resistance Chart */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Analisis Support & Resistance - Price Chart</h2>
            <div className="text-sm text-gray-400">
              {priceHistory.length} data points
            </div>
          </div>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={priceHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="time" 
                stroke="#9CA3AF"
                tick={{ fill: '#9CA3AF', fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                domain={['auto', 'auto']}
                stroke="#9CA3AF"
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
                tickFormatter={(value) => `$${value.toFixed(0)}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value: any) => [`$${value.toFixed(2)}`, 'Price']}
              />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="#3B82F6" 
                strokeWidth={3}
                dot={{ fill: '#3B82F6', r: 3 }}
                activeDot={{ r: 6 }}
              />
              
              {/* Current Price Line */}
              {currentPrice > 0 && (
                <ReferenceLine
                  y={currentPrice}
                  stroke="#FBBF24"
                  strokeWidth={2}
                  strokeDasharray="3 3"
                  label={{ 
                    value: `Current: $${currentPrice.toFixed(2)}`, 
                    fill: '#FBBF24',
                    position: 'right',
                    fontSize: 12,
                    fontWeight: 'bold'
                  }}
                />
              )}
              
              {/* Resistance Lines */}
              {resistanceLevels.map((level, idx) => (
                <ReferenceLine
                  key={`res-${idx}`}
                  y={level}
                  stroke="#EF4444"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  label={{ 
                    value: `R${idx + 1}: $${level.toFixed(2)}`, 
                    fill: '#EF4444',
                    position: 'right',
                    fontSize: 11,
                    fontWeight: 'bold'
                  }}
                />
              ))}
              
              {/* Support Lines */}
              {supportLevels.map((level, idx) => (
                <ReferenceLine
                  key={`sup-${idx}`}
                  y={level}
                  stroke="#10B981"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  label={{ 
                    value: `S${idx + 1}: $${level.toFixed(2)}`, 
                    fill: '#10B981',
                    position: 'right',
                    fontSize: 11,
                    fontWeight: 'bold'
                  }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          
          <div className="mt-4 flex gap-4 justify-center text-sm flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-blue-500"></div>
              <span className="text-gray-400">Harga</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-yellow-500 border-dashed border"></div>
              <span className="text-gray-400">Current Price</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-red-500 border-dashed border"></div>
              <span className="text-gray-400">Resistance</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-green-500 border-dashed border"></div>
              <span className="text-gray-400">Support</span>
            </div>
          </div>
        </div>

        {recommendation && (
          <div className={`mb-6 border-2 rounded-lg p-6 ${
            recommendation.action === 'BUY' ? 'bg-green-900 bg-opacity-30 border-green-500' :
            recommendation.action === 'SELL' ? 'bg-red-900 bg-opacity-30 border-red-500' :
            'bg-yellow-900 bg-opacity-30 border-yellow-500'
          }`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                {recommendation.action === 'BUY' ? (
                  <div className="bg-green-500 p-3 rounded-lg">
                    <ShoppingCart className="w-8 h-8 text-white" />
                  </div>
                ) : recommendation.action === 'SELL' ? (
                  <div className="bg-red-500 p-3 rounded-lg">
                    <TrendingDownIcon className="w-8 h-8 text-white" />
                  </div>
                ) : (
                  <div className="bg-yellow-500 p-3 rounded-lg">
                    <Activity className="w-8 h-8 text-white" />
                  </div>
                )}
                <div>
                  <h2 className="text-3xl font-bold text-white">
                    Rekomendasi: {recommendation.action}
                  </h2>
                  <p className={`text-sm font-semibold ${
                    recommendation.confidence === 'High' ? 'text-green-400' :
                    recommendation.confidence === 'Medium' ? 'text-yellow-400' :
                    'text-gray-400'
                  }`}>
                    Confidence: {recommendation.confidence}
                  </p>
                </div>
              </div>
              <div className={`px-4 py-2 rounded-lg font-bold ${
                recommendation.trend === 'bullish' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
              }`}>
                Trend: {recommendation.trend === 'bullish' ? '📈 Bullish' : '📉 Bearish'}
              </div>
            </div>

            <div className="bg-gray-900 bg-opacity-50 rounded-lg p-4 mb-4">
              <p className="text-gray-300 text-lg">{recommendation.reason}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gray-900 bg-opacity-50 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">Entry Price</p>
                <p className="text-2xl font-bold text-white">${recommendation.entryPrice}</p>
              </div>
              
              {recommendation.stopLoss && (
                <div className="bg-gray-900 bg-opacity-50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Stop Loss</p>
                  <p className="text-2xl font-bold text-red-400">${recommendation.stopLoss}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Risk: ${Math.abs(recommendation.entryPrice - recommendation.stopLoss).toFixed(2)}
                  </p>
                </div>
              )}
              
              {recommendation.takeProfit && (
                <div className="bg-gray-900 bg-opacity-50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Take Profit</p>
                  <p className="text-2xl font-bold text-green-400">${recommendation.takeProfit}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Profit: ${Math.abs(recommendation.takeProfit - recommendation.entryPrice).toFixed(2)}
                  </p>
                </div>
              )}
              
              {recommendation.riskReward && (
                <div className="bg-gray-900 bg-opacity-50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Risk/Reward</p>
                  <p className="text-2xl font-bold text-blue-400">1:{recommendation.riskReward}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {recommendation.riskReward >= 2 ? '✅ Good' : '⚠️ Moderate'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              Level Resistance
            </h3>
            {resistanceLevels.length > 0 ? (
              <div className="space-y-3">
                {resistanceLevels.map((level, idx) => (
                  <div key={idx} className="bg-gray-900 rounded-lg p-4 border-l-4 border-red-500">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 font-semibold">R{idx + 1}</span>
                      <span className="text-xl font-bold text-red-500">${level.toFixed(2)}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Jarak: ${(level - currentPrice).toFixed(2)} ({((level - currentPrice) / currentPrice * 100).toFixed(2)}%)
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Tidak ada level resistance terdeteksi</p>
            )}
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              Level Support
            </h3>
            {supportLevels.length > 0 ? (
              <div className="space-y-3">
                {supportLevels.map((level, idx) => (
                  <div key={idx} className="bg-gray-900 rounded-lg p-4 border-l-4 border-green-500">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 font-semibold">S{idx + 1}</span>
                      <span className="text-xl font-bold text-green-500">${level.toFixed(2)}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Jarak: ${(currentPrice - level).toFixed(2)} ({((currentPrice - level) / currentPrice * 100).toFixed(2)}%)
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Tidak ada level support terdeteksi</p>
            )}
          </div>
        </div>

        <div className="mt-6 bg-blue-900 bg-opacity-30 border border-blue-700 rounded-lg p-6">
          <h3 className="text-lg font-bold text-blue-300 mb-2">📊 Cara Menggunakan Aplikasi:</h3>
          <ul className="text-gray-300 space-y-2">
            <li>• <strong>Chart TradingView:</strong> Chart profesional dengan candlestick. Tambahkan indikator sesuai kebutuhan (klik "fx").</li>
            <li>• <strong>Price Chart:</strong> Visualisasi sederhana dengan level support/resistance yang dihitung otomatis dari harga live.</li>
            <li>• <strong>Harga Live:</strong> Data real-time dari pasar emas global (update setiap 30 detik)</li>
            <li>• <strong>Rekomendasi Trading:</strong> Berdasarkan analisis trend dan jarak ke support/resistance</li>
            <li>• <strong>Support (Hijau):</strong> Level harga di mana tekanan beli cenderung kuat</li>
            <li>• <strong>Resistance (Merah):</strong> Level harga di mana tekanan jual cenderung kuat</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default GoldAnalyzer;
