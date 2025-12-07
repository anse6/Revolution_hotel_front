import React, { useState, useEffect } from "react";
import { Calendar, MapPin, Star, Phone, Globe } from "lucide-react";
import axios from "axios";
import { Spin } from "antd";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // `${API_BASE_URL}/api/auth/hotel/create`
import { SmileOutlined } from "@ant-design/icons";

interface HotelData {
  id: number;
  name: string;
  logo: string | null;
  description: string;
  country: string;
  city: string;
  website: string | null;
  address: string;
  phone: string;
  number_of_stars: number;
  admin_id: number;
  created_at: string;
  admin_name: string;
  is_active: boolean;
}

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
  },
});

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const renderStars = (numberOfStars: number) => {
  return [...Array(5)].map((_, index) => (
    <Star
      key={index}
      className={`w-4 h-4 ${
        index < numberOfStars ? "text-yellow-400 fill-current" : "text-gray-300"
      }`}
    />
  ));
};

const RecentHotelsTable: React.FC = () => {
  const [hotels, setHotels] = useState<HotelData[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Clear messages after 3 seconds
  const clearMessages = () => {
    setTimeout(() => {
      setSuccessMessage(null);
      setErrorMessage(null);
    }, 3000);
  };

  // Fetch hotels on component mount
  useEffect(() => {
    const fetchHotels = async () => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/auth/hotels`,
          getAuthHeaders()
        );
        // Normalize API data
        const normalizedHotels = response.data.map((hotel: any) => ({
          id: hotel.id,
          name: hotel.name || "",
          logo: hotel.logo || null,
          description: hotel.description || "",
          country: hotel.country || "",
          city: hotel.city || "",
          website: hotel.website || null,
          address: hotel.address || "",
          phone: hotel.phone || "",
          number_of_stars: hotel.number_of_stars ?? 0,
          admin_id: hotel.admin_id,
          created_at: hotel.created_at || "",
          admin_name: hotel.admin_name || "",
          is_active: hotel.is_active ?? false,
        }));
        setHotels(normalizedHotels);
        setSuccessMessage("");
        clearMessages();
        console.log("Fetched hotels:", normalizedHotels); // Debug log
      } catch (err: any) {
        setErrorMessage(
          err.response?.data?.error || "Erreur lors du chargement des hôtels"
        );
        clearMessages();
      } finally {
        setLoading(false);
      }
    };
    fetchHotels();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Messages de succès/erreur */}
      {(successMessage || errorMessage) && (
        <div className="fixed top-4 right-4 z-50">
          <div
            className={`px-4 py-2 rounded-md shadow-lg animate-fade-in ${
              errorMessage ? "bg-red-500 text-white" : "bg-green-500 text-white"
            }`}
          >
            {errorMessage || successMessage}
          </div>
        </div>
      )}
      <div className="w-full mx-auto">
        {loading && (
          <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
            <Spin size="large" tip="Chargement..." />
          </div>
        )}
        <div className="bg-white overflow-hidden">
          {hotels.length === 0 && !loading ? (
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
                        Hôtel
                      </th>
                      <th className="px-1 py-1 text-left text-sm font-semibold uppercase tracking-wider">
                        Localisation
                      </th>
                      <th className="px-1 py-1 text-left text-sm font-semibold uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-1 py-1 text-left text-sm font-semibold uppercase tracking-wider">
                        Étoiles
                      </th>
                      <th className="px-1 py-1 text-left text-sm font-semibold uppercase tracking-wider">
                        Date d'ajout
                      </th>
                      <th className="px-1 py-1 text-left text-sm font-semibold uppercase tracking-wider">
                        Admin
                      </th>
                      <th className="px-1 py-1 text-left text-sm font-semibold uppercase tracking-wider">
                        Statut
                      </th>
                    </tr>
                  </thead>

                  {/* Corps du tableau */}
                  <tbody className="divide-y divide-gray-200">
                    {hotels.map((hotel, index) => (
                      <tr
                        key={hotel.id}
                        className={`hover:bg-purple-50 transition-colors duration-200 ${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50"
                        }`}
                      >
                        {/* Colonne Hôtel */}
                        <td className="px-3 py-2">
                          <div className="flex items-start space-x-4">
                            <div className="w-10 h-10">
                              {hotel.logo ? (
                                <img
                                  src={hotel.logo}
                                  alt={`${hotel.name} logo`}
                                  className="w-full h-full object-cover rounded-full"
                                />
                              ) : (
                                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                                  <span className="text-lg font-medium text-purple-800">
                                    {hotel.name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                {hotel.name}
                              </h3>
                              <p className="text-sm text-gray-600 leading-relaxed">
                                {hotel.description}
                              </p>
                              {hotel.website && (
                                <div className="flex items-center mt-2">
                                  <Globe className="w-4 h-4 text-purple-600 mr-2" />
                                  <a
                                    href={hotel.website}
                                    className="text-sm text-purple-600 hover:text-purple-800 hover:underline"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    {hotel.website}
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Colonne Localisation */}
                        <td className="px-1 py-1">
                          <div className="space-y-2">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 text-purple-600 mr-2" />
                              <span className="font-medium text-gray-900">
                                {hotel.city}, {hotel.country}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed">
                              {hotel.address}
                            </p>
                          </div>
                        </td>

                        {/* Colonne Contact */}
                        <td className="px-1 py-1">
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 text-purple-600 mr-2" />
                            <a
                              href={`tel:${hotel.phone}`}
                              className="text-sm text-gray-900 hover:text-purple-600"
                            >
                              {hotel.phone}
                            </a>
                          </div>
                        </td>

                        {/* Colonne Étoiles */}
                        <td className="px-1 py-1">
                          <div className="flex items-center space-x-1">
                            {renderStars(hotel.number_of_stars)}
                            <span className="ml-2 text-sm font-medium text-gray-700">
                              ({hotel.number_of_stars}/5)
                            </span>
                          </div>
                        </td>

                        {/* Colonne Date */}
                        <td className="px-1 py-1">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 text-purple-600 mr-2" />
                            <span className="text-sm text-gray-900">
                              {formatDate(hotel.created_at)}
                            </span>
                          </div>
                        </td>

                        {/* Colonne Admin */}
                        <td className="px-1 py-1">
                          <div className="flex items-center">
                            <span className="text-sm text-gray-900">
                              {hotel.admin_name}
                            </span>
                          </div>
                        </td>

                        {/* Colonne Statut */}
                        <td className="px-1 py-1">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              hotel.is_active
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {hotel.is_active ? "Actif" : "Inactif"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pied de page du tableau */}
              <div className="mt-6 flex justify-between items-center text-sm text-gray-600">
                <p>Affichage de {hotels.length} hôtels</p>
                <p>
                  Dernière mise à jour :{" "}
                  {new Date().toLocaleDateString("fr-FR")}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecentHotelsTable;
