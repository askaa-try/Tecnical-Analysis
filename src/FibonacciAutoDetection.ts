// Fibonacci Auto-Detection Helper
// This will be integrated into TechnicalIndicators.tsx

interface Signal {
  action: 'BUY' | 'SELL' | 'HOLD';
  strength: 'Strong' | 'Moderate' | 'Weak';
  reason: string;
  entry?: number;
  stopLoss?: number;
  takeProfit?: number;
  riskReward?: number;
}

export const getFibonacciAutoDetection = (
  currentPrice: number,
  prices: number[],
  levels: Record<string, number>,
  fibHigh: number,
  fibLow: number
): Signal => {
  const price = currentPrice;
  
  // AUTO-DETECTION: Analyze recent price action
  const recentPrices = prices.slice(-5);
  const prevPrice = recentPrices.length >= 2 ? recentPrices[recentPrices.length - 2] : price;
  const priceChange = price - prevPrice;
  const priceChangePercent = (priceChange / prevPrice) * 100;
  
  // Detect bounce/rejection patterns
  const isBullishBounce = priceChange > 0 && Math.abs(priceChangePercent) > 0.1;
  const isBearishRejection = priceChange < 0 && Math.abs(priceChangePercent) > 0.1;
  
  // Find nearest level
  const fibLevels = Object.entries(levels).map(([key, value]) => ({
    level: key,
    price: value,
    distance: Math.abs(price - value)
  })).sort((a, b) => a.distance - b.distance);
  
  const nearestLevel = fibLevels[0];
  const tolerance = (fibHigh - fibLow) * 0.015;
  
  // Check 61.8% Golden Ratio
  if (Math.abs(price - levels['61.8']) < tolerance) {
    const entry = price;
    const stopLoss = levels['78.6'];
    const takeProfit = levels['38.2'];
    const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
    
    return {
      action: 'BUY',
      strength: isBullishBounce ? 'Strong' : 'Moderate',
      reason: isBullishBounce 
        ? `🎯 AUTO-ENTRY: Bullish bounce at Fib 61.8% - Golden ratio confirmed!`
        : `⏳ PENDING: Price at Fib 61.8% ($${levels['61.8'].toFixed(2)}) - Wait for bullish candle`,
      entry: parseFloat(entry.toFixed(2)),
      stopLoss: parseFloat(stopLoss.toFixed(2)),
      takeProfit: parseFloat(takeProfit.toFixed(2)),
      riskReward: parseFloat(riskReward.toFixed(2))
    };
  }
  
  // Check 78.6%
  if (Math.abs(price - levels['78.6']) < tolerance) {
    const entry = price;
    const stopLoss = levels['100'];
    const takeProfit = levels['50'];
    const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
    
    return {
      action: 'BUY',
      strength: isBullishBounce ? 'Strong' : 'Moderate',
      reason: isBullishBounce
        ? `🎯 AUTO-ENTRY: Bullish bounce at Fib 78.6% - Deep retracement confirmed!`
        : `⏳ PENDING: Price at Fib 78.6% ($${levels['78.6'].toFixed(2)}) - Wait for bullish candle`,
      entry: parseFloat(entry.toFixed(2)),
      stopLoss: parseFloat(stopLoss.toFixed(2)),
      takeProfit: parseFloat(takeProfit.toFixed(2)),
      riskReward: parseFloat(riskReward.toFixed(2))
    };
  }
  
  // Check 50%
  if (Math.abs(price - levels['50']) < tolerance) {
    const entry = price;
    const stopLoss = levels['61.8'];
    const takeProfit = levels['23.6'];
    const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
    
    return {
      action: 'BUY',
      strength: isBullishBounce ? 'Strong' : 'Moderate',
      reason: isBullishBounce
        ? `🎯 AUTO-ENTRY: Bullish bounce at Fib 50% - Mid level confirmed!`
        : `⏳ PENDING: Price at Fib 50% ($${levels['50'].toFixed(2)}) - Wait for bullish candle`,
      entry: parseFloat(entry.toFixed(2)),
      stopLoss: parseFloat(stopLoss.toFixed(2)),
      takeProfit: parseFloat(takeProfit.toFixed(2)),
      riskReward: parseFloat(riskReward.toFixed(2))
    };
  }
  
  // Check 38.2% resistance
  if (Math.abs(price - levels['38.2']) < tolerance) {
    const entry = price;
    const stopLoss = levels['23.6'];
    const takeProfit = levels['61.8'];
    const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
    
    return {
      action: 'SELL',
      strength: isBearishRejection ? 'Strong' : 'Moderate',
      reason: isBearishRejection
        ? `🎯 AUTO-ENTRY: Bearish rejection at Fib 38.2% - Resistance confirmed!`
        : `⏳ PENDING: Price at Fib 38.2% ($${levels['38.2'].toFixed(2)}) - Wait for bearish candle`,
      entry: parseFloat(entry.toFixed(2)),
      stopLoss: parseFloat(stopLoss.toFixed(2)),
      takeProfit: parseFloat(takeProfit.toFixed(2)),
      riskReward: parseFloat(riskReward.toFixed(2))
    };
  }
  
  // Check 23.6% resistance
  if (Math.abs(price - levels['23.6']) < tolerance) {
    const entry = price;
    const stopLoss = levels['0'];
    const takeProfit = levels['50'];
    const riskReward = Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss);
    
    return {
      action: 'SELL',
      strength: isBearishRejection ? 'Strong' : 'Moderate',
      reason: isBearishRejection
        ? `🎯 AUTO-ENTRY: Bearish rejection at Fib 23.6% - Resistance confirmed!`
        : `⏳ PENDING: Price at Fib 23.6% ($${levels['23.6'].toFixed(2)}) - Wait for bearish candle`,
      entry: parseFloat(entry.toFixed(2)),
      stopLoss: parseFloat(stopLoss.toFixed(2)),
      takeProfit: parseFloat(takeProfit.toFixed(2)),
      riskReward: parseFloat(riskReward.toFixed(2))
    };
  }
  
  // Price between levels
  const distanceToNearest = ((nearestLevel.distance / price) * 100).toFixed(2);
  return {
    action: 'HOLD',
    strength: 'Weak',
    reason: `📍 Price ${distanceToNearest}% away from Fib ${nearestLevel.level}% ($${nearestLevel.price.toFixed(2)})`
  };
};
