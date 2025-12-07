import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  User,
  Star,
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
import { Link, useParams, useNavigate } from "react-router-dom";
import PageTitle from "../../../../component/PageTitle";
import { Spin } from "antd";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Apartment {
  id: number;
  name: string; // title
  type: string; // apartment_type
  price: number; // price_per_night
  capacity: number;
  description: string;
  image: string; // images[0] or default
  available: boolean; // Derived from status
  amenities: string[];
  status: string;
  // Optional fields not provided by the API
  surface?: number;
  bedType?: string;
  floor?: number;
  roomNumber?: string;
  totalReservations?: number;
  averageRating?: number;
}

const AppartementDetailsPagerecep: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [apartment, setApartment] = useState<Apartment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage] = useState<string>("");

  // Fetch apartment details on mount
  useEffect(() => {
    const fetchApartmentDetails = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage("Erreur : Aucun token d’authentification trouvé.");
          setTimeout(() => {
            setErrorMessage("");
            navigate("/receptionniste/dashboard/appartement");
          }, 3000);
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/apartments/${id}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setApartment({
            id: data.id,
            name: data.title,
            type: data.apartment_type,
            price: data.price_per_night,
            capacity: data.capacity,
            description: data.description,
            image:
              data.images && data.images.length > 0
                ? data.images[0]
                : "https://via.placeholder.com/800x600",
            available: data.status === "Disponible",
            status: data.status,
            amenities: data.amenities || [],
            surface: undefined,
            bedType: undefined,
            floor: undefined,
            roomNumber: data.reference || undefined,
            totalReservations: 0, // Placeholder
            averageRating: 0, // Placeholder
          });
        } else {
          const errorData = await response.json();
          setErrorMessage(
            errorData.error ||
              "Erreur lors de la récupération des détails de l’appartement."
          );
          setTimeout(() => {
            setErrorMessage("");
            navigate("/receptionniste/dashboard/appartement");
          }, 3000);
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        setErrorMessage("Erreur réseau. Veuillez réessayer plus tard.");
        setTimeout(() => {
          setErrorMessage("");
          navigate("/receptionniste/dashboard/appartement");
        }, 3000);
      } finally {
        setIsLoading(false);
      }
    };

    fetchApartmentDetails();
  }, [id, navigate]);

  const getAmenityIcon = (amenity: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      "WiFi gratuit": <Wifi className="w-4 h-4" />,
      Climatisation: <Wind className="w-4 h-4" />,
      "Cuisine équipée": <Coffee className="w-4 h-4" />,
      "Mini-bar": <Coffee className="w-4 h-4" />,
      "Coffre-fort": <Shield className="w-4 h-4" />,
      Balcon: <Home className="w-4 h-4" />,
      "Vue mer": <Eye className="w-4 h-4" />,
      Jacuzzi: <Coffee className="w-4 h-4" />,
      "Service en chambre": <User className="w-4 h-4" />,
      Télévision: <Tv className="w-4 h-4" />,
      "Parking privé": <Car className="w-4 h-4" />,
    };
    return icons[amenity] || <Home className="w-4 h-4" />;
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? "text-yellow-400 fill-current" : "text-gray-300"
        }`}
      />
    ));
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center ">
        <Spin size="large" tip="Chargement..." />
      </div>
    );
  }

  if (!apartment) {
    return null; // Redirection handled in useEffect
  }

  return (
    <>
    <div className="p-3">
      <PageTitle>Détails de l'Appartement</PageTitle>
      <div className="w-full h-screen bg-white overflow-y-auto font-['Laura'] p-6 mt-6">
        {/* Messages de succès/erreur */}
        {(successMessage || errorMessage) && (
          <div className="fixed top-4 right-4 z-50">
            <div
              className={`px-4 py-2 rounded-md shadow-lg animate-fade-in ${
                errorMessage
                  ? "bg-red-500 text-white"
                  : "bg-green-500 text-white"
              }`}
            >
              {errorMessage || successMessage}
            </div>
          </div>
        )}

        <div className="min-h-screen bg-gray-50 py-8 px-4">
          <div className="w-full mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <Link
                to="/receptionniste/dashboard/appartement"
                className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-purple-600">
                  {apartment.name}
                </h1>
                {apartment.roomNumber && (
                  <p className="text-gray-600">
                    Appartement {apartment.roomNumber}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Image et informations principales */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                  <img
                    src={apartment.image}
                    alt={apartment.name}
                    className="w-full h-96 object-cover"
                  />
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">
                          {apartment.name}
                        </h2>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {apartment.capacity} personnes
                          </span>
                          {apartment.surface && (
                            <span className="flex items-center gap-1">
                              <Home className="w-4 h-4" />
                              {apartment.surface} m²
                            </span>
                          )}
                          {apartment.bedType && (
                            <span className="flex items-center gap-1">
                              <Bed className="w-4 h-4" />
                              {apartment.bedType}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold text-purple-600">
                          {apartment.price}F
                        </div>
                        <div className="text-sm text-gray-500">par nuit</div>
                      </div>
                    </div>

                    <p className="text-gray-700 leading-relaxed mb-6">
                      {apartment.description}
                    </p>

                    <div className="flex items-center gap-4 mb-6">
                      {apartment.averageRating ? (
                        <div className="flex items-center gap-1">
                          {renderStars(Math.floor(apartment.averageRating))}
                          <span className="text-sm text-gray-600 ml-1">
                            {apartment.averageRating}/5 (
                            {apartment.totalReservations} avis)
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-600">
                          Aucun avis
                        </span>
                      )}
                      <div
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          apartment.available
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {apartment.status}
                      </div>
                    </div>

                    {/* Équipements */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        Équipements
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {apartment.amenities.map((amenity) => (
                          <div
                            key={amenity}
                            className="flex items-center gap-2 text-sm text-gray-600"
                          >
                            {getAmenityIcon(amenity)}
                            <span>{amenity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Statistiques rapides */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Statistiques
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total réservations</span>
                    <span className="font-semibold">
                      {apartment.totalReservations || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Note moyenne</span>
                    <span className="font-semibold">
                      {apartment.averageRating
                        ? `${apartment.averageRating}/5`
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Taux d'occupation</span>
                    <span className="font-semibold">N/A</span>
                  </div>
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

export default AppartementDetailsPagerecep;
