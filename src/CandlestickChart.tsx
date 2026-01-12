import { ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Bar } from 'recharts';

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  color: string;
}

interface CandlestickChartProps {
  data: CandleData[];
  currentPrice: number;
  supportLevels: number[];
  resistanceLevels: number[];
}

const Candlestick = (props: any) => {
  const { x, y, width, height, payload } = props;
  
  if (!payload || payload.open === undefined) return null;
  
  const { open, high, low, close } = payload;
  const isGreen = close >= open;
  const color = isGreen ? '#10B981' : '#EF4444';
  
  // Calculate positions relative to chart scale
  const ratio = height / (high - low || 1);
  const wickX = x + width / 2;
  
  const highY = y;
  const lowY = y + height;
  const bodyTop = y + (high - Math.max(open, close)) * ratio;
  const bodyBottom = y + (high - Math.min(open, close)) * ratio;
  
  return (
    <g>
      {/* Wick (high-low line) */}
      <line
        x1={wickX}
        y1={highY}
        x2={wickX}
        y2={lowY}
        stroke={color}
        strokeWidth={1}
      />
      
      {/* Body (open-close rectangle) */}
      <rect
        x={x + width * 0.2}
        y={bodyTop}
        width={width * 0.6}
        height={Math.max(bodyBottom - bodyTop, 1)}
        fill={color}
        stroke={color}
        strokeWidth={1}
      />
    </g>
  );
};

const CandlestickChart = ({ data, currentPrice, supportLevels, resistanceLevels }: CandlestickChartProps) => {
  // Transform data for rendering
  const chartData = data.map(candle => ({
    ...candle,
    range: [candle.low, candle.high],
    body: [Math.min(candle.open, candle.close), Math.max(candle.open, candle.close)]
  }));

  return (
    <ResponsiveContainer width="100%" height={450}>
      <ComposedChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis 
          dataKey="time" 
          stroke="#9CA3AF"
          tick={{ fill: '#9CA3AF', fontSize: 11 }}
        />
        <YAxis 
          domain={['dataMin - 30', 'dataMax + 30']}
          stroke="#9CA3AF"
          tick={{ fill: '#9CA3AF', fontSize: 11 }}
          tickFormatter={(value) => `$${value.toFixed(0)}`}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: '#1F2937', 
            border: '1px solid #374151',
            borderRadius: '8px',
            color: '#fff'
          }}
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              const data = payload[0].payload;
              return (
                <div className="bg-gray-800 border border-gray-700 p-3 rounded-lg">
                  <p className="text-white font-semibold mb-2">{data.time}</p>
                  <div className="text-sm space-y-1">
                    <p className="text-gray-300">Open: <span className="text-white font-semibold">${data.open.toFixed(2)}</span></p>
                    <p className="text-gray-300">High: <span className="text-green-400 font-semibold">${data.high.toFixed(2)}</span></p>
                    <p className="text-gray-300">Low: <span className="text-red-400 font-semibold">${data.low.toFixed(2)}</span></p>
                    <p className="text-gray-300">Close: <span className="text-white font-semibold">${data.close.toFixed(2)}</span></p>
                  </div>
                </div>
              );
            }
            return null;
          }}
        />
        
        {/* Candlesticks using Bar with custom shape */}
        <Bar 
          dataKey="high" 
          shape={<Candlestick />}
          isAnimationActive={false}
        />
        
        {/* Current Price Line */}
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
      </ComposedChart>
    </ResponsiveContainer>
  );
};

export default CandlestickChart;
