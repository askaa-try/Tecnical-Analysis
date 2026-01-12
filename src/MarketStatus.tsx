import { Clock, Calendar, AlertCircle, CheckCircle, XCircle, Activity } from 'lucide-react';
import { useState, useEffect } from 'react';

const MarketStatus = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [marketStatus, setMarketStatus] = useState<{
    isOpen: boolean;
    status: string;
    nextEvent: string;
    timeUntil: string;
  }>({
    isOpen: false,
    status: 'Closed',
    nextEvent: '',
    timeUntil: '',
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      updateMarketStatus();
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const updateMarketStatus = () => {
    const now = new Date();
    const day = now.getDay(); // 0 = Sunday, 6 = Saturday
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentMinutes = hours * 60 + minutes;

    // XAU/USD trading hours (24/5 market)
    // Opens: Monday 00:00 GMT (07:00 WIB)
    // Closes: Friday 23:00 GMT (06:00 WIB Saturday)

    let isOpen = false;
    let status = 'Closed';
    let nextEvent = '';
    let timeUntil = '';

    // Weekend (Saturday & Sunday)
    if (day === 0 || day === 6) {
      isOpen = false;
      status = 'Weekend - Market Closed';
      
      // Calculate time until Monday open
      const daysUntilMonday = day === 0 ? 1 : 2;
      const mondayOpen = new Date(now);
      mondayOpen.setDate(now.getDate() + daysUntilMonday);
      mondayOpen.setHours(7, 0, 0, 0); // 07:00 WIB
      
      const diff = mondayOpen.getTime() - now.getTime();
      const hoursLeft = Math.floor(diff / (1000 * 60 * 60));
      const minutesLeft = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      nextEvent = 'Market opens Monday 07:00 WIB';
      timeUntil = `${hoursLeft}h ${minutesLeft}m`;
    }
    // Friday after 06:00 WIB (market closed)
    else if (day === 5 && hours >= 6) {
      isOpen = false;
      status = 'Market Closed';
      nextEvent = 'Market opens Monday 07:00 WIB';
      
      const mondayOpen = new Date(now);
      mondayOpen.setDate(now.getDate() + 3);
      mondayOpen.setHours(7, 0, 0, 0);
      
      const diff = mondayOpen.getTime() - now.getTime();
      const hoursLeft = Math.floor(diff / (1000 * 60 * 60));
      timeUntil = `${hoursLeft}h`;
    }
    // Monday before 07:00 WIB
    else if (day === 1 && hours < 7) {
      isOpen = false;
      status = 'Pre-Market';
      nextEvent = 'Market opens at 07:00 WIB';
      
      const minutesUntilOpen = (7 * 60) - currentMinutes;
      const hoursLeft = Math.floor(minutesUntilOpen / 60);
      const minutesLeft = minutesUntilOpen % 60;
      timeUntil = `${hoursLeft}h ${minutesLeft}m`;
    }
    // Market is open (Monday 07:00 - Friday 06:00 WIB)
    else {
      isOpen = true;
      status = 'Market Open';
      
      // Calculate time until Friday close
      let fridayClose = new Date(now);
      const daysUntilFriday = (5 - day + 7) % 7;
      fridayClose.setDate(now.getDate() + daysUntilFriday);
      fridayClose.setHours(6, 0, 0, 0);
      
      // If it's already Friday, check if we're before 06:00
      if (day === 5) {
        fridayClose = new Date(now);
        fridayClose.setHours(6, 0, 0, 0);
      }
      
      const diff = fridayClose.getTime() - now.getTime();
      const hoursLeft = Math.floor(diff / (1000 * 60 * 60));
      const minutesLeft = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      nextEvent = 'Market closes Friday 06:00 WIB';
      timeUntil = `${hoursLeft}h ${minutesLeft}m`;
    }

    setMarketStatus({ isOpen, status, nextEvent, timeUntil });
  };

  const getDayName = (day: number) => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return days[day];
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Market Status - XAU/USD</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Current Status */}
        <div className={`rounded-lg p-4 border-2 ${
          marketStatus.isOpen 
            ? 'bg-green-900 bg-opacity-30 border-green-500' 
            : 'bg-red-900 bg-opacity-30 border-red-500'
        }`}>
          <div className="flex items-center gap-3 mb-3">
            {marketStatus.isOpen ? (
              <CheckCircle className="w-8 h-8 text-green-500" />
            ) : (
              <XCircle className="w-8 h-8 text-red-500" />
            )}
            <div>
              <h3 className="text-2xl font-bold text-white">{marketStatus.status}</h3>
              <p className="text-sm text-gray-400">
                {getDayName(currentTime.getDay())}, {currentTime.toLocaleDateString('id-ID')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-gray-300">
            <Clock className="w-4 h-4" />
            <span className="text-lg font-mono">
              {currentTime.toLocaleTimeString('id-ID')} WIB
            </span>
          </div>
        </div>

        {/* Next Event */}
        <div className="bg-gray-900 rounded-lg p-4 border-l-4 border-blue-500">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-6 h-6 text-blue-500" />
            <h3 className="text-lg font-bold text-white">Next Event</h3>
          </div>
          <p className="text-gray-300 mb-2">{marketStatus.nextEvent}</p>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-xl font-bold text-blue-400">{marketStatus.timeUntil}</span>
          </div>
        </div>
      </div>

      {/* Trading Hours Info */}
      <div className="mt-4 bg-blue-900 bg-opacity-20 border border-blue-700 rounded-lg p-4">
        <div className="flex items-start gap-2 mb-3">
          <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-blue-300 mb-2">📅 Jadwal Trading XAU/USD:</h3>
            <ul className="text-xs text-gray-300 space-y-1">
              <li>• <strong>Senin - Jumat:</strong> Market buka 24 jam non-stop</li>
              <li>• <strong>Buka:</strong> Senin 07:00 WIB (00:00 GMT)</li>
              <li>• <strong>Tutup:</strong> Jumat 06:00 WIB (23:00 GMT Kamis)</li>
              <li>• <strong>Weekend:</strong> Sabtu & Minggu market tutup</li>
              <li>• <strong>Volatilitas Tinggi:</strong> Saat overlap sesi London-New York (19:00-01:00 WIB)</li>
              <li>• <strong>Spread Rendah:</strong> Sesi London & New York (14:00-23:00 WIB)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Trading Sessions */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        {(() => {
          const hours = currentTime.getHours();
          const isAsiaActive = hours >= 7 && hours < 16;
          const isLondonActive = hours >= 14 && hours < 23;
          const isNewYorkActive = (hours >= 19 && hours < 24) || (hours >= 0 && hours < 4);
          
          return (
            <>
              <div className={`rounded-lg p-3 border-l-4 ${
                isAsiaActive 
                  ? 'bg-yellow-900 bg-opacity-40 border-yellow-500' 
                  : 'bg-gray-900 border-gray-700'
              }`}>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-bold text-white">🌏 Sesi Asia</h4>
                  {isAsiaActive && (
                    <span className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-yellow-600 text-white font-semibold">
                      <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                      LIVE
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400">07:00 - 16:00 WIB</p>
                <p className={`text-xs mt-1 ${isAsiaActive ? 'text-yellow-300 font-semibold' : 'text-gray-500'}`}>
                  Volatilitas: Rendah-Sedang
                </p>
              </div>
              
              <div className={`rounded-lg p-3 border-l-4 ${
                isLondonActive 
                  ? 'bg-blue-900 bg-opacity-40 border-blue-500' 
                  : 'bg-gray-900 border-gray-700'
              }`}>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-bold text-white">🇬🇧 Sesi London</h4>
                  {isLondonActive && (
                    <span className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-blue-600 text-white font-semibold">
                      <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                      LIVE
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400">14:00 - 23:00 WIB</p>
                <p className={`text-xs mt-1 ${isLondonActive ? 'text-blue-300 font-semibold' : 'text-gray-500'}`}>
                  Volatilitas: Tinggi
                </p>
              </div>
              
              <div className={`rounded-lg p-3 border-l-4 ${
                isNewYorkActive 
                  ? 'bg-green-900 bg-opacity-40 border-green-500' 
                  : 'bg-gray-900 border-gray-700'
              }`}>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-bold text-white">🇺🇸 Sesi New York</h4>
                  {isNewYorkActive && (
                    <span className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-green-600 text-white font-semibold">
                      <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                      LIVE
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400">19:00 - 04:00 WIB</p>
                <p className={`text-xs mt-1 ${isNewYorkActive ? 'text-green-300 font-semibold' : 'text-gray-500'}`}>
                  Volatilitas: Sangat Tinggi
                </p>
              </div>
            </>
          );
        })()}
      </div>

      {/* Active Session Info */}
      {(() => {
        const hours = currentTime.getHours();
        const isAsiaActive = hours >= 7 && hours < 16;
        const isLondonActive = hours >= 14 && hours < 23;
        const isNewYorkActive = (hours >= 19 && hours < 24) || (hours >= 0 && hours < 4);
        const isOverlap = (isLondonActive && isNewYorkActive) || (isAsiaActive && isLondonActive);
        
        let activeSession = '';
        let sessionAdvice = '';
        
        if (isLondonActive && isNewYorkActive) {
          activeSession = '🔥 Overlap London-New York';
          sessionAdvice = 'Waktu TERBAIK untuk trading! Volatilitas & likuiditas tertinggi. Spread paling rendah.';
        } else if (isAsiaActive && isLondonActive) {
          activeSession = '⚡ Overlap Asia-London';
          sessionAdvice = 'Volatilitas mulai meningkat. Good time untuk scalping & day trading.';
        } else if (isLondonActive) {
          activeSession = '🇬🇧 Sesi London Aktif';
          sessionAdvice = 'Volatilitas tinggi. Banyak pergerakan harga. Cocok untuk swing trading.';
        } else if (isNewYorkActive) {
          activeSession = '🇺🇸 Sesi New York Aktif';
          sessionAdvice = 'Volatilitas sangat tinggi. Perhatikan news release dari US.';
        } else if (isAsiaActive) {
          activeSession = '🌏 Sesi Asia Aktif';
          sessionAdvice = 'Volatilitas rendah-sedang. Cocok untuk range trading & scalping kecil.';
        } else {
          activeSession = '😴 Off-Hours';
          sessionAdvice = 'Volatilitas sangat rendah. Spread melebar. Sebaiknya hindari trading.';
        }
        
        return (
          <div className={`mt-4 rounded-lg p-4 border-2 ${
            isOverlap 
              ? 'bg-orange-900 bg-opacity-30 border-orange-500' 
              : marketStatus.isOpen 
                ? 'bg-green-900 bg-opacity-20 border-green-700' 
                : 'bg-gray-900 border-gray-700'
          }`}>
            <div className="flex items-center gap-3 mb-2">
              <Activity className={`w-6 h-6 ${isOverlap ? 'text-orange-400' : 'text-blue-400'}`} />
              <h3 className="text-lg font-bold text-white">{activeSession}</h3>
            </div>
            <p className="text-sm text-gray-300">{sessionAdvice}</p>
          </div>
        );
      })()}

      {/* Important Notes */}
      <div className="mt-4 bg-yellow-900 bg-opacity-20 border border-yellow-700 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-yellow-300 mb-2">⚠️ Catatan Penting:</h3>
            <ul className="text-xs text-gray-300 space-y-1">
              <li>• Market bisa tutup lebih awal saat hari libur besar (Christmas, New Year)</li>
              <li>• Spread bisa melebar saat low liquidity (weekend open, news release)</li>
              <li>• Hindari trading saat rilis berita ekonomi penting (NFP, FOMC, CPI)</li>
              <li>• Best time to trade: Overlap London-New York (19:00-23:00 WIB)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketStatus;
