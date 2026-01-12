# 📊 Gold Trading Analyzer - XAU/USD

Aplikasi analisis trading emas (XAU/USD) dengan fitur lengkap untuk technical analysis, real-time data, dan rekomendasi trading.

![Gold Trading Analyzer](https://img.shields.io/badge/Trading-XAU%2FUSD-gold)
![React](https://img.shields.io/badge/React-18.2.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8)

## ✨ Fitur Utama

### 📈 Charts & Visualization
- **TradingView Chart** - Chart profesional dengan candlestick real-time
- **Price Chart** - Visualisasi harga dengan support & resistance lines
- **Interactive Charts** - Zoom, pan, dan tooltip interaktif

### 🎯 Technical Indicators
- **RSI (Relative Strength Index)** - Deteksi overbought/oversold
- **MACD** - Momentum dan trend analysis
- **Moving Averages** (MA20, MA50, MA200) - Trend confirmation
- **Consensus Signal** - Kombinasi semua indikator

### 💰 Trading Signals
Setiap indikator memberikan rekomendasi lengkap:
- **Entry Price** - Harga entry yang disarankan
- **Stop Loss** - Level stop loss untuk risk management
- **Take Profit** - Target profit
- **Risk:Reward Ratio** - Perbandingan risk vs reward

### 📅 Market Status
- **Real-time Market Status** - Open/Closed dengan countdown
- **Live Session Indicator** - Sesi Asia/London/New York yang sedang aktif
- **Trading Hours** - Jadwal lengkap market XAU/USD
- **Best Trading Times** - Rekomendasi waktu trading terbaik

### 📊 Support & Resistance
- **Auto-Detection** - Deteksi otomatis level support & resistance
- **Visual Lines** - Garis support (hijau) dan resistance (merah)
- **Distance Calculation** - Jarak harga ke level S/R

### 🔍 Pattern Recognition (Coming Soon)
- Candlestick patterns (Doji, Hammer, Engulfing, dll)
- Chart patterns (Double Top/Bottom, Triangles, dll)
- Auto-detection dengan reliability score

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm atau yarn

### Installation

```bash
# Clone repository
git clone https://github.com/askaa-try/Tecnical-Analysis.git
cd Tecnical-Analysis

# Install dependencies
npm install

# Run development server
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`

### Build untuk Production

```bash
npm run build
npm run preview
```

## 📱 Cara Menggunakan

### 1. Pilih Timeframe
Pilih timeframe sesuai style trading Anda:
- **M1, M5** - Scalping
- **M15, M30** - Day trading
- **H1, H4** - Swing trading
- **D1, W1** - Position trading

### 2. Analisis Technical Indicators
Lihat rekomendasi dari 3 indikator:
- **RSI** - Bagus untuk reversal trading
- **MACD** - Bagus untuk trend following
- **MA** - Bagus untuk trend confirmation
- **Consensus** - Kombinasi semua indikator (paling reliable)

### 3. Catat Entry, SL, TP
Setiap signal memberikan:
- Entry price
- Stop loss level
- Take profit target
- Risk:Reward ratio

### 4. Track Akurasi
Untuk mengetahui indikator mana yang paling akurat:
1. Screenshot/catat setiap signal
2. Tunggu 1-4 jam (tergantung timeframe)
3. Cek apakah harga bergerak sesuai prediksi
4. Hitung win rate: (Benar / Total) × 100%

### 5. Perhatikan Market Status
- ✅ **Market Open** - Aman untuk trading
- ❌ **Market Closed** - Hindari trading
- 🔥 **Overlap Session** - Best time untuk trading

## 🎯 Best Practices

### Waktu Trading Terbaik
1. **Overlap London-New York** (19:00-23:00 WIB) ⭐⭐⭐⭐⭐
   - Volatilitas tertinggi
   - Spread terendah
   - Likuiditas terbaik

2. **Overlap Asia-London** (14:00-16:00 WIB) ⭐⭐⭐⭐
   - Volatilitas mulai meningkat
   - Good for scalping

3. **London Session** (16:00-19:00 WIB) ⭐⭐⭐
   - Volatilitas tinggi
   - Swing trading

### Risk Management
- Gunakan Stop Loss pada setiap trade
- Risk maksimal 1-2% per trade
- Target Risk:Reward minimal 1:2
- Jangan trading saat news release penting

### Indikator Mana yang Paling Akurat?
Setelah tracking 20-30 trades, Anda akan tahu:
- **RSI** - Akurat di ranging market & reversal
- **MACD** - Akurat di trending market
- **MA** - Akurat di strong trend
- **Consensus** - Paling reliable overall

## 🛠️ Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Recharts** - Chart library
- **TradingView Widget** - Professional charts
- **Lucide React** - Icons

## 📊 Data Source

- **Gold Price API** - Real-time dari gold-api.com
- **TradingView** - Chart data dari OANDA:XAUUSD
- **Update Frequency** - Setiap 30 detik

## 🔧 Configuration

### Port Configuration
Edit `vite.config.ts` untuk mengubah port:
```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000, // Ubah sesuai kebutuhan
  },
})
```

### API Configuration
Edit `src/GoldAnalyzer.tsx` untuk mengubah API:
```typescript
const response = await fetch('https://api.gold-api.com/price/XAU');
```

## 📝 Roadmap

- [x] Real-time price data
- [x] Technical indicators (RSI, MACD, MA)
- [x] Trading signals dengan Entry/SL/TP
- [x] Market status & session indicator
- [x] Support & Resistance detection
- [ ] Pattern recognition
- [ ] Trading journal
- [ ] Backtesting
- [ ] Alerts & notifications
- [ ] Multi-asset support (Silver, Oil, dll)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## ⚠️ Disclaimer

**PENTING:** Aplikasi ini hanya untuk tujuan edukasi dan informasi. Bukan merupakan saran investasi atau trading. Trading forex dan commodities memiliki risiko tinggi. Selalu lakukan riset sendiri dan konsultasi dengan financial advisor sebelum trading.

## 📧 Contact

- GitHub: [@askaa-try](https://github.com/askaa-try)
- Repository: [Tecnical-Analysis](https://github.com/askaa-try/Tecnical-Analysis)

## 🙏 Acknowledgments

- TradingView untuk chart widget
- gold-api.com untuk real-time price data
- Recharts untuk chart library
- Lucide untuk icon library

---

**Happy Trading! 📈💰**

*Remember: Past performance is not indicative of future results. Always trade responsibly.*
