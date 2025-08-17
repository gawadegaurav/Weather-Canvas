import { useState, useEffect } from "react";
import { FaSearch, FaTint, FaWind, FaThermometerHalf, FaClock, FaPalette, FaBalanceScale, FaRandom } from "react-icons/fa";
import { WiBarometer } from "react-icons/wi";

export default function WeatherApp() {
    const [query, setQuery] = useState("");
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [theme, setTheme] = useState("theme1");
    const [showThemeModal, setShowThemeModal] = useState(false);
    const [showCompareModal, setShowCompareModal] = useState(false);

    // Compare state
    const [city1, setCity1] = useState("");
    const [city2, setCity2] = useState("");
    const [compareData, setCompareData] = useState(null);
    const [compareLoading, setCompareLoading] = useState(false);

    const API_KEY = "565b2030b1e74e9796652725251708";

    const themes = {
        theme1: { bg: "#f8f4e9", card: "#fffdf5", accent: "#e0c097" },
        theme2: { bg: "#f0f8ff", card: "#ffffff", accent: "#87ceeb" },
        theme3: { bg: "#fff5f5", card: "#fffafa", accent: "#f08080" },
        theme4: { bg: "#f5fff7", card: "#ffffff", accent: "#90ee90" },
    };

    const randomCities = ["Tokyo", "London", "New York", "Sydney", "Paris", "Dubai", "Mumbai", "Cape Town"];

    useEffect(() => {
        const savedTheme = localStorage.getItem("weatherTheme");
        if (savedTheme) setTheme(savedTheme);
    }, []);

    useEffect(() => {
        localStorage.setItem("weatherTheme", theme);
    }, [theme]);

    const fetchWeather = async (city) => {
        const q = city || query;
        if (!q) return;
        setLoading(true);
        setError("");
        setWeather(null);
        try {
            const res = await fetch(
                `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${q}&days=7&aqi=no&alerts=no`
            );
            const data = await res.json();
            if (data.error) setError(data.error.message);
            else setWeather(data);
        } catch {
            setError("Failed to fetch weather data");
        }
        setLoading(false);
    };

    // Surprise city fetch
    const fetchRandomCity = () => {
        const randomCity = randomCities[Math.floor(Math.random() * randomCities.length)];
        fetchWeather(randomCity);
    };

    // Fetch Compare Data
    const fetchCompare = async () => {
        if (!city1 || !city2) return;
        setCompareLoading(true);
        try {
            const res1 = await fetch(
                `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city1}&aqi=no`
            );
            const res2 = await fetch(
                `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city2}&aqi=no`
            );
            const data1 = await res1.json();
            const data2 = await res2.json();
            if (data1.error || data2.error) {
                setCompareData({ error: "Invalid city names or unavailable data." });
            } else {
                setCompareData({ city1: data1, city2: data2 });
            }
        } catch {
            setCompareData({ error: "Failed to fetch comparison data" });
        }
        setCompareLoading(false);
    };

    // Weather badge system
    const getBadges = (data) => {
        const badges = [];
        if (data.temp_c > 35) badges.push("🔥 Hot Day Alert");
        if (data.temp_c < 10) badges.push("❄️ Chilly Weather");
        if (data.humidity > 80) badges.push("💧 Very Humid");
        if (data.wind_kph > 30) badges.push("🌪️ Windy");
        return badges;
    };

    return (
        <div
            className="flex flex-col items-center min-h-screen p-2 font-serif overflow-hidden transition-colors relative"
            style={{ backgroundColor: themes[theme].bg }}
        >
            {/* Animated background */}
            {weather && weather.current && (
                <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none">
                    {weather.current.condition.text.toLowerCase().includes("rain") && (
                        <div className="animate-pulse text-5xl opacity-20 absolute">🌧️</div>
                    )}
                    {weather.current.condition.text.toLowerCase().includes("snow") && (
                        <div className="animate-bounce text-5xl opacity-20 absolute">❄️</div>
                    )}
                    {weather.current.is_day === 0 && (
                        <div className="animate-pulse text-6xl opacity-20 absolute right-10 top-10">🌙</div>
                    )}
                </div>
            )}

            <div className="w-full max-w-2xl relative z-10">
                {/* Header */}
                <h1
                    className="text-2xl font-bold text-center text-gray-800 mb-4 underline decoration-wavy"
                    style={{ textDecorationColor: themes[theme].accent }}
                >
                    🌤 Weather Canvas
                </h1>

                {/* Input Section */}
                <div className="flex gap-2 mb-4 justify-center">
                    <input
                        type="text"
                        placeholder="Enter city or pincode"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="flex-1 max-w-xs p-1.5 rounded-lg border border-gray-700 shadow-inner bg-[#fffaf0] text-gray-900 text-sm focus:ring focus:ring-amber-500 outline-none"
                    />
                    <button
                        onClick={() => fetchWeather()}
                        className="px-3 py-1.5 rounded-lg border border-gray-800 shadow hover:opacity-80 transition flex items-center gap-1 text-sm font-semibold"
                        style={{ backgroundColor: themes[theme].accent }}
                    >
                        <FaSearch /> Search
                    </button>
                    <button
                        onClick={fetchRandomCity}
                        className="px-3 py-1.5 rounded-lg border border-gray-800 shadow hover:opacity-80 transition flex items-center gap-1 text-sm font-semibold"
                        style={{ backgroundColor: themes[theme].accent }}
                    >
                        <FaRandom /> Surprise
                    </button>
                </div>

                {/* Loading & Error */}
                {loading && <p className="text-center text-gray-700 text-sm">🎨 Painting your weather...</p>}
                {error && (
                    <div className="flex flex-col items-center justify-center mt-8 text-center">
                        <img src="https://cdn-icons-png.flaticon.com/512/6195/6195699.png"
                            alt="error" className="w-20 mb-3 animate-pulse" />
                        <p className="text-lg font-bold text-red-600">Oops! Something went wrong 😢</p>
                        <p className="text-sm text-gray-600 italic">{error}</p>
                        <button
                            onClick={() => setError("")}
                            className="mt-3 px-4 py-1.5 rounded-lg border border-gray-800 shadow hover:opacity-80 transition text-sm font-semibold"
                            style={{ backgroundColor: themes[theme].accent }}
                        >
                            Try Again 🎨
                        </button>
                    </div>
                )}

                {/* Placeholder */}
                {!weather && !loading && !error && (
                    <div className="flex flex-col items-center justify-center mt-10 text-center text-gray-700">
                        <img src="https://cdn-icons-png.flaticon.com/512/1116/1116453.png"
                            alt="placeholder" className="w-24 mb-4 opacity-80" />
                        <p className="text-lg font-semibold">Search your city to see the weather 🌍</p>
                        <p className="text-sm italic text-gray-500">Example: Mumbai, London, New York...</p>
                    </div>
                )}

                {/* Weather Info */}
                {weather && weather.location && weather.current && (
                    <div className="space-y-4">
                        {/* Current Weather */}
                        <div
                            className="border-2 border-gray-800 rounded-xl shadow p-4 text-center"
                            style={{ backgroundColor: themes[theme].card }}
                        >
                            <h2 className="text-lg font-bold text-gray-900 mb-1">
                                {weather.location.name}, {weather.location.country}
                            </h2>
                            <p className="text-gray-600 flex items-center justify-center gap-1 mb-1 italic text-xs">
                                <FaClock /> {weather.location.localtime}
                            </p>
                            <img src={weather.current.condition.icon} alt="weather icon"
                                className="mx-auto w-12 my-1" />
                            <p className="text-3xl font-extrabold text-amber-600">{weather.current.temp_c}°C</p>
                            <p className="text-xs font-medium text-gray-700 capitalize">{weather.current.condition.text}</p>

                            {/* Weather Badges */}
                            <div className="flex flex-wrap justify-center gap-2 mt-2">
                                {getBadges(weather.current).map((badge, idx) => (
                                    <span key={idx} className="px-2 py-0.5 bg-yellow-200 border border-gray-800 rounded-full text-xs font-semibold">
                                        {badge}
                                    </span>
                                ))}
                            </div>

                            {/* Details */}
                            <div className="grid grid-cols-2 gap-2 mt-3">
                                <div className="flex items-center gap-1.5 p-2 border border-gray-800 rounded-lg bg-[#fdf6e3] shadow text-xs">
                                    <FaThermometerHalf className="text-red-500 text-base" />
                                    <div>
                                        <p className="text-gray-600 text-[10px]">Feels Like</p>
                                        <p className="font-semibold">{weather.current.feelslike_c}°C</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 p-2 border border-gray-800 rounded-lg bg-[#f0f8ff] shadow text-xs">
                                    <FaTint className="text-blue-500 text-base" />
                                    <div>
                                        <p className="text-gray-600 text-[10px]">Humidity</p>
                                        <p className="font-semibold">{weather.current.humidity}%</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 p-2 border border-gray-800 rounded-lg bg-[#fefaf6] shadow text-xs">
                                    <FaWind className="text-gray-700 text-base" />
                                    <div>
                                        <p className="text-gray-600 text-[10px]">Wind</p>
                                        <p className="font-semibold">{weather.current.wind_kph} kph</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 p-2 border border-gray-800 rounded-lg bg-[#f5f0ff] shadow text-xs">
                                    <WiBarometer className="text-indigo-600 text-base" />
                                    <div>
                                        <p className="text-gray-600 text-[10px]">Pressure</p>
                                        <p className="font-semibold">{weather.current.pressure_mb} mb</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Forecast */}
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 mb-2 underline decoration-dotted">
                                📅 7-Day Forecast
                            </h3>
                            <div className="flex gap-2 overflow-x-auto pb-1">
                                {weather.forecast.forecastday.map((day, index) => (
                                    <div key={index}
                                        className="min-w-[90px] border border-gray-800 rounded-lg shadow p-2 flex-shrink-0 text-center text-xs hover:scale-105 transition"
                                        style={{ backgroundColor: themes[theme].card }}
                                    >
                                        <p className="font-semibold text-gray-900 text-xs">
                                            {new Date(day.date).toLocaleDateString("en-US", { weekday: "short", day: "numeric" })}
                                        </p>
                                        <img src={day.day.condition.icon} alt={day.day.condition.text}
                                            className="mx-auto w-8 my-1" />
                                        <p className="font-bold text-amber-700">{day.day.avgtemp_c}°C</p>
                                        <p className="text-[10px] text-gray-600">🌡 {day.day.maxtemp_c}° / {day.day.mintemp_c}°</p>
                                        <p className="text-[10px] text-gray-700 italic">{day.day.condition.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Floating Buttons */}
            <div className="fixed bottom-4 right-4 flex gap-3 z-20">
                <button
                    onClick={() => setShowCompareModal(true)}
                    className="p-3 rounded-full border border-gray-800 shadow-lg hover:scale-110 transition"
                    style={{ backgroundColor: themes[theme].accent }}
                >
                    <FaBalanceScale className="text-lg text-gray-900" />
                </button>
                <button
                    onClick={() => setShowThemeModal(true)}
                    className="p-3 rounded-full border border-gray-800 shadow-lg hover:scale-110 transition"
                    style={{ backgroundColor: themes[theme].accent }}
                >
                    <FaPalette className="text-lg text-gray-900" />
                </button>
            </div>

            {/* Theme Modal */}
            {showThemeModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-30">
                    <div className="bg-white border-2 border-gray-800 rounded-xl shadow-lg p-4 w-80">
                        <h2 className="text-lg font-bold mb-3 text-center">🎨 Choose Theme</h2>
                        <div className="grid grid-cols-2 gap-3">
                            {Object.keys(themes).map((key) => (
                                <button
                                    key={key}
                                    onClick={() => { setTheme(key); setShowThemeModal(false); }}
                                    className="h-16 rounded-lg border-2 border-gray-800 shadow"
                                    style={{ backgroundColor: themes[key].accent }}
                                />
                            ))}
                        </div>
                        <button
                            onClick={() => setShowThemeModal(false)}
                            className="mt-4 w-full px-3 py-1.5 rounded-lg border border-gray-800 shadow font-semibold hover:opacity-80"
                            style={{ backgroundColor: themes[theme].accent }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Compare Modal */}
            {showCompareModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-30">
                    <div className="bg-white border-2 border-gray-800 rounded-xl shadow-lg p-4 w-[90%] max-w-2xl">
                        <h2 className="text-lg font-bold mb-3 text-center">⚖ Compare Two Cities</h2>
                        <div className="flex gap-2 mb-3">
                            <input
                                type="text"
                                placeholder="First City"
                                value={city1}
                                onChange={(e) => setCity1(e.target.value)}
                                className="flex-1 p-2 border rounded-lg"
                            />
                            <input
                                type="text"
                                placeholder="Second City"
                                value={city2}
                                onChange={(e) => setCity2(e.target.value)}
                                className="flex-1 p-2 border rounded-lg"
                            />
                        </div>
                        <button
                            onClick={fetchCompare}
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-800 shadow font-semibold hover:opacity-80"
                            style={{ backgroundColor: themes[theme].accent }}
                        >
                            Compare
                        </button>

                        {/* Comparison Result */}
                        {compareLoading && <p className="mt-3 text-center text-sm">🔄 Comparing cities...</p>}
                        {compareData && !compareLoading && (
                            <div className="mt-4">
                                {compareData.error ? (
                                    <p className="text-center text-red-600 font-semibold">{compareData.error}</p>
                                ) : (
                                    <div className="grid grid-cols-2 gap-3">
                                        {[compareData.city1, compareData.city2].map((c, idx) => (
                                            <div key={idx} className="p-3 border border-gray-800 rounded-lg text-center bg-[#fefefe] shadow">
                                                <h3 className="font-bold text-gray-900">{c.location.name}</h3>
                                                <p className="text-sm text-gray-600 italic">{c.location.country}</p>
                                                <p className="text-xl font-extrabold text-amber-600">{c.current.temp_c}°C</p>
                                                <p className="text-xs text-gray-700">{c.current.condition.text}</p>
                                                <p className="text-xs text-gray-600">💧 {c.current.humidity}%</p>
                                                <p className="text-xs text-gray-600">🌬 {c.current.wind_kph} kph</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <button
                            onClick={() => setShowCompareModal(false)}
                            className="mt-4 w-full px-3 py-1.5 rounded-lg border border-gray-800 shadow font-semibold hover:opacity-80"
                            style={{ backgroundColor: themes[theme].accent }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

