import React, { useState, useEffect } from "react";
import { Calendar } from "lucide-react";
import { Spin } from "antd";
import { SmileOutlined } from "@ant-design/icons";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Reservation {
  id: number;
  type: "chambre" | "appartement" | "salle";
  clientName: string;
  email: string;
  resourceName: string;
  checkInDate: string;
  checkOutDate?: string | null;
  status: string;
  created_at: string;
}

interface ApiReservation {
  id: number;
  full_name: string;
  email: string;
  hotel_id: number;
  room_id?: number;
  apartment_id?: number;
  party_hall_id?: number;
  check_in_date?: string;
  check_out_date?: string;
  event_date?: string;
  number_of_people: number;
  payment_method: string;
  payment_status: string;
  price: number;
  reservation_status: "pending" | "confirmed" | "canceled";
  created_at: string;
  updated_at: string;
  user_id: number;
  deposit_amount?: number | null;
  remaining_amount?: number | null;
}

interface ApiResponse {
  count: number;
  message: string;
  reservations: ApiReservation[];
}

const RecentReservationsTable: React.FC = () => {
  const [selectedType, setSelectedType] = useState<
    "chambre" | "appartement" | "salle"
  >("chambre");
  const [reservationsByType, setReservationsByType] = useState<{
    chambre: Reservation[];
    appartement: Reservation[];
    salle: Reservation[];
  }>({
    chambre: [],
    appartement: [],
    salle: [],
  });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Fonction pour obtenir les initiales
  const getInitials = (name: string) => {
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Fonction pour générer une couleur basée sur une chaîne
  const getColorFromString = (str: string) => {
    const colors = [
      "bg-purple-500",
      "bg-blue-500",
      "bg-green-500",
      "bg-yellow-500",
      "bg-red-500",
      "bg-indigo-500",
      "bg-pink-500",
      "bg-teal-500",
      "bg-orange-500",
      "bg-cyan-500",
    ];

    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    return colors[Math.abs(hash) % colors.length];
  };

  // Fetch recent reservations from all endpoints
  useEffect(() => {
    const fetchRecentReservations = async () => {
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage(
            "Vous devez être connecté pour voir les réservations"
          );
          setLoading(false);
          return;
        }

        // Fetch from all three endpoints
        const endpoints = [
          {
            url: `${API_BASE_URL}/api/reservations/recent`,
            type: "chambre" as const,
          },
          {
            url: `${API_BASE_URL}/api/apartment-reservations/recent`,
            type: "appartement" as const,
          },
          {
            url: `${API_BASE_URL}/api/party-hall-reservations/recent`,
            type: "salle" as const,
          },
        ];

        const responses = await Promise.all(
          endpoints.map(async ({ url, type }) => {
            try {
              const res = await fetch(url, {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              });

              if (!res.ok) {
                if (res.status === 401) {
                  throw new Error(
                    "Session expirée. Veuillez vous reconnecter."
                  );
                }
                console.warn(
                  `Erreur ${res.status} pour ${type}:`,
                  res.statusText
                );
                return { type, data: { reservations: [] } };
              }

              const data = await res.json();
              return { type, data };
            } catch (error) {
              console.error(
                `Erreur lors de la récupération des ${type}:`,
                error
              );
              return { type, data: { reservations: [] } };
            }
          })
        );

        // Organiser les réservations par type
        const organized = {
          chambre: [] as Reservation[],
          appartement: [] as Reservation[],
          salle: [] as Reservation[],
        };

        responses.forEach(({ type, data }) => {
          const mappedReservations = (data as ApiResponse).reservations.map(
            (res: ApiReservation) => ({
              id: res.id,
              type,
              clientName: res.full_name,
              email: res.email,
              resourceName:
                type === "chambre"
                  ? `Chambre #${res.room_id}`
                  : type === "appartement"
                  ? `Appartement #${res.apartment_id}`
                  : `Salle #${res.party_hall_id}`,
              checkInDate: res.check_in_date || res.event_date || "",
              checkOutDate: res.check_out_date || null,
              status:
                res.reservation_status === "confirmed"
                  ? "Confirmée"
                  : res.reservation_status === "pending"
                  ? "En attente"
                  : "Annulée",
              created_at: res.created_at,
            })
          );

          organized[type] = mappedReservations.sort(
            (a, b) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
          );
        });

        setReservationsByType(organized);
        setErrorMessage("");
      } catch (err: any) {
        setErrorMessage(
          err.message || "Erreur lors du chargement des réservations"
        );
        console.error("Erreur:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentReservations();
  }, []);

  // Auto-hide error messages
  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  // Get reservations for selected type
  const filteredReservations = reservationsByType[selectedType];

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
          <Spin size="large" tip="Chargement..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gray-100 p-1">
      {errorMessage && (
        <div className="fixed top-4 right-4 z-50">
          <div className="px-4 py-2 rounded-md bg-red-500 text-white shadow-lg animate-fade-in">
            {errorMessage}
          </div>
        </div>
      )}

      {/* Sélecteur de type */}
      <div className="mb-6 flex flex-col sm:flex-row justify-center sm:space-x-4 space-y-3 sm:space-y-0">
        <button
          onClick={() => setSelectedType("chambre")}
          className={`px-4 py-2 rounded-lg font-medium cursor-pointer transition-colors ${
            selectedType === "chambre"
              ? "bg-purple-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-purple-100"
          }`}
        >
          Chambres ({reservationsByType.chambre.length})
        </button>

        <button
          onClick={() => setSelectedType("appartement")}
          className={`px-4 py-2 rounded-lg font-medium cursor-pointer transition-colors ${
            selectedType === "appartement"
              ? "bg-purple-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-purple-100"
          }`}
        >
          Appartements ({reservationsByType.appartement.length})
        </button>

        <button
          onClick={() => setSelectedType("salle")}
          className={`px-4 py-2 rounded-lg font-medium cursor-pointer transition-colors ${
            selectedType === "salle"
              ? "bg-purple-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-purple-100"
          }`}
        >
          Salles de fête ({reservationsByType.salle.length})
        </button>
      </div>

      <div className="w-full mx-auto">
        <div className="bg-white overflow-hidden rounded-lg shadow-lg">
          {filteredReservations.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1">
              <SmileOutlined
                style={{ fontSize: 64, color: "#3B82F6", marginBottom: 4 }}
              />
              <span className="text-xs text-gray-400 whitespace-nowrap">
                Rien pour le moment
              </span>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  {/* En-tête du tableau */}
                  <thead className="bg-purple-800 text-white">
                    <tr>
                      <th className="px-3 py-2 text-left text-sm font-semibold uppercase tracking-wider">
                        Client
                      </th>
                      <th className="px-3 py-2 text-left text-sm font-semibold uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-3 py-2 text-left text-sm font-semibold uppercase tracking-wider">
                        Date d'entrée
                      </th>
                      <th className="px-3 py-2 text-left text-sm font-semibold uppercase tracking-wider">
                        Date de sortie
                      </th>
                      <th className="px-3 py-2 text-left text-sm font-semibold uppercase tracking-wider">
                        Statut
                      </th>
                    </tr>
                  </thead>

                  {/* Corps du tableau */}
                  <tbody className="divide-y divide-gray-200">
                    {filteredReservations.map((reservation, index) => (
                      <tr
                        key={`${reservation.type}-${reservation.id}`}
                        className={`hover:bg-purple-50 transition-colors duration-200 ${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50"
                        }`}
                      >
                        {/* Colonne Client */}
                        <td className="px-3 py-2">
                          <div className="flex items-center space-x-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${getColorFromString(
                                reservation.clientName
                              )}`}
                            >
                              {getInitials(reservation.clientName)}
                            </div>
                            <span className="text-sm font-medium text-gray-900">
                              {reservation.clientName}
                            </span>
                          </div>
                        </td>

                        {/* Colonne Email */}
                        <td className="px-3 py-2">
                          <div className="flex items-center space-x-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${getColorFromString(
                                reservation.email
                              )}`}
                            >
                              {reservation.email.substring(0, 2).toUpperCase()}
                            </div>
                            <span className="text-sm text-gray-900">
                              {reservation.email}
                            </span>
                          </div>
                        </td>

                        {/* Colonne Date d'entrée */}
                        <td className="px-3 py-2">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-purple-600" />
                            <span className="text-sm text-gray-900">
                              {formatDate(reservation.checkInDate)}
                            </span>
                          </div>
                        </td>

                        {/* Colonne Date de sortie */}
                        <td className="px-3 py-2">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-purple-600" />
                            <span className="text-sm text-gray-900">
                              {reservation.checkOutDate
                                ? formatDate(reservation.checkOutDate)
                                : "N/A"}
                            </span>
                          </div>
                        </td>

                        {/* Colonne Statut */}
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              reservation.status === "Confirmée"
                                ? "bg-green-100 text-green-800"
                                : reservation.status === "En attente"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {reservation.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pied de page du tableau */}
              <div className="mt-6 flex justify-between items-center text-sm text-gray-600 p-4">
                <p>Affichage de {filteredReservations.length} réservation(s)</p>
                <p>
                  Dernière mise à jour :{" "}
                  {new Date().toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecentReservationsTable;
