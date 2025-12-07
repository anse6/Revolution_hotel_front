import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// --- Interface des données ---
interface DailyRevenueData {
  appartements: number;
  chambres: number;
  day: string;
  salles: number;
  total: number;
}

interface DailyRevenueAPIResponse {
  currency: string;
  daily_data: DailyRevenueData[];
  monthly_totals: {
    appartements: number;
    chambres: number;
    salles: number;
    total: number;
  };
  period: {
    days_in_month: number;
    month: number;
    month_name: string;
    year: number;
  };
  status: string;
}

const DailyRevenueChart: React.FC = () => {
  // Données statiques
  const chartData: DailyRevenueAPIResponse = {
    currency: "XAF",
    status: "success",
    period: {
      days_in_month: 31,
      month: 8,
      month_name: "Août",
      year: 2025,
    },
    monthly_totals: {
      appartements: 450000,
      chambres: 320000,
      salles: 210000,
      total: 980000,
    },
    daily_data: [
      { day: "1", chambres: 12000, salles: 5000, appartements: 8000, total: 25000 },
      { day: "2", chambres: 15000, salles: 6000, appartements: 10000, total: 31000 },
      { day: "3", chambres: 10000, salles: 4000, appartements: 7000, total: 21000 },
      { day: "4", chambres: 17000, salles: 9000, appartements: 12000, total: 38000 },
      { day: "5", chambres: 9000, salles: 3000, appartements: 5000, total: 17000 },
      { day: "6", chambres: 20000, salles: 11000, appartements: 15000, total: 46000 },
      { day: "7", chambres: 14000, salles: 7000, appartements: 9000, total: 30000 },
    ],
  };

  // Couleurs pour les différentes catégories
  const BAR_COLORS = {
    chambres: "#4e73df", // Bleu
    salles: "#1cc88a", // Vert
    appartements: "#36b9cc", // Cyan
  };

  const { daily_data, period, currency } = chartData;

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        backgroundColor: "white",
        borderRadius: "10px",
        padding: "20px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        height: "500px",
      }}
    >
      <h2
        style={{
          color: "#2e3a59",
          marginBottom: "20px",
          textAlign: "center",
        }}
      >
        Revenus Journaliers de {period.month_name} {period.year}
      </h2>

      <ResponsiveContainer width="100%" height="90%">
        <BarChart
          data={daily_data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 60,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="day"
            angle={-45}
            textAnchor="end"
            height={60}
            label={{
              value: "Jours du mois",
              position: "insideBottom",
              offset: -50,
            }}
          />
          <YAxis
            label={{
              value: `Revenus (${currency})`,
              angle: -90,
              position: "insideLeft",
            }}
            tickFormatter={(value) => value.toLocaleString()}
          />
          <Tooltip
            formatter={(value) => [`${value.toLocaleString()} ${currency}`, "Revenu"]}
            labelFormatter={(day) => `Jour ${day}`}
          />
          <Legend />
          <Bar dataKey="chambres" fill={BAR_COLORS.chambres} name="Chambres" />
          <Bar dataKey="salles" fill={BAR_COLORS.salles} name="Salles de fête" />
          <Bar dataKey="appartements" fill={BAR_COLORS.appartements} name="Appartements" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DailyRevenueChart;
