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
  Home,
  Hash,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import PageTitle from "../../../../component/PageTitle";
import { Spin } from "antd";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface PartyHall {
  id: number;
  name: string;
  hall_type: string;
  price_per_day: number;
  capacity: number;
  description: string;
  images: string[];
  status: string;
  reference: string;
  amenities: string[];
  created_at: string;
  updated_at: string | null;
}

interface ApiResponse {
  party_hall: PartyHall;
  success: boolean;
}

const EventPartyDetailsPagerecep: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [partyHall, setPartyHall] = useState<PartyHall | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPartyHallDetails = async () => {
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
          `${API_BASE_URL}/api/party_halls/${id}/details`,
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

        if (data.success && data.party_hall) {
          setPartyHall(data.party_hall);
        } else {
          setError("Données de la salle de fête non trouvées");
        }
      } catch (err) {
        console.error(
          "Erreur lors de la récupération des détails de la salle de fête:",
          err
        );
        setError(err instanceof Error ? err.message : "Erreur de connexion");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPartyHallDetails();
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
      Sonorisation: <Tv className="w-4 h-4" />,
      Éclairage: <Eye className="w-4 h-4" />,
      Cuisine: <Coffee className="w-4 h-4" />,
      Sécurité: <Shield className="w-4 h-4" />,
    };
    return icons[amenity] || <Home className="w-4 h-4" />;
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      Disponible: "bg-green-100 text-green-800 border-green-200",
      Occupée: "bg-red-100 text-red-800 border-red-200",
      Réservée: "bg-yellow-100 text-yellow-800 border-yellow-200",
      Maintenance: "bg-orange-100 text-orange-800 border-orange-200",
    };

    const labels = {
      Disponible: "Disponible",
      Occupée: "Occupée",
      Réservée: "Réservée",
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
        <PageTitle>Détails de la Salle de Fête</PageTitle>
        <div className="flex justify-center items-center ">
          <Spin size="large" tip="Chargement..." />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
     
        <PageTitle>Détails de la Salle de Fête</PageTitle>
        <div className="min-h-screen bg-white p-6 mt-6 w-full">
          <div className="w-full mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <Link
                to="/receptionniste/dashboard/eventparty"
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

  if (!partyHall) {
    return (
      <>
        <PageTitle>Détails de la Salle de Fête</PageTitle>
        <div className="min-h-screen bg-white p-6 mt-6 w-full">
          <div className="w-full mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <Link
                to="/receptionniste/dashboard/eventparty"
                className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </div>
            <div className="text-center">
              <h2 className="text-lg font-semibold text-gray-800">
                Salle de fête non trouvée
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
      <PageTitle>Détails de la Salle de Fête</PageTitle>

      <div className="min-h-screen bg-white p-6 mt-6 w-full">
        <div className="w-full mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link
              to="/receptionniste/dashboard/eventparty"
              className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-purple-600">
                {partyHall.name}
              </h1>
              <p className="text-gray-600">
                Salle {partyHall.hall_type} - Référence: {partyHall.reference}
              </p>
            </div>
          </div>

          {/* Détails de la salle de fête */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Image et informations principales */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                {partyHall.images && partyHall.images.length > 0 ? (
                  <img
                    src={`http://localhost:5000/${partyHall.images[0]}`}
                    alt={partyHall.name}
                    className="w-full h-96 object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src =
                        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&h=600&fit=crop";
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
                        {partyHall.name}
                      </h2>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {partyHall.capacity} personne
                          {partyHall.capacity > 1 ? "s" : ""}
                        </span>
                        <span className="flex items-center gap-1">
                          <Home className="w-4 h-4" />
                          Type: {partyHall.hall_type}
                        </span>
                        <span className="flex items-center gap-1">
                          <Hash className="w-4 h-4" />
                          Réf: {partyHall.reference}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-purple-600">
                        {partyHall.price_per_day.toLocaleString("fr-FR")}F
                      </div>
                      <div className="text-sm text-gray-500">par jour</div>
                    </div>
                  </div>

                  <p className="text-gray-700 leading-relaxed mb-6">
                    {partyHall.description}
                  </p>

                  <div className="flex items-center gap-4 mb-6">
                    {getStatusBadge(partyHall.status)}
                  </div>

                  {/* Équipements */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                      Équipements
                    </h3>
                    {partyHall.amenities && partyHall.amenities.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {partyHall.amenities.map((amenity, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 text-sm text-gray-600"
                          >
                            {getAmenityIcon(amenity)}
                            <span>{amenity}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 italic">
                        Aucun équipement spécifié
                      </p>
                    )}
                  </div>

                  {/* Informations supplémentaires */}
                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                      Informations
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">ID de la salle:</span>
                        <span className="ml-2 font-medium">{partyHall.id}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Type de salle:</span>
                        <span className="ml-2 font-medium">
                          {partyHall.hall_type}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Créé le:</span>
                        <span className="ml-2 font-medium">
                          {formatDate(partyHall.created_at)}
                        </span>
                      </div>
                      {partyHall.updated_at && (
                        <div>
                          <span className="text-gray-500">Modifié le:</span>
                          <span className="ml-2 font-medium">
                            {formatDate(partyHall.updated_at)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Informations de la salle dans la sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Caractéristiques
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nom de la salle</span>
                    <span className="font-semibold">{partyHall.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Référence</span>
                    <span className="font-semibold">{partyHall.reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type de salle</span>
                    <span className="font-semibold">{partyHall.hall_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Capacité</span>
                    <span className="font-semibold">
                      {partyHall.capacity} personne
                      {partyHall.capacity > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Prix par jour</span>
                    <span className="font-semibold text-purple-600">
                      {partyHall.price_per_day.toLocaleString("fr-FR")}F
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Statut</span>
                    <span>{getStatusBadge(partyHall.status)}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Actions
                </h3>
                <div className="space-y-3">
                  <button
                    className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                    onClick={() => window.print()}
                  >
                    Imprimer les détails
                  </button>
                </div>
              </div>

              {/* Galerie d'images supplémentaires */}
              {partyHall.images && partyHall.images.length > 1 && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Autres images
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {partyHall.images.slice(1, 5).map((image, index) => (
                      <img
                        key={index}
                        src={`http://localhost:5000/${image}`}
                        alt={`${partyHall.name} - Image ${index + 2}`}
                        className="w-full h-20 object-cover rounded-lg"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src =
                            "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=200&h=200&fit=crop";
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
};

export default EventPartyDetailsPagerecep;
