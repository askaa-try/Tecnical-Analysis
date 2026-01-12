import { useEffect, useRef } from 'react';

interface TradingViewWidgetProps {
  symbol?: string;
  interval?: string;
  theme?: 'light' | 'dark';
  height?: number;
}

const TradingViewWidget = ({ 
  symbol = 'OANDA:XAUUSD', 
  interval = '60',
  theme = 'dark',
  height = 500
}: TradingViewWidgetProps) => {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef(`tradingview_${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    if (!container.current) return;

    // Clear previous content
    container.current.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      if (typeof (window as any).TradingView !== 'undefined' && container.current) {
        new (window as any).TradingView.widget({
          autosize: true,
          symbol: symbol,
          interval: interval,
          timezone: 'Asia/Jakarta',
          theme: theme,
          style: '1', // Candlestick
          locale: 'id',
          toolbar_bg: '#1F2937',
          enable_publishing: false,
          hide_side_toolbar: false,
          allow_symbol_change: true,
          save_image: false,
          container_id: widgetId.current,
          height: height,
          width: '100%',
          // Enable drawing tools
          drawings_access: { type: 'black', tools: [ { name: 'Regression Trend' } ] },
          // No default studies/indicators
          studies: [],
          // Enable features
          enabled_features: [
            'study_templates',
            'use_localstorage_for_settings',
            'save_chart_properties_to_local_storage',
            'header_widget',
            'header_symbol_search',
            'header_resolutions',
            'header_chart_type',
            'header_settings',
            'header_indicators',
            'header_compare',
            'header_undo_redo',
            'header_screenshot',
            'header_fullscreen_button',
            'left_toolbar',
            'control_bar',
            'timeframes_toolbar',
            'edit_buttons_in_legend',
            'context_menus',
          ],
          // Disable some features for cleaner look
          disabled_features: [
            'use_localstorage_for_settings',
            'volume_force_overlay',
          ],
          // Chart overrides for better visibility
          overrides: {
            'mainSeriesProperties.candleStyle.upColor': '#10B981',
            'mainSeriesProperties.candleStyle.downColor': '#EF4444',
            'mainSeriesProperties.candleStyle.borderUpColor': '#10B981',
            'mainSeriesProperties.candleStyle.borderDownColor': '#EF4444',
            'mainSeriesProperties.candleStyle.wickUpColor': '#10B981',
            'mainSeriesProperties.candleStyle.wickDownColor': '#EF4444',
            'paneProperties.background': '#1F2937',
            'paneProperties.backgroundType': 'solid',
          },
          // Loading screen
          loading_screen: { backgroundColor: '#1F2937', foregroundColor: '#3B82F6' },
        });
      }
    };

    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, [symbol, interval, theme, height]);

  return (
    <div className="tradingview-widget-container" style={{ height: `${height}px`, width: '100%' }}>
      <div id={widgetId.current} ref={container} style={{ height: '100%', width: '100%' }} />
    </div>
  );
};

export default TradingViewWidget;
