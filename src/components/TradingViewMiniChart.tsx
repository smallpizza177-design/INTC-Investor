import React, { useEffect, useRef } from 'react';

interface TradingViewMiniChartProps {
  symbol?: string;
}

export const TradingViewMiniChart: React.FC<TradingViewMiniChartProps> = ({
  symbol = 'NASDAQ:INTC',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    const widgetHost = document.createElement('div');
    widgetHost.className = 'tradingview-widget-container__widget';
    widgetHost.style.width = '100%';
    widgetHost.style.height = '100%';

    const script = document.createElement('script');
    script.src =
      'https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js';
    script.type = 'text/javascript';
    script.async = true;
    script.textContent = JSON.stringify({
      symbol,
      width: '100%',
      height: '100%',
      locale: 'en',
      dateRange: '3M',
      colorTheme: 'dark',
      isTransparent: true,
      autosize: true,
      largeChartUrl: '',
      noTimeScale: false,
      chartOnly: false,
    });

    container.appendChild(widgetHost);
    container.appendChild(script);

    return () => {
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    };
  }, [symbol]);

  return (
    <div
      aria-label="TradingView INTC Mini Chart"
      className="flex h-[208px] flex-col overflow-hidden rounded-[6px] border border-[#1E3A5F] bg-[#07162B]/90 px-3 pt-2 pb-1"
    >
      <div
        ref={containerRef}
        className="tradingview-widget-container min-h-0 flex-1 w-full"
      />
    </div>
  );
};
