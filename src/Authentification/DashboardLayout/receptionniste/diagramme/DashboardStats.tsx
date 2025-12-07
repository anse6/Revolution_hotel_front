import React, { useState, useEffect } from "react";
import { Users, Store, Home, PartyPopper } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Spin } from "antd";
import StatCard from "./../../../ecran/DashboardStats/StatsCard";
import StatsCarousel from "./../../../ecran/DashboardStats/StatsCarousel";
import type { StatCardProps } from "./../../../ecran/DashboardStats/StatsCard";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const DashboardStats: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatCardProps[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setError(
            "Token d'authentification manquant. Veuillez vous reconnecter."
          );
          navigate("/login");
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        };

        // Appels API en parallèle
        const [reservationsRes, roomsRes, apartmentsRes, partyHallsRes] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/reservations/total-reservations`, {
              headers,
            }),
            fetch(`${API_BASE_URL}/api/rooms/count`, { headers }),
            fetch(`${API_BASE_URL}/api/apartments/count`, { headers }),
            fetch(`${API_BASE_URL}/api/party_halls/count`, { headers }),
          ]);

        // Vérifications d’erreurs
        if (!reservationsRes.ok) {
          const errorData = await reservationsRes.json();
          throw new Error(
            errorData.error ||
              "Erreur lors de la récupération du nombre de réservations"
          );
        }
        if (!roomsRes.ok) {
          const errorData = await roomsRes.json();
          throw new Error(
            errorData.error || "Erreur lors de la récupération des chambres"
          );
        }
        if (!apartmentsRes.ok) {
          const errorData = await apartmentsRes.json();
          throw new Error(
            errorData.error || "Erreur lors de la récupération des appartements"
          );
        }
        if (!partyHallsRes.ok) {
          const errorData = await partyHallsRes.json();
          throw new Error(
            errorData.error ||
              "Erreur lors de la récupération des salles de fête"
          );
        }

        // Récupération des données JSON
        const reservationsData = await reservationsRes.json();
        const roomsData = await roomsRes.json();
        const apartmentsData = await apartmentsRes.json();
        const partyHallsData = await partyHallsRes.json();

        // Construction du tableau de statistiques
        const dynamicStats: StatCardProps[] = [
          {
            title: "Nombre de chambres",
            value: roomsData.total_rooms.toString(),
            change: 12.5,
            icon: (
              <div className="bg-green-100 p-2 rounded-md">
                <Store size={20} className="text-green-500" />
              </div>
            ),
            barColor: "bg-green-500",
            period: "depuis cette année",
          },
          {
            title: "Nombre de salles de fête",
            value: partyHallsData.total_party_halls.toString(),
            change: 2.1,
            icon: (
              <div className="bg-purple-100 p-2 rounded-md">
                <PartyPopper size={20} className="text-purple-500" />
              </div>
            ),
            barColor: "bg-purple-500",
            period: "depuis cette année",
          },
          {
            title: "Nombre d'appartements",
            value: apartmentsData.total_apartments.toString(),
            change: 8.7,
            icon: (
              <div className="bg-blue-100 p-2 rounded-md">
                <Home size={20} className="text-blue-400" />
              </div>
            ),
            barColor: "bg-blue-400",
            period: "depuis cette année",
          },
          {
            title: "Nombre total de réservations",
            value: reservationsData.total_reservations.toString(),
            change: 23.4,
            icon: (
              <div className="bg-indigo-100 p-2 rounded-md">
                <Users size={20} className="text-indigo-500" />
              </div>
            ),
            barColor: "bg-indigo-500",
            period: "depuis cette année",
          },
        ];

        setStats(dynamicStats);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Erreur lors de la récupération des données");
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [navigate]);

  if (error) {
    return <div className="p-4 text-red-600">{error}</div>;
  }

  return (
    <div className="relative">
      {/* Affichage sur grand écran */}
      <div className="hidden lg:grid lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) =>
          isLoading ? (
            <div
              key={index}
              className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg"
            >
              <Spin size="large" tip="Chargement..." />
            </div>
          ) : (
            <StatCard key={index} {...stats[index]} />
          )
        )}
      </div>

      {/* Affichage sur écran moyen */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:hidden gap-4">
        {Array.from({ length: 4 }).map((_, index) =>
          isLoading ? (
            <div
              key={index}
              className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg"
            >
              <Spin size="large" tip="Chargement..." />
            </div>
          ) : (
            <StatCard key={index} {...stats[index]} />
          )
        )}
      </div>

      {/* Affichage sur petit écran */}
      <div className="block sm:hidden">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spin size="large" tip="Chargement..." />
          </div>
        ) : (
          <StatsCarousel stats={stats} />
        )}
      </div>
    </div>
  );
};

export default DashboardStats;
