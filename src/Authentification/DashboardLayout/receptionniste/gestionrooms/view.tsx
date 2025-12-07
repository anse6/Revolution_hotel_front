import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  User,
  Wifi,
  Car,
  Coffee,
  Tv,
  Wind,
  Shield,
  Eye,
  Users,
  Bed,
  Home,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import PageTitle from "../../../../component/PageTitle";
import { Spin } from "antd";

interface Room {
  id: number;
  room_number: string;
  room_type: string;
  price_per_night: number;
  capacity: number;
  description: string;
  images: string[];
  status: string;
  surface: number;
  bedType: string;
  amenities: string[];
  created_at: string;
  updated_at: string | null;
}

interface ApiResponse {
  room: Room;
  success: boolean;
}

const RoomDetailsPagereceptionniste: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRoomDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        // Récupération du token depuis sessionStorage
        const accessToken = sessionStorage.getItem("access_token");

        if (!accessToken) {
          setError("Token d'accès non trouvé. Veuillez vous reconnecter.");
          setLoading(false);
          return;
        }

        const response = await fetch(
          `http://localhost:5000/api/rooms/${id}/details`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Erreur ${response.status}: ${response.statusText}`);
        }

        const data: ApiResponse = await response.json();

        if (data.success && data.room) {
          setRoom(data.room);
        } else {
          setError("Données de la chambre non trouvées");
        }
      } catch (err) {
        console.error(
          "Erreur lors de la récupération des détails de la chambre:",
          err
        );
        setError(err instanceof Error ? err.message : "Erreur de connexion");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchRoomDetails();
    }
  }, [id]);

  const getAmenityIcon = (amenity: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      "WiFi gratuit": <Wifi className="w-4 h-4" />,
      Wifi: <Wifi className="w-4 h-4" />,
      Climatisation: <Wind className="w-4 h-4" />,
      "Mini-bar": <Coffee className="w-4 h-4" />,
      "Coffre-fort": <Shield className="w-4 h-4" />,
      Balcon: <Home className="w-4 h-4" />,
      "Vue mer": <Eye className="w-4 h-4" />,
      "Vue montagne": <Eye className="w-4 h-4" />,
      Jacuzzi: <Coffee className="w-4 h-4" />,
      "Service en chambre": <User className="w-4 h-4" />,
      Television: <Tv className="w-4 h-4" />,
      "Parking privé": <Car className="w-4 h-4" />,
    };
    return icons[amenity] || <Home className="w-4 h-4" />;
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      Disponible: "bg-green-100 text-green-800 border-green-200",
      Occupée: "bg-red-100 text-red-800 border-red-200",
      Maintenance: "bg-yellow-100 text-yellow-800 border-yellow-200",
    };

    const labels = {
      Disponible: "Disponible",
      Occupée: "Occupée",
      Maintenance: "Maintenance",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium border ${
          styles[status as keyof typeof styles] ||
          "bg-gray-100 text-gray-800 border-gray-200"
        }`}
      >
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Gestion des états de chargement et d'erreur
  if (loading) {
    return (
      <>
        <PageTitle>Détails de la Chambre</PageTitle>
        <div className="flex justify-center items-center ">
          <Spin size="large" tip="Chargement..." />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageTitle>Détails de la Chambre</PageTitle>
        <div className="min-h-screen bg-white p-6 mt-6">
          <div className="w-full mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <Link
                to="/receptionniste/dashboard/rooms"
                className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
              <h2 className="text-lg font-semibold text-red-800 mb-2">
                Erreur de chargement
              </h2>
              <p className="text-red-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!room) {
    return (
      <>
        <PageTitle>Détails de la Chambre</PageTitle>
        <div className="min-h-screen bg-white p-6 mt-6">
          <div className="w-full mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <Link
                to="/receptionniste/dashboard/rooms"
                className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </div>
            <div className="text-center">
              <h2 className="text-lg font-semibold text-gray-800">
                Chambre non trouvée
              </h2>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
    <div className="p-3">
      <PageTitle>Détails de la Chambre</PageTitle>

      <div className="min-h-screen bg-white p-6 mt-6">
        <div className="w-full mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link
              to="/receptionniste/dashboard/rooms"
              className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-purple-600">
                Chambre {room.room_type}
              </h1>
              <p className="text-gray-600">Chambre {room.room_number}</p>
            </div>
          </div>

          {/* Détails de la chambre */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Image et informations principales */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                {room.images && room.images.length > 0 ? (
                  <img
                    src={`http://localhost:5000/${room.images[0]}`}
                    alt={`Chambre ${room.room_number}`}
                    className="w-full h-96 object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src =
                        "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&h=600&fit=crop";
                    }}
                  />
                ) : (
                  <div className="w-full h-96 bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-500">
                      Aucune image disponible
                    </span>
                  </div>
                )}

                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800 mb-2">
                        Chambre {room.room_type} - {room.room_number}
                      </h2>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {room.capacity} personne{room.capacity > 1 ? "s" : ""}
                        </span>
                        <span className="flex items-center gap-1">
                          <Home className="w-4 h-4" />
                          {room.surface} m²
                        </span>
                        <span className="flex items-center gap-1">
                          <Bed className="w-4 h-4" />
                          {room.bedType}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-purple-600">
                        {room.price_per_night}F
                      </div>
                      <div className="text-sm text-gray-500">par nuit</div>
                    </div>
                  </div>

                  <p className="text-gray-700 leading-relaxed mb-6">
                    {room.description}
                  </p>

                  <div className="flex items-center gap-4 mb-6">
                    {getStatusBadge(room.status)}
                  </div>

                  {/* Équipements */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                      Équipements
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {room.amenities.map((amenity, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 text-sm text-gray-600"
                        >
                          {getAmenityIcon(amenity)}
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Informations supplémentaires */}
                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                      Informations
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">ID de la chambre:</span>
                        <span className="ml-2 font-medium">{room.id}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Type:</span>
                        <span className="ml-2 font-medium">
                          {room.room_type}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Créé le:</span>
                        <span className="ml-2 font-medium">
                          {formatDate(room.created_at)}
                        </span>
                      </div>
                      {room.updated_at && (
                        <div>
                          <span className="text-gray-500">Modifié le:</span>
                          <span className="ml-2 font-medium">
                            {formatDate(room.updated_at)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Informations de la chambre dans la sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Caractéristiques
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Numéro de chambre</span>
                    <span className="font-semibold">{room.room_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type de chambre</span>
                    <span className="font-semibold">{room.room_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Capacité</span>
                    <span className="font-semibold">
                      {room.capacity} personne{room.capacity > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Surface</span>
                    <span className="font-semibold">{room.surface} m²</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type de lit</span>
                    <span className="font-semibold">{room.bedType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Prix par nuit</span>
                    <span className="font-semibold text-purple-600">
                      {room.price_per_night}€
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Statut</span>
                    <span className="font-semibold">
                      {getStatusBadge(room.status)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Actions
                </h3>
                <div className="space-y-3">
                  <Link
                    to={`/receptionniste/dashboard/rooms/edit/${room.id}`}
                    className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors text-center block"
                  >
                    Modifier la chambre
                  </Link>
                  <button
                    className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                    onClick={() => window.print()}
                  >
                    Imprimer les détails
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default RoomDetailsPagereceptionniste;
