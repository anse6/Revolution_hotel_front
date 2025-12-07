import { Spin } from "antd";
import React, { useEffect, useState } from "react";

type PaymentStats = {
  label: string;
  value: number;
  color: string;
};

type ApiResponse = {
  message: string;
  payment_stats: PaymentStats[];
};

export const PaymentStatsChart: React.FC = () => {
  const [paymentStats, setPaymentStats] = useState<PaymentStats[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Récupération des données depuis l'API
  useEffect(() => {
    const fetchPaymentStats = async () => {
      try {
        setLoading(true);
        const token = sessionStorage.getItem("access_token");

        if (!token) {
          throw new Error("Token d'authentification non trouvé");
        }

        const response = await fetch(
          "http://localhost:5000/api/payment-stats",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Erreur lors de la récupération des données");
        }

        const data: ApiResponse = await response.json();
        setPaymentStats(data.payment_stats);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Une erreur est survenue"
        );
        console.error("Erreur:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentStats();
  }, []);

  const handleExport = () => {
    // Simuler l'export PDF
    const content = `Statistiques de paiement\n\n${paymentStats
      .map((stat) => `${stat.label}: ${stat.value.toFixed(1)}%`)
      .join("\n")}`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "statistiques-paiements.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Affichage pendant le chargement
  if (loading) {
    return (
      <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
        <Spin size="large" tip="Chargement..." />
      </div>
    );
  }

  // Affichage en cas d'erreur
  if (error) {
    return (
      <div className="w-full h-full font-sans bg-white rounded-lg p-2 sm:p-6 shadow-sm">
        <div className="flex justify-center items-center h-48">
          <div className="text-red-500">Erreur: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full font-sans bg-white rounded-lg p-2 sm:p-6 shadow-sm">
      <div>
        {/* Header avec titre et icône d'export */}
        <div className="flex justify-between items-center mb-2 sm:mb-6">
          <h1 className="text-[8px] sm:text-lg font-bold">
            Statistique de paiements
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

        <div className="relative flex justify-center items-center h-24 sm:h-48 md:h-64">
          <div className="relative w-20 sm:w-28 md:w-40 h-20 sm:h-28 md:h-40">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Dessin des arcs */}
              {paymentStats.map((stat, index) => {
                // Ne pas dessiner les arcs avec une valeur de 0
                if (stat.value === 0) return null;

                const previous = paymentStats
                  .slice(0, index)
                  .reduce((sum, s) => sum + s.value, 0);
                const startAngle = (previous / 100) * 360;
                const endAngle = ((previous + stat.value) / 100) * 360;

                // Cas spécial : si la valeur est 100%, dessiner un cercle complet
                if (stat.value >= 99.9) {
                  const fillColor =
                    stat.color === "bg-purple-400"
                      ? "#c4b5fd"
                      : stat.color === "bg-red-100"
                      ? "#fee2e2"
                      : "#fef9c3";

                  return (
                    <g key={index}>
                      <circle cx="50" cy="50" r="35" fill={fillColor} />
                    </g>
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
                    : "#fef9c3";

                return (
                  <g key={index}>
                    <path d={path} fill={fillColor} />
                  </g>
                );
              })}

              {/* Dessin des labels */}
              {paymentStats.map((stat, index) => {
                // Ne pas afficher les labels avec une valeur de 0
                if (stat.value === 0) return null;

                const previous = paymentStats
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

        <div className="mt-2 sm:mt-6 flex flex-wrap sm:grid sm:grid-cols-2 gap-1 sm:gap-2 text-[10px] sm:text-sm text-center sm:text-left">
          {paymentStats.map((stat, index) => (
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
