import { AlertTriangle, TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  color: string;
}

interface Pattern {
  name: string;
  type: 'bullish' | 'bearish' | 'neutral';
  description: string;
  reliability: 'High' | 'Medium' | 'Low';
  detected: boolean;
}

interface PatternRecognitionProps {
  candleData: CandleData[];
  priceHistory: Array<{ time: string; price: number }>;
}

const PatternRecognition = ({ candleData, priceHistory }: PatternRecognitionProps) => {
  // Candlestick Pattern Detection
  const detectCandlestickPatterns = (): Pattern[] => {
    if (candleData.length < 3) return [];

    const patterns: Pattern[] = [];
    const last = candleData[candleData.length - 1];
    const prev = candleData[candleData.length - 2];
    const prev2 = candleData[candleData.length - 3];

    if (!last || !prev || !prev2) return [];

    // Doji
    const bodySize = Math.abs(last.close - last.open);
    const totalRange = last.high - last.low;
    if (bodySize < totalRange * 0.1) {
      patterns.push({
        name: 'Doji',
        type: 'neutral',
        description: 'Indikasi indecision, potensi reversal',
        reliability: 'Medium',
        detected: true,
      });
    }

    // Hammer (Bullish)
    const lowerShadow = Math.min(last.open, last.close) - last.low;
    const upperShadow = last.high - Math.max(last.open, last.close);
    if (lowerShadow > bodySize * 2 && upperShadow < bodySize * 0.5 && last.close < prev.close) {
      patterns.push({
        name: 'Hammer',
        type: 'bullish',
        description: 'Bullish reversal pattern, potensi bounce',
        reliability: 'High',
        detected: true,
      });
    }

    // Shooting Star (Bearish)
    if (upperShadow > bodySize * 2 && lowerShadow < bodySize * 0.5 && last.close > prev.close) {
      patterns.push({
        name: 'Shooting Star',
        type: 'bearish',
        description: 'Bearish reversal pattern, potensi rejection',
        reliability: 'High',
        detected: true,
      });
    }

    // Bullish Engulfing
    if (
      prev.close < prev.open &&
      last.close > last.open &&
      last.open < prev.close &&
      last.close > prev.open
    ) {
      patterns.push({
        name: 'Bullish Engulfing',
        type: 'bullish',
        description: 'Strong bullish reversal, buyer dominance',
        reliability: 'High',
        detected: true,
      });
    }

    // Bearish Engulfing
    if (
      prev.close > prev.open &&
      last.close < last.open &&
      last.open > prev.close &&
      last.close < prev.open
    ) {
      patterns.push({
        name: 'Bearish Engulfing',
        type: 'bearish',
        description: 'Strong bearish reversal, seller dominance',
        reliability: 'High',
        detected: true,
      });
    }

    // Morning Star (Bullish)
    if (
      prev2.close < prev2.open &&
      Math.abs(prev.close - prev.open) < bodySize * 0.5 &&
      last.close > last.open &&
      last.close > (prev2.open + prev2.close) / 2
    ) {
      patterns.push({
        name: 'Morning Star',
        type: 'bullish',
        description: 'Three-candle bullish reversal pattern',
        reliability: 'High',
        detected: true,
      });
    }

    // Evening Star (Bearish)
    if (
      prev2.close > prev2.open &&
      Math.abs(prev.close - prev.open) < bodySize * 0.5 &&
      last.close < last.open &&
      last.close < (prev2.open + prev2.close) / 2
    ) {
      patterns.push({
        name: 'Evening Star',
        type: 'bearish',
        description: 'Three-candle bearish reversal pattern',
        reliability: 'High',
        detected: true,
      });
    }

    // Three White Soldiers (Bullish)
    if (
      prev2.close > prev2.open &&
      prev.close > prev.open &&
      last.close > last.open &&
      prev.close > prev2.close &&
      last.close > prev.close
    ) {
      patterns.push({
        name: 'Three White Soldiers',
        type: 'bullish',
        description: 'Strong bullish continuation pattern',
        reliability: 'High',
        detected: true,
      });
    }

    // Three Black Crows (Bearish)
    if (
      prev2.close < prev2.open &&
      prev.close < prev.open &&
      last.close < last.open &&
      prev.close < prev2.close &&
      last.close < prev.close
    ) {
      patterns.push({
        name: 'Three Black Crows',
        type: 'bearish',
        description: 'Strong bearish continuation pattern',
        reliability: 'High',
        detected: true,
      });
    }

    return patterns;
  };

  // Chart Pattern Detection
  const detectChartPatterns = (): Pattern[] => {
    if (priceHistory.length < 10) return [];

    const patterns: Pattern[] = [];
    const prices = priceHistory.map((p) => p.price);
    const recent = prices.slice(-10);

    // Double Top
    const max1 = Math.max(...recent.slice(0, 5));
    const max2 = Math.max(...recent.slice(5));
    const middle = Math.min(...recent.slice(2, 8));
    if (Math.abs(max1 - max2) < max1 * 0.02 && middle < max1 * 0.98) {
      patterns.push({
        name: 'Double Top',
        type: 'bearish',
        description: 'Bearish reversal, resistance level confirmed',
        reliability: 'High',
        detected: true,
      });
    }

    // Double Bottom
    const min1 = Math.min(...recent.slice(0, 5));
    const min2 = Math.min(...recent.slice(5));
    const middleHigh = Math.max(...recent.slice(2, 8));
    if (Math.abs(min1 - min2) < min1 * 0.02 && middleHigh > min1 * 1.02) {
      patterns.push({
        name: 'Double Bottom',
        type: 'bullish',
        description: 'Bullish reversal, support level confirmed',
        reliability: 'High',
        detected: true,
      });
    }

    // Ascending Triangle (Bullish)
    const recentHighs = recent.slice(-5);
    const recentLows = recent.slice(-5);
    const highsFlat = Math.max(...recentHighs) - Math.min(...recentHighs) < Math.max(...recentHighs) * 0.01;
    const lowsRising = recentLows[4] > recentLows[0];
    if (highsFlat && lowsRising) {
      patterns.push({
        name: 'Ascending Triangle',
        type: 'bullish',
        description: 'Bullish continuation, breakout expected',
        reliability: 'Medium',
        detected: true,
      });
    }

    // Descending Triangle (Bearish)
    const lowsFlat = Math.max(...recentLows) - Math.min(...recentLows) < Math.max(...recentLows) * 0.01;
    const highsFalling = recentHighs[4] < recentHighs[0];
    if (lowsFlat && highsFalling) {
      patterns.push({
        name: 'Descending Triangle',
        type: 'bearish',
        description: 'Bearish continuation, breakdown expected',
        reliability: 'Medium',
        detected: true,
      });
    }

    return patterns;
  };

  const candlestickPatterns = detectCandlestickPatterns();
  const chartPatterns = detectChartPatterns();
  const allPatterns = [...candlestickPatterns, ...chartPatterns];

  const getPatternIcon = (type: string) => {
    if (type === 'bullish') return TrendingUp;
    if (type === 'bearish') return TrendingDown;
    return Activity;
  };

  const getPatternColor = (type: string) => {
    if (type === 'bullish') return 'text-green-500';
    if (type === 'bearish') return 'text-red-500';
    return 'text-yellow-500';
  };

  const getPatternBg = (type: string) => {
    if (type === 'bullish') return 'bg-green-900 border-green-500';
    if (type === 'bearish') return 'bg-red-900 border-red-500';
    return 'bg-yellow-900 border-yellow-500';
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">Pattern Recognition</h2>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-500" />
          <span className="text-sm text-gray-400">{allPatterns.length} patterns detected</span>
        </div>
      </div>

      {allPatterns.length > 0 ? (
        <div className="space-y-4">
          {/* Candlestick Patterns */}
          {candlestickPatterns.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-3">📊 Candlestick Patterns</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {candlestickPatterns.map((pattern, idx) => {
                  const Icon = getPatternIcon(pattern.type);
                  return (
                    <div
                      key={idx}
                      className={`${getPatternBg(pattern.type)} bg-opacity-20 border-l-4 rounded-lg p-4`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Icon className={`w-5 h-5 ${getPatternColor(pattern.type)}`} />
                          <h4 className="font-bold text-white">{pattern.name}</h4>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            pattern.reliability === 'High'
                              ? 'bg-green-700 text-green-200'
                              : pattern.reliability === 'Medium'
                              ? 'bg-yellow-700 text-yellow-200'
                              : 'bg-gray-700 text-gray-200'
                          }`}
                        >
                          {pattern.reliability}
                        </span>
                      </div>
                      <p className="text-sm text-gray-300">{pattern.description}</p>
                      <p className={`text-xs font-semibold mt-2 ${getPatternColor(pattern.type)}`}>
                        {pattern.type.toUpperCase()}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Chart Patterns */}
          {chartPatterns.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-3">📈 Chart Patterns</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {chartPatterns.map((pattern, idx) => {
                  const Icon = getPatternIcon(pattern.type);
                  return (
                    <div
                      key={idx}
                      className={`${getPatternBg(pattern.type)} bg-opacity-20 border-l-4 rounded-lg p-4`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Icon className={`w-5 h-5 ${getPatternColor(pattern.type)}`} />
                          <h4 className="font-bold text-white">{pattern.name}</h4>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            pattern.reliability === 'High'
                              ? 'bg-green-700 text-green-200'
                              : pattern.reliability === 'Medium'
                              ? 'bg-yellow-700 text-yellow-200'
                              : 'bg-gray-700 text-gray-200'
                          }`}
                        >
                          {pattern.reliability}
                        </span>
                      </div>
                      <p className="text-sm text-gray-300">{pattern.description}</p>
                      <p className={`text-xs font-semibold mt-2 ${getPatternColor(pattern.type)}`}>
                        {pattern.type.toUpperCase()}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8">
          <Activity className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500">No patterns detected yet</p>
          <p className="text-sm text-gray-600 mt-1">
            Patterns will appear as more data is collected
          </p>
        </div>
      )}

      {/* Pattern Guide */}
      <div className="mt-4 bg-blue-900 bg-opacity-20 border border-blue-700 rounded-lg p-4">
        <h3 className="text-sm font-bold text-blue-300 mb-2">🔍 Pattern Guide:</h3>
        <ul className="text-xs text-gray-300 space-y-1">
          <li>
            • <strong>Candlestick Patterns:</strong> Formasi 1-3 candle yang mengindikasikan reversal atau continuation
          </li>
          <li>
            • <strong>Chart Patterns:</strong> Formasi harga yang terbentuk dari beberapa periode
          </li>
          <li>
            • <strong>Reliability:</strong> High = akurasi tinggi, Medium = perlu konfirmasi, Low = sinyal lemah
          </li>
          <li>
            • <strong>Bullish:</strong> Potensi harga naik | <strong>Bearish:</strong> Potensi harga turun
          </li>
        </ul>
      </div>
    </div>
  );
};

export default PatternRecognition;
