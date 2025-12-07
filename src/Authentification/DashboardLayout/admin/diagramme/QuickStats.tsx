import { Spin } from "antd";
import React, { useState, useEffect } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Stats {
  apartments: {
    occupied: number;
    total: number;
    percentage: string;
  };
  rooms: {
    occupied: number;
    total: number;
    percentage: string;
  };
  event_rooms: {
    reserved: number;
    total: number;
    percentage: string;
  };
  revenue: {
    amount: number;
    evolution: number;
  };
  departures: {
    departures: number;
    arrivals: number;
  };
  occupancy_rate: {
    rate: string;
    description: string;
  };
}

interface RoomStatsResponse {
  message: string;
  available_rooms: number;
  occupied_rooms: number;
  total_rooms: number;
  occupancy_percentage: string;
  occupancy_rate: number;
}

interface ApartmentStatsResponse {
  message: string;
  available_apartments: number;
  occupied_apartments: number;
  total_apartments: number;
  occupancy_percentage: string;
  occupancy_rate: number;
}

interface PartyHallStatsResponse {
  message: string;
  available_party_halls: number;
  occupied_party_halls: number;
  total_party_halls: number;
  occupancy_percentage: string;
  occupancy_rate: number;
}

interface HotelDashboardResponse {
  message: string;
  arrivals_today: number;
  departures_today: number;
  occupancy_percentage: string;
  occupancy_rate: number;
  today_revenue_cfa: number;
}

const QuickStats: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage(
            "Vous devez être connecté pour voir les statistiques"
          );
          return;
        }

        const endpoints = [
          `${API_BASE_URL}/api/reservations/room-statistics`,
          `${API_BASE_URL}/api/apartment-reservations/apartment-statistics`,
          `${API_BASE_URL}/api/party-hall-reservations/party-hall-statistics`,
          `${API_BASE_URL}/api/hotel-dashboard`,
        ];

        const responses = await Promise.all(
          endpoints.map((endpoint) =>
            fetch(endpoint, {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }).then((res) => {
              if (!res.ok) {
                if (res.status === 401) {
                  throw new Error(
                    "Session expirée. Veuillez vous reconnecter."
                  );
                }
                throw new Error(
                  `Erreur lors de la récupération des statistiques: ${res.statusText}`
                );
              }
              return res.json();
            })
          )
        );

        const [roomStats, apartmentStats, partyHallStats, hotelDashboard] =
          responses as [
            RoomStatsResponse,
            ApartmentStatsResponse,
            PartyHallStatsResponse,
            HotelDashboardResponse
          ];

        const newStats: Stats = {
          rooms: {
            occupied: roomStats.occupied_rooms,
            total: roomStats.total_rooms,
            percentage: roomStats.occupancy_percentage,
          },
          apartments: {
            occupied: apartmentStats.occupied_apartments,
            total: apartmentStats.total_apartments,
            percentage: apartmentStats.occupancy_percentage,
          },
          event_rooms: {
            reserved: partyHallStats.occupied_party_halls,
            total: partyHallStats.total_party_halls,
            percentage: partyHallStats.occupancy_percentage,
          },
          revenue: {
            amount: hotelDashboard.today_revenue_cfa,
            evolution: 0, // Not provided by API
          },
          departures: {
            departures: hotelDashboard.departures_today,
            arrivals: hotelDashboard.arrivals_today,
          },
          occupancy_rate: {
            rate: hotelDashboard.occupancy_percentage,
            description: "Taux moyen aujourd'hui",
          },
        };

        setStats(newStats);
        setErrorMessage("");
      } catch (err: any) {
        setErrorMessage(
          err.message || "Erreur lors du chargement des statistiques"
        );
        console.error("Erreur:", err);
      }
    };

    fetchStats();
  }, []);

  // Auto-dismiss error messages
  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  if (!stats) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100 w-full">
        <h3 className="font-semibold text-lg text-gray-800 mb-4">
          Statistiques rapides
        </h3>
        <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
          <Spin size="large" tip="Chargement..." />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100 w-full">
      {errorMessage && (
        <div className="fixed top-4 right-4 z-50">
          <div className="px-4 py-2 rounded-md bg-red-500 text-white shadow-lg animate-fade-in">
            {errorMessage}
          </div>
        </div>
      )}
      <h3 className="font-semibold text-lg text-gray-800 mb-4">
        Statistiques rapides
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-blue-500 text-sm">Appartements occupés</p>
          <p className="text-xl font-bold">
            {stats.apartments.occupied}/{stats.apartments.total}
          </p>
          <p className="text-sm text-gray-500">
            {stats.apartments.percentage} d'occupation
          </p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-green-500 text-sm">Chambres occupées</p>
          <p className="text-xl font-bold">
            {stats.rooms.occupied}/{stats.rooms.total}
          </p>
          <p className="text-sm text-gray-500">
            {stats.rooms.percentage} d'occupation
          </p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <p className="text-yellow-500 text-sm">Salles réservées</p>
          <p className="text-xl font-bold">
            {stats.event_rooms.reserved}/{stats.event_rooms.total}
          </p>
          <p className="text-sm text-gray-500">
            {stats.event_rooms.percentage} d'occupation
          </p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-purple-500 text-sm">Revenu aujourd'hui</p>
          <p className="text-xl font-bold">
            {stats.revenue.amount.toLocaleString()} fcfa
          </p>
          <p className="text-sm text-gray-500">
            {stats.revenue.evolution > 0 ? "+" : ""}
            {stats.revenue.evolution}% hier
          </p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg">
          <p className="text-red-500 text-sm">Départs aujourd'hui</p>
          <p className="text-xl font-bold">{stats.departures.departures}</p>
          <p className="text-sm text-gray-500">
            Arrivées: {stats.departures.arrivals}
          </p>
        </div>
        <div className="bg-indigo-50 p-4 rounded-lg">
          <p className="text-indigo-500 text-sm">Taux de remplissage</p>
          <p className="text-xl font-bold">{stats.occupancy_rate.rate}</p>
          <p className="text-sm text-gray-500">
            {stats.occupancy_rate.description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuickStats;
