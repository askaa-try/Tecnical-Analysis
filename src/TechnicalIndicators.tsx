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

  // Calculate Stochastic Oscillator
  const calculateStochastic = (prices: number[], period: number = 14) => {
    if (prices.length < period) {
      return { k: 50, d: 50 };
    }

    const recentPrices = prices.slice(-period);
    const currentPrice = prices[prices.length - 1];
    const highest = Math.max(...recentPrices);
    const lowest = Math.min(...recentPrices);

    // %K calculation
    const k = lowest === highest ? 50 : ((currentPrice - lowest) / (highest - lowest)) * 100;

    // %D calculation (3-period SMA of %K) - simplified
    const d = k; // In real implementation, this would be SMA of last 3 %K values

    return { k, d };
  };

  // Calculate Fibonacci Retracement
  const calculateFibonacci = (prices: number[]) => {
    if (prices.length < 20) {
      return {
        high: 0,
        low: 0,
        levels: { '0': 0, '23.6': 0, '38.2': 0, '50': 0, '61.8': 0, '78.6': 0, '100': 0 },
        trend: 'neutral' as 'uptrend' | 'downtrend' | 'neutral'
      };
    }

    // Find swing high and low in recent price action (last 50 candles)
    const recentPrices = prices.slice(-50);
    const high = Math.max(...recentPrices);
    const low = Math.min(...recentPrices);
    const diff = high - low;

    // Determine trend based on where current price is
    const midPoint = (high + low) / 2;
    let trend: 'uptrend' | 'downtrend' | 'neutral' = 'neutral';
    
    if (prices[prices.length - 1] > midPoint) {
      trend = 'uptrend';
    } else if (prices[prices.length - 1] < midPoint) {
      trend = 'downtrend';
    }

    // Calculate Fibonacci levels
    const levels = {
      '0': high,
      '23.6': high - (diff * 0.236),
      '38.2': high - (diff * 0.382),
      '50': high - (diff * 0.5),
      '61.8': high - (diff * 0.618),
      '78.6': high - (diff * 0.786),
      '100': low
    };

    return { high, low, levels, trend };
  };

  // Get prices array
  const prices = priceHistory.map((p) => p.price);

  // Calculate indicators
  const rsi = calculateRSI(prices, 14);
  const macd = calculateMACD(prices);
  const ma20 = calculateMA(prices, 20);
  const ma50 = calculateMA(prices, 50);
  const ma200 = calculateMA(prices, 200);
  const stochastic = calculateStochastic(prices, 14);
  const fibonacci = calculateFibonacci(prices);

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

  // Stochastic Signal
  const getStochasticSignal = (k: number, d: number) => {
    if (k > 80 && d > 80) return { text: 'Overbought', color: 'text-red-500', bg: 'bg-red-900', icon: AlertCircle };
    if (k < 20 && d < 20) return { text: 'Oversold', color: 'text-green-500', bg: 'bg-green-900', icon: AlertCircle };
    if (k > d) return { text: 'Bullish', color: 'text-green-500', icon: TrendingUp };
    if (k < d) return { text: 'Bearish', color: 'text-red-500', icon: TrendingDown };
    return { text: 'Neutral', color: 'text-gray-400', bg: 'bg-gray-800', icon: Activity };
  };

  const stochasticSignal = getStochasticSignal(stochastic.k, stochastic.d);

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

  const getStochasticTradingSignal = (): Signal => {
    const { k, d } = stochastic;
    
    // Oversold + Bullish crossover
    if (k < 20 && d < 20 && k > d) {
      const entry = currentPrice;
      const stopLoss = currentPrice - (currentPrice * 0.012); // 1.2% below
      const takeProfit = currentPrice + (currentPrice * 0.025); // 2.5% above
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'BUY',
        strength: 'Strong',
        reason: `Stochastic %K ${k.toFixed(1)} crossed above %D ${d.toFixed(1)} in oversold zone`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    // Oversold zone
    else if (k < 20 && d < 20) {
      const entry = currentPrice;
      const stopLoss = currentPrice - (currentPrice * 0.01);
      const takeProfit = currentPrice + (currentPrice * 0.02);
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'BUY',
        strength: 'Moderate',
        reason: `Stochastic oversold - %K ${k.toFixed(1)}, %D ${d.toFixed(1)}`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    // Overbought + Bearish crossover
    else if (k > 80 && d > 80 && k < d) {
      const entry = currentPrice;
      const stopLoss = currentPrice + (currentPrice * 0.012); // 1.2% above
      const takeProfit = currentPrice - (currentPrice * 0.025); // 2.5% below
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'SELL',
        strength: 'Strong',
        reason: `Stochastic %K ${k.toFixed(1)} crossed below %D ${d.toFixed(1)} in overbought zone`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    // Overbought zone
    else if (k > 80 && d > 80) {
      const entry = currentPrice;
      const stopLoss = currentPrice + (currentPrice * 0.01);
      const takeProfit = currentPrice - (currentPrice * 0.02);
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      
      return {
        action: 'SELL',
        strength: 'Moderate',
        reason: `Stochastic overbought - %K ${k.toFixed(1)}, %D ${d.toFixed(1)}`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    // Bullish momentum
    else if (k > d && k > 50) {
      return {
        action: 'BUY',
        strength: 'Weak',
        reason: `Stochastic bullish momentum - %K ${k.toFixed(1)} above %D ${d.toFixed(1)}`
      };
    }
    // Bearish momentum
    else if (k < d && k < 50) {
      return {
        action: 'SELL',
        strength: 'Weak',
        reason: `Stochastic bearish momentum - %K ${k.toFixed(1)} below %D ${d.toFixed(1)}`
      };
    }
    
    return {
      action: 'HOLD',
      strength: 'Weak',
      reason: `Stochastic neutral - %K ${k.toFixed(1)}, %D ${d.toFixed(1)}`
    };
  };

  const rsiTradingSignal = getRSITradingSignal();
  const macdTradingSignal = getMACDTradingSignal();
  const maTradingSignal = getMATradingSignal();
  const stochasticTradingSignal = getStochasticTradingSignal();

  const getFibonacciTradingSignal = (): Signal => {
    const { levels } = fibonacci;
    const price = currentPrice;
    const recentPrices = prices.slice(-5);
    const prevPrice = recentPrices.length >= 2 ? recentPrices[recentPrices.length - 2] : price;
    const priceChange = price - prevPrice;
    const priceChangePercent = (priceChange / prevPrice) * 100;
    const isBullishBounce = priceChange > 0 && Math.abs(priceChangePercent) > 0.1;
    const isBearishRejection = priceChange < 0 && Math.abs(priceChangePercent) > 0.1;
    const fibLevels = Object.entries(levels).map(([key, value]) => ({
      level: key,
      price: value,
      distance: Math.abs(price - value)
    })).sort((a, b) => a.distance - b.distance);
    const nearestLevel = fibLevels[0];
    const tolerance = (fibonacci.high - fibonacci.low) * 0.015;
    
    if (Math.abs(price - levels['61.8']) < tolerance) {
      const entry = price;
      const stopLoss = levels['78.6'];
      const takeProfit = levels['38.2'];
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      return {
        action: 'BUY',
        strength: isBullishBounce ? 'Strong' : 'Moderate',
        reason: isBullishBounce ? `🎯 AUTO-ENTRY: Bullish bounce at Fib 61.8% - Golden ratio confirmed!` : `⏳ PENDING: Price at Fib 61.8% - Wait for bullish candle`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    
    if (Math.abs(price - levels['78.6']) < tolerance) {
      const entry = price;
      const stopLoss = levels['100'];
      const takeProfit = levels['50'];
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      return {
        action: 'BUY',
        strength: isBullishBounce ? 'Strong' : 'Moderate',
        reason: isBullishBounce ? `🎯 AUTO-ENTRY: Bullish bounce at Fib 78.6% - Deep retracement confirmed!` : `⏳ PENDING: Price at Fib 78.6% - Wait for bullish candle`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    
    if (Math.abs(price - levels['50']) < tolerance) {
      const entry = price;
      const stopLoss = levels['61.8'];
      const takeProfit = levels['23.6'];
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      return {
        action: 'BUY',
        strength: isBullishBounce ? 'Strong' : 'Moderate',
        reason: isBullishBounce ? `🎯 AUTO-ENTRY: Bullish bounce at Fib 50% - Mid level confirmed!` : `⏳ PENDING: Price at Fib 50% - Wait for bullish candle`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    
    if (Math.abs(price - levels['38.2']) < tolerance) {
      const entry = price;
      const stopLoss = levels['23.6'];
      const takeProfit = levels['61.8'];
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      return {
        action: 'SELL',
        strength: isBearishRejection ? 'Strong' : 'Moderate',
        reason: isBearishRejection ? `🎯 AUTO-ENTRY: Bearish rejection at Fib 38.2% - Resistance confirmed!` : `⏳ PENDING: Price at Fib 38.2% - Wait for bearish candle`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    
    if (Math.abs(price - levels['23.6']) < tolerance) {
      const entry = price;
      const stopLoss = levels['0'];
      const takeProfit = levels['50'];
      const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
      return {
        action: 'SELL',
        strength: isBearishRejection ? 'Strong' : 'Moderate',
        reason: isBearishRejection ? `🎯 AUTO-ENTRY: Bearish rejection at Fib 23.6% - Resistance confirmed!` : `⏳ PENDING: Price at Fib 23.6% - Wait for bearish candle`,
        entry: parseFloat(entry.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        takeProfit: parseFloat(takeProfit.toFixed(2)),
        riskReward: parseFloat(riskReward.toFixed(2))
      };
    }
    
    const distanceToNearest = ((nearestLevel.distance / price) * 100).toFixed(2);
    return {
      action: 'HOLD',
      strength: 'Weak',
      reason: `📍 Price ${distanceToNearest}% away from Fib ${nearestLevel.level}%`
    };
  };
    
  const fibonacciTradingSignal = getFibonacciTradingSignal();

  // Calculate consensus
  const signals = [rsiTradingSignal, macdTradingSignal, maTradingSignal, stochasticTradingSignal, fibonacciTradingSignal];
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
      strength: buyCount >= 3 ? 'Strong' : 'Moderate',
      reason: `${buyCount}/5 indicators bullish`,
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
      strength: sellCount >= 3 ? 'Strong' : 'Moderate',
      reason: `${sellCount}/5 indicators bearish`,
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* RSI */}
        <div className="bg-gray-900 rounded-lg p-4 border-l-4 border-purple-500">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-semibold text-gray-400">RSI (14)</h3>
              <p className="text-xs text-purple-400">⏱️ Best: 15m-4H</p>
            </div>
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
            <div>
              <h3 className="text-sm font-semibold text-gray-400">MACD</h3>
              <p className="text-xs text-blue-400">⏱️ Best: 1H-Daily</p>
            </div>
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
            <div>
              <h3 className="text-sm font-semibold text-gray-400">Moving Averages</h3>
              <p className="text-xs text-yellow-400">⏱️ Best: 4H-Weekly</p>
            </div>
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

        {/* Stochastic Oscillator */}
        <div className="bg-gray-900 rounded-lg p-4 border-l-4 border-pink-500">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-semibold text-gray-400">Stochastic (14)</h3>
              <p className="text-xs text-pink-400">⏱️ Best: 5m-1H</p>
            </div>
            <stochasticSignal.icon className={`w-5 h-5 ${stochasticSignal.color}`} />
          </div>
          <div className="space-y-2 mb-3">
            <div>
              <p className="text-xs text-gray-500">%K Line</p>
              <p className="text-lg font-bold text-white">{stochastic.k.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">%D Line</p>
              <p className="text-lg font-bold text-gray-300">{stochastic.d.toFixed(2)}</p>
            </div>
            <div>
              <p className={`text-sm font-semibold ${stochasticSignal.color}`}>
                {stochasticSignal.text}
              </p>
            </div>
          </div>
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden mb-3">
            <div
              className={`h-full ${
                stochastic.k > 80 ? 'bg-red-500' : stochastic.k < 20 ? 'bg-green-500' : 'bg-pink-500'
              }`}
              style={{ width: `${stochastic.k}%` }}
            />
          </div>
          
          {/* Stochastic Trading Signal */}
          <div className={`mt-3 p-3 rounded-lg border-2 ${getSignalBg(stochasticTradingSignal.action)}`}>
            <div className="flex items-center gap-2 mb-1">
              {(() => {
                const Icon = getSignalIcon(stochasticTradingSignal.action);
                return <Icon className={`w-4 h-4 ${getSignalColor(stochasticTradingSignal.action)}`} />;
              })()}
              <span className={`font-bold ${getSignalColor(stochasticTradingSignal.action)}`}>
                {stochasticTradingSignal.action}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300">
                {stochasticTradingSignal.strength}
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-2">{stochasticTradingSignal.reason}</p>
            
            {stochasticTradingSignal.entry && (
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Entry:</span>
                  <span className="text-white font-semibold">${stochasticTradingSignal.entry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">SL:</span>
                  <span className="text-red-400 font-semibold">${stochasticTradingSignal.stopLoss}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">TP:</span>
                  <span className="text-green-400 font-semibold">${stochasticTradingSignal.takeProfit}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-gray-700">
                  <span className="text-gray-500">R:R</span>
                  <span className="text-blue-400 font-semibold">1:{stochasticTradingSignal.riskReward}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fibonacci Retracement - Full Width */}
      <div className="mt-4 bg-gray-900 rounded-lg p-4 border-l-4 border-cyan-500">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold text-gray-300">Fibonacci Retracement</h3>
            <p className="text-xs text-cyan-400">⏱️ Best: 1H-Daily | Trend: {fibonacci.trend.toUpperCase()}</p>
          </div>
          <Activity className="w-6 h-6 text-cyan-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Fibonacci Levels */}
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs font-semibold text-cyan-400 mb-2">📊 Fibonacci Levels:</p>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-gray-700">
                <span className="text-gray-400">0% (High)</span>
                <span className="text-white font-semibold">${fibonacci.levels['0'].toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">23.6%</span>
                <span className={`font-semibold ${Math.abs(currentPrice - fibonacci.levels['23.6']) < 5 ? 'text-yellow-400' : 'text-gray-300'}`}>
                  ${fibonacci.levels['23.6'].toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">38.2%</span>
                <span className={`font-semibold ${Math.abs(currentPrice - fibonacci.levels['38.2']) < 5 ? 'text-yellow-400' : 'text-gray-300'}`}>
                  ${fibonacci.levels['38.2'].toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 bg-blue-900 bg-opacity-30">
                <span className="text-blue-400 font-semibold">50%</span>
                <span className={`font-semibold ${Math.abs(currentPrice - fibonacci.levels['50']) < 5 ? 'text-yellow-400' : 'text-blue-300'}`}>
                  ${fibonacci.levels['50'].toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 bg-yellow-900 bg-opacity-30">
                <span className="text-yellow-400 font-semibold">61.8% (Golden)</span>
                <span className={`font-semibold ${Math.abs(currentPrice - fibonacci.levels['61.8']) < 5 ? 'text-yellow-400' : 'text-yellow-300'}`}>
                  ${fibonacci.levels['61.8'].toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">78.6%</span>
                <span className={`font-semibold ${Math.abs(currentPrice - fibonacci.levels['78.6']) < 5 ? 'text-yellow-400' : 'text-gray-300'}`}>
                  ${fibonacci.levels['78.6'].toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-t border-gray-700">
                <span className="text-gray-400">100% (Low)</span>
                <span className="text-white font-semibold">${fibonacci.levels['100'].toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-2 mt-2 border-t-2 border-cyan-600">
                <span className="text-cyan-400 font-semibold">Current Price</span>
                <span className="text-cyan-300 font-bold">${currentPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Fibonacci Trading Signal */}
          <div className="space-y-3">
            <div className={`p-3 rounded-lg border-2 ${getSignalBg(fibonacciTradingSignal.action)}`}>
              <div className="flex items-center gap-2 mb-2">
                {(() => {
                  const Icon = getSignalIcon(fibonacciTradingSignal.action);
                  return <Icon className={`w-5 h-5 ${getSignalColor(fibonacciTradingSignal.action)}`} />;
                })()}
                <span className={`font-bold text-lg ${getSignalColor(fibonacciTradingSignal.action)}`}>
                  {fibonacciTradingSignal.action}
                </span>
                <span className="text-xs px-2 py-1 rounded bg-gray-700 text-gray-300">
                  {fibonacciTradingSignal.strength}
                </span>
              </div>
              <p className="text-sm text-gray-300 mb-3">{fibonacciTradingSignal.reason}</p>
              
              {fibonacciTradingSignal.entry && (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Entry:</span>
                    <span className="text-white font-semibold">${fibonacciTradingSignal.entry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Stop Loss:</span>
                    <span className="text-red-400 font-semibold">${fibonacciTradingSignal.stopLoss}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Take Profit:</span>
                    <span className="text-green-400 font-semibold">${fibonacciTradingSignal.takeProfit}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-700">
                    <span className="text-gray-400">Risk:Reward</span>
                    <span className="text-blue-400 font-bold">1:{fibonacciTradingSignal.riskReward}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-cyan-900 bg-opacity-20 border border-cyan-700 rounded p-2">
              <p className="text-xs text-cyan-200">
                <strong>💡 Fibonacci Tips:</strong> Level 61.8% (Golden Ratio) adalah support/resistance terkuat. 
                Level 50% bagus untuk entry konservatif. Tunggu konfirmasi candle close sebelum entry!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scalping 50-100 Pips Strategy */}
      <div className="mt-4 bg-gradient-to-r from-orange-900 to-red-900 bg-opacity-30 border-2 border-orange-500 rounded-lg p-4">
        <h3 className="text-base font-bold text-orange-300 mb-3 flex items-center gap-2">
          ⚡ Strategi Scalping 50-100 Pips (Gold/XAU)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-900 bg-opacity-50 rounded-lg p-3">
            <p className="font-semibold text-orange-400 mb-2 text-sm">📍 Setup Optimal:</p>
            <ul className="text-xs text-gray-300 space-y-1">
              <li>• <strong>Timeframe:</strong> 5m atau 15m chart</li>
              <li>• <strong>Target:</strong> 50-100 pips ($5-$10 per 0.01 lot)</li>
              <li>• <strong>Stop Loss:</strong> 30-50 pips maksimal</li>
              <li>• <strong>Risk:Reward:</strong> Minimal 1:1.5</li>
              <li>• <strong>Waktu Trading:</strong> London/NY session (volatilitas tinggi)</li>
            </ul>
          </div>
          
          <div className="bg-gray-900 bg-opacity-50 rounded-lg p-3">
            <p className="font-semibold text-orange-400 mb-2 text-sm">🎯 Indikator Terbaik:</p>
            <ul className="text-xs text-gray-300 space-y-1">
              <li>• <strong className="text-pink-400">Stochastic (14,3,3)</strong> - Primary signal</li>
              <li>• <strong className="text-purple-400">RSI (14)</strong> - Konfirmasi overbought/oversold</li>
              <li>• <strong className="text-yellow-400">MA 20</strong> - Trend direction</li>
              <li>• Hindari MACD (terlalu lambat untuk scalping)</li>
            </ul>
          </div>
        </div>

        <div className="mt-3 bg-gray-900 bg-opacity-50 rounded-lg p-3">
          <p className="font-semibold text-orange-400 mb-2 text-sm">📋 Entry Rules (50-100 Pips):</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-300">
            <div className="border-l-2 border-green-500 pl-2">
              <p className="font-semibold text-green-400 mb-1">BUY Signal:</p>
              <p>1. Stochastic %K cross above %D di zona &lt;20</p>
              <p>2. RSI &lt;30 (oversold)</p>
              <p>3. Price di atas MA20 atau baru bounce dari MA20</p>
              <p>4. Entry: Saat candle close bullish</p>
              <p>5. TP: +50 pips (quick), +100 pips (strong trend)</p>
              <p>6. SL: -30 pips di bawah recent low</p>
            </div>
            <div className="border-l-2 border-red-500 pl-2">
              <p className="font-semibold text-red-400 mb-1">SELL Signal:</p>
              <p>1. Stochastic %K cross below %D di zona &gt;80</p>
              <p>2. RSI &gt;70 (overbought)</p>
              <p>3. Price di bawah MA20 atau reject dari MA20</p>
              <p>4. Entry: Saat candle close bearish</p>
              <p>5. TP: -50 pips (quick), -100 pips (strong trend)</p>
              <p>6. SL: +30 pips di atas recent high</p>
            </div>
          </div>
        </div>

        <div className="mt-3 bg-yellow-900 bg-opacity-30 border border-yellow-600 rounded p-2">
          <p className="text-xs text-yellow-200">
            <strong>⚠️ Tips Penting:</strong> Scalping butuh eksekusi cepat! Gunakan pending order (Buy Limit/Sell Limit) 
            di level support/resistance. Jangan greedy - ambil profit 50 pips lebih aman daripada nunggu 100 pips. 
            Gold bisa reverse cepat!
          </p>
        </div>
      </div>

      {/* Timeframe Guide */}
      <div className="mt-4 bg-purple-900 bg-opacity-20 border border-purple-700 rounded-lg p-4">
        <h3 className="text-sm font-bold text-purple-300 mb-2">⏱️ Rekomendasi Timeframe:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-300">
          <div>
            <p className="font-semibold text-purple-400 mb-1">Scalping (5m-15m):</p>
            <p>• <strong>Stochastic</strong> - Paling responsif untuk quick trades</p>
            <p>• <strong>RSI</strong> - Bagus untuk entry/exit cepat</p>
          </div>
          <div>
            <p className="font-semibold text-blue-400 mb-1">Day Trading (15m-4H):</p>
            <p>• <strong>RSI + Stochastic</strong> - Kombinasi terbaik</p>
            <p>• <strong>MACD</strong> - Konfirmasi momentum</p>
          </div>
          <div>
            <p className="font-semibold text-yellow-400 mb-1">Swing Trading (4H-Daily):</p>
            <p>• <strong>MACD + MA</strong> - Trend following</p>
            <p>• <strong>RSI</strong> - Entry timing</p>
          </div>
          <div>
            <p className="font-semibold text-green-400 mb-1">Position Trading (Daily-Weekly):</p>
            <p>• <strong>MA (50, 200)</strong> - Trend utama</p>
            <p>• <strong>MACD</strong> - Konfirmasi trend</p>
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
          <li>• <strong>RSI (15m-4H):</strong> Bagus untuk reversal, akurat di kondisi overbought/oversold</li>
          <li>• <strong>MACD (1H-Daily):</strong> Bagus untuk trend following, akurat di trending market</li>
          <li>• <strong>MA (4H-Weekly):</strong> Bagus untuk trend confirmation, akurat di strong trend</li>
          <li>• <strong>Stochastic (5m-1H):</strong> Bagus untuk momentum & reversal, akurat di ranging market</li>
          <li>• <strong>Fibonacci (1H-Daily):</strong> Bagus untuk support/resistance, akurat di retracement</li>
          <li>• <strong>Consensus:</strong> Kombinasi semua indikator, biasanya paling reliable</li>
        </ul>
      </div>
    </div>
  );
};

export default TechnicalIndicators;
