import { TrendingUp, TrendingDown, Activity, AlertCircle, ShoppingCart, XCircle, MinusCircle } from 'lucide-react';

interface IndicatorProps {
  priceHistory: Array<{ time: string; price: number }>;
  currentPrice: number;
}

interface Signal {
  action: 'BUY' | 'SELL' | 'HOLD';
  strength: 'Strong' | 'Moderate' | 'Weak';
  reason: string;
  entry?: number;
  stopLoss?: number;
  takeProfit?: number;
  riskReward?: number;
}

const TechnicalIndicators = ({ priceHistory, currentPrice }: IndicatorProps) => {
  // Calculate RSI (Relative Strength Index)
  const calculateRSI = (prices: number[], period: number = 14): number => {
    if (prices.length < period + 1) return 50;

    let gains = 0;
    let losses = 0;

    for (let i = prices.length - period; i < prices.length; i++) {
      const change = prices[i] - prices[i - 1];
      if (change > 0) gains += change;
      else losses -= change;
    }

    const avgGain = gains / period;
    const avgLoss = losses / period;

    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - 100 / (1 + rs);
  };

  // Calculate MACD
  const calculateEMA = (prices: number[], period: number): number => {
    if (prices.length === 0) return 0;
    const multiplier = 2 / (period + 1);
    let ema = prices[0];

    for (let i = 1; i < prices.length; i++) {
      ema = (prices[i] - ema) * multiplier + ema;
    }

    return ema;
  };

  const calculateMACD = (prices: number[]) => {
    const ema12 = calculateEMA(prices, 12);
    const ema26 = calculateEMA(prices, 26);
    const macdLine = ema12 - ema26;

    // Simple signal line (9-period EMA of MACD)
    const macdHistory = [macdLine];
    const signalLine = calculateEMA(macdHistory, 9);
    const histogram = macdLine - signalLine;

    return { macdLine, signalLine, histogram };
  };

  // Calculate Moving Averages
  const calculateMA = (prices: number[], period: number): number => {
    if (prices.length < period) return prices[prices.length - 1] || 0;
    const slice = prices.slice(-period);
    return slice.reduce((a, b) => a + b, 0) / period;
  };

  // Get prices array
  const prices = priceHistory.map((p) => p.price);

  // Calculate indicators
  const rsi = calculateRSI(prices, 14);
  const macd = calculateMACD(prices);
  const ma20 = calculateMA(prices, 20);
  const ma50 = calculateMA(prices, 50);
  const ma200 = calculateMA(prices, 200);

  // RSI Signal
  const getRSISignal = (rsi: number) => {
    if (rsi > 70) return { text: 'Overbought', color: 'text-red-500', bg: 'bg-red-900', icon: AlertCircle };
    if (rsi < 30) return { text: 'Oversold', color: 'text-green-500', bg: 'bg-green-900', icon: AlertCircle };
    return { text: 'Neutral', color: 'text-gray-400', bg: 'bg-gray-800', icon: Activity };
  };

  // MACD Signal
  const getMACDSignal = (histogram: number) => {
    if (histogram > 0) return { text: 'Bullish', color: 'text-green-500', icon: TrendingUp };
    if (histogram < 0) return { text: 'Bearish', color: 'text-red-500', icon: TrendingDown };
    return { text: 'Neutral', color: 'text-gray-400', icon: Activity };
  };

  // MA Trend
  const getMATrend = () => {
    if (currentPrice > ma20 && currentPrice > ma50) {
      return { text: 'Uptrend', color: 'text-green-500', icon: TrendingUp };
    }
    if (currentPrice < ma20 && currentPrice < ma50) {
      return { text: 'Downtrend', color: 'text-red-500', icon: TrendingDown };
    }
    return { text: 'Sideways', color: 'text-yellow-500', icon: Activity };
  };

  const rsiSignal = getRSISignal(rsi);
  const macdSignal = getMACDSignal(macd.histogram);
  const maTrend = getMATrend();

  // Generate trading signals for each indicator
  const getRSITradingSignal = (): Signal => {
    if (rsi < 30) {
      const entry = currentPrice;
      const stopLoss = currentPrice - (currentPrice * 0.01); // 1% below
      const takeProfit = currentPrice + (currentPrice * 0.02); // 2% above
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'BUY',
        strength: rsi < 20 ? 'Strong' : 'Moderate',
        reason: `RSI ${rsi.toFixed(2)} - Oversold, potensi bounce`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    } else if (rsi > 70) {
      const entry = currentPrice;
      const stopLoss = currentPrice + (currentPrice * 0.01); // 1% above
      const takeProfit = currentPrice - (currentPrice * 0.02); // 2% below
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'SELL',
        strength: rsi > 80 ? 'Strong' : 'Moderate',
        reason: `RSI ${rsi.toFixed(2)} - Overbought, potensi correction`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    return {
      action: 'HOLD',
      strength: 'Weak',
      reason: `RSI ${rsi.toFixed(2)} - Neutral zone`
    };
  };

  const getMACDTradingSignal = (): Signal => {
    if (macd.histogram > 0) {
      const entry = currentPrice;
      const stopLoss = currentPrice - (currentPrice * 0.015); // 1.5% below
      const takeProfit = currentPrice + (currentPrice * 0.03); // 3% above
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'BUY',
        strength: macd.histogram > 5 ? 'Strong' : 'Moderate',
        reason: `MACD Histogram ${macd.histogram.toFixed(2)} - Bullish momentum`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    } else if (macd.histogram < 0) {
      const entry = currentPrice;
      const stopLoss = currentPrice + (currentPrice * 0.015); // 1.5% above
      const takeProfit = currentPrice - (currentPrice * 0.03); // 3% below
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'SELL',
        strength: macd.histogram < -5 ? 'Strong' : 'Moderate',
        reason: `MACD Histogram ${macd.histogram.toFixed(2)} - Bearish momentum`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    return {
      action: 'HOLD',
      strength: 'Weak',
      reason: 'MACD neutral - No clear momentum'
    };
  };

  const getMATradingSignal = (): Signal => {
    const aboveMA20 = currentPrice > ma20;
    const aboveMA50 = currentPrice > ma50;
    const ma20AboveMA50 = ma20 > ma50;

    if (aboveMA20 && aboveMA50 && ma20AboveMA50) {
      const entry = currentPrice;
      const stopLoss = ma20 - (ma20 * 0.005); // Below MA20
      const takeProfit = currentPrice + (currentPrice - ma20) * 2; // 2x distance to MA20
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'BUY',
        strength: 'Strong',
        reason: 'Price above all MAs - Strong uptrend',
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    } else if (!aboveMA20 && !aboveMA50 && !ma20AboveMA50) {
      const entry = currentPrice;
      const stopLoss = ma20 + (ma20 * 0.005); // Above MA20
      const takeProfit = currentPrice - (ma20 - currentPrice) * 2; // 2x distance to MA20
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'SELL',
        strength: 'Strong',
        reason: 'Price below all MAs - Strong downtrend',
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    } else if (aboveMA20 && !aboveMA50) {
      const entry = currentPrice;
      const stopLoss = ma20 - (ma20 * 0.005);
      const takeProfit = currentPrice + (currentPrice * 0.015);
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'BUY',
        strength: 'Moderate',
        reason: 'Price above MA20 - Short-term bullish',
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    } else if (!aboveMA20 && aboveMA50) {
      const entry = currentPrice;
      const stopLoss = ma20 + (ma20 * 0.005);
      const takeProfit = currentPrice - (currentPrice * 0.015);
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'SELL',
        strength: 'Moderate',
        reason: 'Price below MA20 - Short-term bearish',
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    return {
      action: 'HOLD',
      strength: 'Weak',
      reason: 'MAs mixed - Consolidation'
    };
  };

  const rsiTradingSignal = getRSITradingSignal();
  const macdTradingSignal = getMACDTradingSignal();
  const maTradingSignal = getMATradingSignal();

  // Calculate consensus
  const signals = [rsiTradingSignal, macdTradingSignal, maTradingSignal];
  const buyCount = signals.filter(s => s.action === 'BUY').length;
  const sellCount = signals.filter(s => s.action === 'SELL').length;
  
  let consensus: Signal;
  if (buyCount > sellCount) {
    // Use the strongest BUY signal for entry/SL/TP
    const buySignals = signals.filter(s => s.action === 'BUY' && s.entry);
    const avgEntry = buySignals.reduce((sum, s) => sum + (s.entry || 0), 0) / buySignals.length;
    const avgSL = buySignals.reduce((sum, s) => sum + (s.stopLoss || 0), 0) / buySignals.length;
    const avgTP = buySignals.reduce((sum, s) => sum + (s.takeProfit || 0), 0) / buySignals.length;
    const avgRR = buySignals.reduce((sum, s) => sum + (s.riskReward || 0), 0) / buySignals.length;
    
    consensus = {
      action: 'BUY',
      strength: buyCount === 3 ? 'Strong' : 'Moderate',
      reason: `${buyCount}/3 indicators bullish`,
      entry: parseFloat(avgEntry.toFixed(2)),
      stopLoss: parseFloat(avgSL.toFixed(2)),
      takeProfit: parseFloat(avgTP.toFixed(2)),
      riskReward: parseFloat(avgRR.toFixed(2))
    };
  } else if (sellCount > buyCount) {
    // Use the strongest SELL signal for entry/SL/TP
    const sellSignals = signals.filter(s => s.action === 'SELL' && s.entry);
    const avgEntry = sellSignals.reduce((sum, s) => sum + (s.entry || 0), 0) / sellSignals.length;
    const avgSL = sellSignals.reduce((sum, s) => sum + (s.stopLoss || 0), 0) / sellSignals.length;
    const avgTP = sellSignals.reduce((sum, s) => sum + (s.takeProfit || 0), 0) / sellSignals.length;
    const avgRR = sellSignals.reduce((sum, s) => sum + (s.riskReward || 0), 0) / sellSignals.length;
    
    consensus = {
      action: 'SELL',
      strength: sellCount === 3 ? 'Strong' : 'Moderate',
      reason: `${sellCount}/3 indicators bearish`,
      entry: parseFloat(avgEntry.toFixed(2)),
      stopLoss: parseFloat(avgSL.toFixed(2)),
      takeProfit: parseFloat(avgTP.toFixed(2)),
      riskReward: parseFloat(avgRR.toFixed(2))
    };
  } else {
    consensus = {
      action: 'HOLD',
      strength: 'Weak',
      reason: 'Mixed signals - Wait for confirmation'
    };
  }

  const getSignalIcon = (action: string) => {
    if (action === 'BUY') return ShoppingCart;
    if (action === 'SELL') return XCircle;
    return MinusCircle;
  };

  const getSignalColor = (action: string) => {
    if (action === 'BUY') return 'text-green-500';
    if (action === 'SELL') return 'text-red-500';
    return 'text-gray-400';
  };

  const getSignalBg = (action: string) => {
    if (action === 'BUY') return 'bg-green-900 bg-opacity-30 border-green-500';
    if (action === 'SELL') return 'bg-red-900 bg-opacity-30 border-red-500';
    return 'bg-gray-800 border-gray-600';
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Technical Indicators & Signals</h2>

      {/* Consensus Signal */}
      <div className={`mb-6 border-2 rounded-lg p-4 ${getSignalBg(consensus.action)}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            {(() => {
              const Icon = getSignalIcon(consensus.action);
              return <Icon className={`w-8 h-8 ${getSignalColor(consensus.action)}`} />;
            })()}
            <div>
              <h3 className="text-2xl font-bold text-white">
                Consensus: {consensus.action}
              </h3>
              <p className="text-sm text-gray-400">{consensus.reason}</p>
            </div>
          </div>
          <div className={`px-4 py-2 rounded-lg font-bold ${
            consensus.strength === 'Strong' ? 'bg-blue-600' : 
            consensus.strength === 'Moderate' ? 'bg-yellow-600' : 'bg-gray-600'
          } text-white`}>
            {consensus.strength}
          </div>
        </div>
        
        {consensus.entry && (
          <div className="grid grid-cols-4 gap-3 mt-4 pt-4 border-t border-gray-700">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Entry Price</p>
              <p className="text-lg font-bold text-white">${consensus.entry}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Stop Loss</p>
              <p className="text-lg font-bold text-red-400">${consensus.stopLoss}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Take Profit</p>
              <p className="text-lg font-bold text-green-400">${consensus.takeProfit}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Risk:Reward</p>
              <p className="text-lg font-bold text-blue-400">1:{consensus.riskReward}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* RSI */}
        <div className="bg-gray-900 rounded-lg p-4 border-l-4 border-purple-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-400">RSI (14)</h3>
            <rsiSignal.icon className={`w-5 h-5 ${rsiSignal.color}`} />
          </div>
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-3xl font-bold text-white">{rsi.toFixed(2)}</p>
              <p className={`text-sm font-semibold ${rsiSignal.color}`}>{rsiSignal.text}</p>
            </div>
          </div>
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden mb-3">
            <div
              className={`h-full ${
                rsi > 70 ? 'bg-red-500' : rsi < 30 ? 'bg-green-500' : 'bg-blue-500'
              }`}
              style={{ width: `${rsi}%` }}
            />
          </div>
          
          {/* RSI Trading Signal */}
          <div className={`mt-3 p-3 rounded-lg border-2 ${getSignalBg(rsiTradingSignal.action)}`}>
            <div className="flex items-center gap-2 mb-1">
              {(() => {
                const Icon = getSignalIcon(rsiTradingSignal.action);
                return <Icon className={`w-4 h-4 ${getSignalColor(rsiTradingSignal.action)}`} />;
              })()}
              <span className={`font-bold ${getSignalColor(rsiTradingSignal.action)}`}>
                {rsiTradingSignal.action}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300">
                {rsiTradingSignal.strength}
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-2">{rsiTradingSignal.reason}</p>
            
            {rsiTradingSignal.entry && (
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Entry:</span>
                  <span className="text-white font-semibold">${rsiTradingSignal.entry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">SL:</span>
                  <span className="text-red-400 font-semibold">${rsiTradingSignal.stopLoss}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">TP:</span>
                  <span className="text-green-400 font-semibold">${rsiTradingSignal.takeProfit}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-gray-700">
                  <span className="text-gray-500">R:R</span>
                  <span className="text-blue-400 font-semibold">1:{rsiTradingSignal.riskReward}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* MACD */}
        <div className="bg-gray-900 rounded-lg p-4 border-l-4 border-blue-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-400">MACD</h3>
            <macdSignal.icon className={`w-5 h-5 ${macdSignal.color}`} />
          </div>
          <div className="space-y-2 mb-3">
            <div>
              <p className="text-xs text-gray-500">MACD Line</p>
              <p className="text-lg font-bold text-white">{macd.macdLine.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Signal Line</p>
              <p className="text-lg font-bold text-gray-300">{macd.signalLine.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Histogram</p>
              <p className={`text-lg font-bold ${macdSignal.color}`}>
                {macd.histogram.toFixed(2)}
              </p>
            </div>
          </div>
          
          {/* MACD Trading Signal */}
          <div className={`mt-3 p-3 rounded-lg border-2 ${getSignalBg(macdTradingSignal.action)}`}>
            <div className="flex items-center gap-2 mb-1">
              {(() => {
                const Icon = getSignalIcon(macdTradingSignal.action);
                return <Icon className={`w-4 h-4 ${getSignalColor(macdTradingSignal.action)}`} />;
              })()}
              <span className={`font-bold ${getSignalColor(macdTradingSignal.action)}`}>
                {macdTradingSignal.action}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300">
                {macdTradingSignal.strength}
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-2">{macdTradingSignal.reason}</p>
            
            {macdTradingSignal.entry && (
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Entry:</span>
                  <span className="text-white font-semibold">${macdTradingSignal.entry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">SL:</span>
                  <span className="text-red-400 font-semibold">${macdTradingSignal.stopLoss}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">TP:</span>
                  <span className="text-green-400 font-semibold">${macdTradingSignal.takeProfit}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-gray-700">
                  <span className="text-gray-500">R:R</span>
                  <span className="text-blue-400 font-semibold">1:{macdTradingSignal.riskReward}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Moving Averages */}
        <div className="bg-gray-900 rounded-lg p-4 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-400">Moving Averages</h3>
            <maTrend.icon className={`w-5 h-5 ${maTrend.color}`} />
          </div>
          <div className="space-y-2 mb-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">MA 20</span>
              <span className="text-sm font-bold text-white">${ma20.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">MA 50</span>
              <span className="text-sm font-bold text-white">${ma50.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">MA 200</span>
              <span className="text-sm font-bold text-white">${ma200.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-700">
              <span className="text-xs text-gray-500">Current</span>
              <span className="text-sm font-bold text-blue-400">${currentPrice.toFixed(2)}</span>
            </div>
          </div>
          
          {/* MA Trading Signal */}
          <div className={`mt-3 p-3 rounded-lg border-2 ${getSignalBg(maTradingSignal.action)}`}>
            <div className="flex items-center gap-2 mb-1">
              {(() => {
                const Icon = getSignalIcon(maTradingSignal.action);
                return <Icon className={`w-4 h-4 ${getSignalColor(maTradingSignal.action)}`} />;
              })()}
              <span className={`font-bold ${getSignalColor(maTradingSignal.action)}`}>
                {maTradingSignal.action}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300">
                {maTradingSignal.strength}
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-2">{maTradingSignal.reason}</p>
            
            {maTradingSignal.entry && (
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Entry:</span>
                  <span className="text-white font-semibold">${maTradingSignal.entry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">SL:</span>
                  <span className="text-red-400 font-semibold">${maTradingSignal.stopLoss}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">TP:</span>
                  <span className="text-green-400 font-semibold">${maTradingSignal.takeProfit}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-gray-700">
                  <span className="text-gray-500">R:R</span>
                  <span className="text-blue-400 font-semibold">1:{maTradingSignal.riskReward}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Overall Signal */}
      <div className="mt-4 bg-blue-900 bg-opacity-20 border border-blue-700 rounded-lg p-4">
        <h3 className="text-sm font-bold text-blue-300 mb-2">📊 Cara Membandingkan Akurasi:</h3>
        <ul className="text-xs text-gray-300 space-y-1">
          <li>• Catat setiap signal (BUY/SELL/HOLD) dari masing-masing indikator</li>
          <li>• Tunggu beberapa jam/hari dan lihat apakah harga bergerak sesuai prediksi</li>
          <li>• Hitung win rate: (Prediksi Benar / Total Prediksi) × 100%</li>
          <li>• <strong>RSI:</strong> Bagus untuk reversal, akurat di kondisi overbought/oversold</li>
          <li>• <strong>MACD:</strong> Bagus untuk trend following, akurat di trending market</li>
          <li>• <strong>MA:</strong> Bagus untuk trend confirmation, akurat di strong trend</li>
          <li>• <strong>Consensus:</strong> Kombinasi semua indikator, biasanya paling reliable</li>
        </ul>
      </div>
    </div>
  );
};

export default TechnicalIndicators;
