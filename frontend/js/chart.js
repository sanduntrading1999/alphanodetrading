/**
 * TradingView Advanced Real-Time Chart Widget Integration
 * ALPHA NODE TRADING - Defaulting to XAUUSD & NAS100
 */

let currentTvSymbol = "OANDA:XAUUSD";
let currentTvTimeframe = "15";

function initTradingViewWidget(symbol = "OANDA:XAUUSD", interval = "15") {
  const container = document.getElementById('tradingview_chart_container');
  if (!container) return;

  container.innerHTML = ''; // clear existing widget

  const widgetDiv = document.createElement('div');
  widgetDiv.id = 'tradingview_advanced_widget';
  widgetDiv.className = 'w-full h-full';
  container.appendChild(widgetDiv);

  const script = document.createElement('script');
  script.type = 'text/javascript';
  script.src = 'https://s3.tradingview.com/tv.js';
  script.async = true;
  script.onload = () => {
    if (typeof TradingView !== 'undefined') {
      new TradingView.widget({
        "autosize": true,
        "symbol": symbol,
        "interval": interval,
        "timezone": "Etc/UTC",
        "theme": "dark",
        "style": "1",
        "locale": "en",
        "toolbar_bg": "#070c18",
        "enable_publishing": false,
        "hide_top_toolbar": false,
        "hide_legend": false,
        "save_image": false,
        "container_id": "tradingview_advanced_widget",
        "backgroundColor": "rgba(7, 12, 24, 1)",
        "gridColor": "rgba(255, 255, 255, 0.04)",
        "hide_side_toolbar": false,
        "allow_symbol_change": true,
        "details": true,
        "hotlist": false,
        "calendar": false,
        "studies": [
          "STD;Supertrend",
          "STD;Volume"
        ]
      });
    }
  };
  container.appendChild(script);
}

function setupSymbolSwitchers() {
  const switchers = [
    { id: 'btn-chart-gold', symbol: 'OANDA:XAUUSD', name: 'GOLD (XAUUSD)' },
    { id: 'btn-chart-nas100', symbol: 'OANDA:NAS100USD', name: 'NASDAQ (NAS100)' },
    { id: 'btn-chart-us30', symbol: 'OANDA:US30USD', name: 'US30 (DOW)' },
    { id: 'btn-chart-eurusd', symbol: 'FX:EURUSD', name: 'EUR/USD' }
  ];

  switchers.forEach(item => {
    const btn = document.getElementById(item.id);
    if (btn) {
      btn.addEventListener('click', () => {
        currentTvSymbol = item.symbol;
        initTradingViewWidget(item.symbol, currentTvTimeframe);

        // Update active class
        document.querySelectorAll('.symbol-filter-btn').forEach(b => {
          b.classList.remove('bg-emerald-500', 'text-slate-950', 'font-bold');
          b.classList.add('text-slate-400');
        });
        btn.classList.remove('text-slate-400');
        btn.classList.add('bg-emerald-500', 'text-slate-950', 'font-bold');

        const label = document.getElementById('active-chart-asset-label');
        if (label) label.textContent = item.name;

        window.showToast(`Switched Live TradingView Chart to ${item.name}`, 'info');
      });
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTradingViewWidget("OANDA:XAUUSD", "15");
  setupSymbolSwitchers();
});
