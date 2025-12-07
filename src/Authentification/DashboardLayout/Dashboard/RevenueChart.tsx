import { Spin } from "antd";
import React, { useState, useEffect, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface DataPoint {
  periode: string;
  count: number;
  debut?: string;
  fin?: string;
}

interface UserConnectionsData {
  valeur: number;
  variation_percent: number;
  granularite: string;
  detail: DataPoint[];
}

type Granularity = "jour" | "semaine" | "mois" | "annee";

const UserConnectionsChart: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Granularity>("semaine");
  const [currentPage, setCurrentPage] = useState(0);
  const [data, setData] = useState<UserConnectionsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const paginationLimits: Record<Granularity, { min: number; max: number }> = {
    jour: { min: -50, max: 50 },
    semaine: { min: -50, max: 50 },
    mois: { min: -24, max: 24 },
    annee: { min: -10, max: 10 },
  };

  // Fetch user connections data
  useEffect(() => {
    const fetchUserConnectionsData = async () => {
      try {
        setLoading(true);
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage(
            "Vous devez être connecté pour voir les statistiques de connexions"
          );
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/user-connections?granularity=${activeTab}&page=${currentPage}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error("Session expirée. Veuillez vous reconnecter.");
          }
          if (response.status === 400) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Paramètres invalides");
          }
          throw new Error(
            "Erreur lors de la récupération des statistiques de connexions"
          );
        }

        const responseData: UserConnectionsData = await response.json();
        setData(responseData);
        setErrorMessage("");
      } catch (err: any) {
        setErrorMessage(
          err.message ||
            "Erreur lors du chargement des statistiques de connexions"
        );
        console.error("Erreur:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserConnectionsData();
  }, [activeTab, currentPage]);

  // Auto-dismiss error messages
  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  const handleTabChange = (tab: Granularity) => {
    setActiveTab(tab);
    setCurrentPage(0);
  };

  const handlePrevious = () => {
    const { min } = paginationLimits[activeTab];
    if (currentPage > min) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    const { max } = paginationLimits[activeTab];
    if (currentPage < max) {
      setCurrentPage(currentPage + 1);
    }
  };

  const formatPeriode = (item: DataPoint, granularite: Granularity) => {
    if (granularite === "semaine" && item.periode.includes("-W")) {
      return `S${item.periode.split("-W")[1]}`;
    }

    if (granularite === "mois" && item.periode.match(/^\d{4}-\d{2}$/)) {
      const [, month] = item.periode.split("-");
      const monthNames = [
        "Jan",
        "Fév",
        "Mar",
        "Avr",
        "Mai",
        "Jun",
        "Jul",
        "Aoû",
        "Sep",
        "Oct",
        "Nov",
        "Déc",
      ];
      return monthNames[parseInt(month) - 1];
    }

    if (granularite === "jour") {
      const dateObj = new Date(item.periode);
      return dateObj.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
      });
    }

    if (granularite === "annee") {
      return item.periode;
    }

    return item.periode;
  };

  const formatTooltipDate = (item: DataPoint, granularite: Granularity) => {
    if (granularite === "semaine") {
      if (item.debut && item.fin) {
        const debut = new Date(item.debut);
        const fin = new Date(item.fin);
        return `Semaine du ${debut.toLocaleDateString(
          "fr-FR"
        )} au ${fin.toLocaleDateString("fr-FR")}`;
      }
      return item.periode;
    }

    const date = new Date(item.periode);
    if (isNaN(date.getTime())) {
      return item.periode;
    }

    switch (granularite) {
      case "jour":
        return date.toLocaleDateString("fr-FR", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      case "mois":
        return date.toLocaleDateString("fr-FR", {
          year: "numeric",
          month: "long",
        });
      case "annee":
        return `Année ${date.getFullYear()}`;
      default:
        return item.periode;
    }
  };

  const chartData = useMemo(() => {
    if (!data || !data.detail) return [];
    return data.detail.map((item) => ({
      periode: formatPeriode(item, data.granularite as Granularity),
      count: item.count,
      periode_originale: item.periode,
      debut: item.debut,
      fin: item.fin,
      granularite: data.granularite,
    }));
  }, [data]);

  const getPeriodTitle = useMemo(() => {
    if (!data || !data.detail || data.detail.length === 0)
      return "Chargement...";

    const firstItem = data.detail[0];
    const lastItem = data.detail[data.detail.length - 1];

    switch (activeTab) {
      case "jour":
        if (firstItem.debut && lastItem.fin) {
          const debut = new Date(firstItem.debut).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
          });
          const fin = new Date(lastItem.fin).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
          });
          return `${debut} - ${fin}`;
        }
        return `${firstItem.periode} - ${lastItem.periode}`;
      case "semaine":
        if (firstItem.debut) {
          const date = new Date(firstItem.debut);
          return date.toLocaleDateString("fr-FR", {
            month: "short",
            year: "numeric",
          });
        }
        return firstItem.periode;
      case "mois":
        if (firstItem.periode) {
          const year = firstItem.periode.split("-")[0];
          return year;
        }
        return firstItem.periode;
      case "annee":
        return `${firstItem.periode} - ${lastItem.periode}`;
      default:
        return "";
    }
  }, [data, activeTab]);

  const { min: minPage, max: maxPage } = paginationLimits[activeTab];
  const canGoPrevious = currentPage > minPage;
  const canGoNext = currentPage < maxPage;

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm w-full">
        <h2 className="text-gray-500 text-sm">Connexions Utilisateurs</h2>
        <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
          <Spin size="large" tip="Chargement..." />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-1.5 sm:p-6 rounded-lg shadow-sm w-full">
      {errorMessage && (
        <div className="fixed top-4 right-4 z-50">
          <div className="px-4 py-2 rounded-md bg-red-500 text-white shadow-lg animate-fade-in">
            {errorMessage}
          </div>
        </div>
      )}
      <div className="mb-1.5 sm:mb-4">
        <h2 className="text-gray-500 text-[8px] sm:text-sm">
          Connexions Utilisateurs
        </h2>
        <div className="flex flex-col xs:flex-row xs:items-end xs:justify-between gap-0.5 sm:gap-2">
          <p className="text-sm sm:text-2xl font-semibold leading-tight">
            {data ? new Intl.NumberFormat("fr-FR").format(data.valeur) : "0"}{" "}
            utilisateurs connectés
          </p>
          <p
            className={`text-[8px] sm:text-sm ${
              data && data.variation_percent >= 0
                ? "text-green-500"
                : "text-red-500"
            }`}
          >
            {data && data.variation_percent >= 0 ? "+" : ""}
            {data ? data.variation_percent.toFixed(1) : "0.0"}%
          </p>
        </div>
      </div>

      <div className="mb-1.5 sm:mb-4">
        <div className="grid grid-cols-4 gap-0.5 sm:gap-2">
          {(["jour", "semaine", "mois", "annee"] as const).map((tab) => (
            <button
              key={tab}
              className={`px-1 py-1 sm:px-2 sm:py-2 text-[8px] sm:text-sm rounded transition-colors ${
                activeTab === tab
                  ? "bg-purple-100 text-purple-600 font-medium"
                  : "text-gray-500 hover:text-purple-500 hover:bg-purple-50"
              }`}
              onClick={() => handleTabChange(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-1.5 sm:mb-4 flex items-center justify-between">
        <div className="flex items-center space-x-0.5 sm:space-x-1">
          <button
            onClick={handlePrevious}
            disabled={!canGoPrevious}
            className={`p-1 sm:p-2 rounded-full transition-colors ${
              canGoPrevious
                ? "text-gray-500 hover:text-purple-600 hover:bg-purple-50"
                : "text-gray-300 cursor-not-allowed"
            }`}
            title="Précédent"
          >
            <svg
              className="w-3 h-3 sm:w-5 sm:h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <span className="text-[8px] sm:text-sm font-medium text-gray-700 min-w-0 px-0.5 sm:px-1 text-center">
            {getPeriodTitle}
          </span>

          <button
            onClick={handleNext}
            disabled={!canGoNext}
            className={`p-1 sm:p-2 rounded-full transition-colors ${
              canGoNext
                ? "text-gray-500 hover:text-purple-600 hover:bg-purple-50"
                : "text-gray-300 cursor-not-allowed"
            }`}
            title="Suivant"
          >
            <svg
              className="w-3 h-3 sm:w-5 sm:h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        {currentPage !== 0 && (
          <div className="text-[7px] sm:text-xs text-gray-500">
            {currentPage > 0 ? "+" : ""}
            {currentPage}
          </div>
        )}
      </div>

      <div className="h-24 sm:h-64 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            barSize={window.innerWidth < 640 ? 12 : 36}
            margin={{
              top: 2,
              right: 2,
              left: 2,
              bottom: activeTab === "jour" ? 15 : 8,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e5e7eb"
              strokeOpacity={0.5}
              vertical={true}
              horizontal={true}
            />
            <XAxis
              dataKey="periode"
              tickLine={false}
              tick={{ fontSize: window.innerWidth < 640 ? 6 : 12 }}
              angle={activeTab === "jour" ? -45 : 0}
              textAnchor={activeTab === "jour" ? "end" : "middle"}
              height={activeTab === "jour" ? 20 : 12}
              interval={0}
              axisLine={false}
            />
            <YAxis
              tickLine={false}
              tick={{ fontSize: window.innerWidth < 640 ? 6 : 12 }}
              tickFormatter={(val) => `${val}`}
              width={window.innerWidth < 640 ? 20 : 50}
              axisLine={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload?.length) {
                  const data = payload[0].payload;
                  const dataPoint: DataPoint = {
                    periode: data.periode_originale,
                    count: data.count,
                    debut: data.debut,
                    fin: data.fin,
                  };

                  return (
                    <div className="bg-white p-1 sm:p-3 shadow-lg rounded border max-w-[150px] sm:max-w-xs">
                      <p className="text-[7px] sm:text-sm font-medium text-gray-600 mb-0.5 sm:mb-1 truncate">
                        {formatTooltipDate(dataPoint, data.granularite)}
                      </p>
                      <p className="text-purple-600 font-semibold text-[8px] sm:text-lg">
                        {new Intl.NumberFormat("fr-FR").format(data.count)}{" "}
                        connexions
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="count" radius={[1, 1, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={`hsl(260, 80%, ${
                    70 -
                    (entry.count /
                      Math.max(...chartData.map((d) => d.count), 1)) *
                      40
                  }%)`}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default UserConnectionsChart;
