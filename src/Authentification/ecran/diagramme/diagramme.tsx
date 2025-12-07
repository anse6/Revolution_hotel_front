import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { Building2, Sparkles } from "lucide-react";


// ──────────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────────
interface HotelFromAPI {
  name: string;
  total_revenue: number;
}

interface HotelChartData {
  name: string;
  revenus: number;
  color: string;
}

interface PieData {
  name: string;
  value: number;
}

// ──────────────────────────────────────────────────────────────
// Couleurs
// ──────────────────────────────────────────────────────────────
const COLORS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f59e0b",
];

// ──────────────────────────────────────────────────────────────
// Tooltip BarChart personnalisé
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length > 0) {
    return (
      <div className="bg-white p-4 rounded-xl shadow-2xl border border-gray-200">
        <p className="font-semibold text-gray-800 mb-2">{label}</p>
        <p className="text-gray-700">
          Revenus :{" "}
          <span className="font-bold text-blue-600">
            {new Intl.NumberFormat("fr-FR", {
              style: "currency",
              currency: "XAF",
            }).format(payload[0].value)}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

// ──────────────────────────────────────────────────────────────
// Tooltip PieChart personnalisé
const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload as { name: string; value: number };

    return (
      <div className="bg-black/90 backdrop-blur-xl p-6 rounded-3xl shadow-2xl border border-purple-500/30 text-white">
        <p className="font-bold text-lg mb-2">{data.name}</p>
        <p>
          Revenus :{" "}
          <span className="font-bold">
            {new Intl.NumberFormat("fr-FR", {
              style: "currency",
              currency: "XAF",
            }).format(data.value)}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

// ─────────────────────────────────────────────────────────────
// Composant principal
// ─────────────────────────────────────────────────────────────
const HotelRevenueDashboard: React.FC = () => {
  const [hotelData, setHotelData] = useState<HotelChartData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHotelRevenues = async () => {
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token)
          throw new Error("Token manquant. Veuillez vous reconnecter.");

        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/hotels/revenues`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) throw new Error(`Erreur ${response.status}`);

        const result = await response.json();
        const hotelsFromApi: HotelFromAPI[] = result.hotels || [];

        const chartData: HotelChartData[] = hotelsFromApi.map((hotel, i) => ({
          name: hotel.name,
          revenus: hotel.total_revenue,
          color: COLORS[i % COLORS.length],
        }));

        setHotelData(chartData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };

    fetchHotelRevenues();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <p className="text-xl text-gray-600">Chargement des données...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center">
        <p className="text-xl text-red-600 font-medium">Erreur : {error}</p>
      </div>
    );
  }

  if (hotelData.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <p className="text-xl text-gray-600">Aucun hôtel trouvé.</p>
      </div>
    );
  }

  const pieData: PieData[] = hotelData.map((h) => ({
    name: h.name,
    value: h.revenus,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-12">
          Tableau de bord des revenus
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Bar Chart */}
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Building2 className="w-8 h-8 text-purple-600" />
              Revenus par hôtel
            </h2>
            <ResponsiveContainer width="100%" height={420}>
              <BarChart
                data={hotelData}
                margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
              >
                <CartesianGrid strokeDasharray="4 4" stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  angle={-40}
                  textAnchor="end"
                  height={100}
                  fontSize={13}
                />
                <YAxis
                  tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenus" radius={[12, 12, 0, 0]}>
                  {hotelData.map((entry, i) => (
                    <Cell key={`bar-${i}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-purple-600" />
              Répartition des revenus
            </h2>
            <ResponsiveContainer width="100%" height={420}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={140}
                  paddingAngle={4}
                  cornerRadius={10}
                >
                  {hotelData.map((entry, i) => (
                    <Cell key={`pie-${i}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Légende */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              {hotelData.map((hotel) => (
                <div key={hotel.name} className="flex items-center gap-3">
                  <div
                    className="w-5 h-5 rounded-full shadow-md"
                    style={{ backgroundColor: hotel.color }}
                  />
                  <span className="text-sm font-medium text-gray-700 truncate">
                    {hotel.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelRevenueDashboard;
