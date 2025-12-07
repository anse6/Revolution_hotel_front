import { Spin } from "antd";
import React, { useEffect, useState } from "react";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

type RevenueStats = {
  label: string;
  value: number;
  color: string;
  absoluteValue: number;
};

export const PaymentStatsChart: React.FC = () => {
  const [revenueStats, setRevenueStats] = useState<RevenueStats[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHotelRevenues = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          throw new Error("Token d'accès non trouvé dans sessionStorage");
        }

        const response = await fetch(`${API_BASE_URL}/hotels/revenues`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }

        const result = await response.json();
        const hotels = result.hotels || [];

        if (hotels.length === 0) {
          setRevenueStats([]);
          return;
        }

        // Calculer le total des revenus
        const totalRevenue = hotels.reduce(
          (sum: number, hotel: any) => sum + hotel.total_revenue,
          0
        );

        // Mapper les hôtels : nom et pourcentage
        const colors = [
          "bg-purple-400",
          "bg-blue-400",
          "bg-green-400",
          "bg-yellow-400",
          "bg-red-400",
          "bg-indigo-400",
          "bg-pink-400",
        ];

        const mappedData: RevenueStats[] = hotels.map(
          (hotel: any, index: number) => ({
            label: hotel.name,
            value:
              totalRevenue > 0 ? (hotel.total_revenue / totalRevenue) * 100 : 0,
            color: colors[index % colors.length],
            absoluteValue: hotel.total_revenue,
          })
        );

        setRevenueStats(mappedData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHotelRevenues();
  }, []);

  const handleExport = () => {
    const content = `Statistiques des revenus par hôtel\n\n${revenueStats
      .map(
        (stat) =>
          `${stat.label}: ${new Intl.NumberFormat("fr-FR").format(
            stat.absoluteValue
          )} F CFA (${stat.value.toFixed(1)}%)`
      )
      .join("\n")}`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "statistiques-revenus-hotels.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
        <Spin size="large" tip="Chargement..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full font-sans bg-white rounded-lg p-2 sm:p-6 shadow-sm">
        <div className="flex justify-center items-center h-48 text-red-500">
          Erreur: {error}
        </div>
      </div>
    );
  }

  if (revenueStats.length === 0) {
    return (
      <div className="w-full h-full font-sans bg-white rounded-lg p-2 sm:p-6 shadow-sm">
        <div className="flex justify-center items-center h-48 text-gray-500">
          Aucun hôtel trouvé.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full font-sans bg-white rounded-lg p-2 sm:p-6 shadow-sm">
      <div>
        {/* En-tête avec export */}
        <div className="flex justify-between items-center mb-2 sm:mb-6">
          <h1 className="text-[8px] sm:text-lg font-bold">
            Statistique des revenus par hôtel
          </h1>

          <div className="relative group">
            <button
              onClick={handleExport}
              className="p-1 sm:p-2 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-600 hover:text-purple-700 transition-colors duration-200 group-hover:scale-105 transform"
              title="Exporter les données"
            ></button>

            <div className="absolute bottom-full right-0 mb-1 sm:mb-2 px-1 sm:px-2 py-0.5 sm:py-1 text-[10px] sm:text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
              Exporter les données
              <div className="absolute top-full right-1 sm:right-2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-transparent border-t-gray-800"></div>
            </div>
          </div>
        </div>

        {/* Diagramme */}
        <div className="relative flex justify-center items-center h-24 sm:h-48 md:h-64">
          <div className="relative w-20 sm:w-28 md:w-40 h-20 sm:h-28 md:h-40">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {revenueStats.map((stat, index) => {
                if (stat.value === 0) return null;

                const previous = revenueStats
                  .slice(0, index)
                  .reduce((sum, s) => sum + s.value, 0);
                const startAngle = (previous / 100) * 360;
                const endAngle = ((previous + stat.value) / 100) * 360;

                if (stat.value >= 99.9) {
                  const fillColor =
                    stat.color === "bg-purple-400"
                      ? "#c4b5fd"
                      : stat.color === "bg-red-100"
                      ? "#fee2e2"
                      : stat.color === "bg-yellow-400"
                      ? "#fef9c3"
                      : "#a7f3d0"; // fallback
                  return (
                    <circle
                      key={index}
                      cx="50"
                      cy="50"
                      r="35"
                      fill={fillColor}
                    />
                  );
                }

                const x1 =
                  50 + 35 * Math.cos(((startAngle - 90) * Math.PI) / 180);
                const y1 =
                  50 + 35 * Math.sin(((startAngle - 90) * Math.PI) / 180);
                const x2 =
                  50 + 35 * Math.cos(((endAngle - 90) * Math.PI) / 180);
                const y2 =
                  50 + 35 * Math.sin(((endAngle - 90) * Math.PI) / 180);
                const largeArc = endAngle - startAngle <= 180 ? "0" : "1";

                const path = `M 50 50 L ${x1} ${y1} A 35 35 0 ${largeArc} 1 ${x2} ${y2} Z`;

                const fillColor =
                  stat.color === "bg-purple-400"
                    ? "#c4b5fd"
                    : stat.color === "bg-red-100"
                    ? "#fee2e2"
                    : stat.color === "bg-yellow-400"
                    ? "#fef9c3"
                    : stat.color === "bg-blue-400"
                    ? "#dbeafe"
                    : stat.color === "bg-green-400"
                    ? "#a7f3d0"
                    : stat.color === "bg-indigo-400"
                    ? "#e0e7ff"
                    : "#fbcfe8"; // fallback

                return <path key={index} d={path} fill={fillColor} />;
              })}

              {/* Labels */}
              {revenueStats.map((stat, index) => {
                if (stat.value === 0) return null;
                const previous = revenueStats
                  .slice(0, index)
                  .reduce((sum, s) => sum + s.value, 0);
                const startAngle = (previous / 100) * 360;
                const endAngle = ((previous + stat.value) / 100) * 360;
                const labelAngle = startAngle + (endAngle - startAngle) / 2;

                const labelX =
                  50 + 28 * Math.cos(((labelAngle - 90) * Math.PI) / 180);
                const labelY =
                  50 + 28 * Math.sin(((labelAngle - 90) * Math.PI) / 180);

                return (
                  <text
                    key={index}
                    x={labelX}
                    y={labelY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="5"
                    fontWeight="bold"
                    fill="#4b5563"
                  >
                    {`${stat.value.toFixed(1)}%`}
                  </text>
                );
              })}

              <circle cx="50" cy="50" r="20" fill="white" />
            </svg>
          </div>
        </div>

        {/* Légende */}
        <div className="mt-2 sm:mt-6 flex flex-wrap sm:grid sm:grid-cols-2 gap-1 sm:gap-2 text-[10px] sm:text-sm text-center sm:text-left">
          {revenueStats.map((stat, index) => (
            <div
              key={index}
              className="flex items-center justify-center sm:justify-start"
            >
              <div
                className={`w-2 sm:w-3 h-2 sm:h-3 rounded-full mr-1 sm:mr-2 ${stat.color}`}
              ></div>
              <span className="text-gray-600">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PaymentStatsChart;
