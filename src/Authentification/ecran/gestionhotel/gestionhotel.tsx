import React, { useState, useEffect } from "react";
import {
  Search,
  Download,
  Plus,
  Edit,
  Eye,
  Trash2,
  Power,
  ChevronLeft,
  ChevronRight,
  Building2,
} from "lucide-react";
import PageTitle from "../../../component/PageTitle";
import { Link } from "react-router-dom";
import { Spin } from "antd";
import { SmileOutlined } from "@ant-design/icons";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // `${API_BASE_URL}/api/auth/hotel/create`

interface Hotel {
  id: number;
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  website: string | null;
  description: string | null;
  number_of_stars: number;
  logo: string | null; // Ajout de | null pour correspondre au backend
  admin_id: number;
  admin_name: string;
  is_active: boolean;
  created_at: string;
}

const HotelsTable: React.FC = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [hotelToDelete, setHotelToDelete] = useState<Hotel | null>(null);
  const itemsPerPage = 10;

  const fetchHotels = async () => {
    try {
      setLoading(true);
      setError("");
      setErrorMessage("");

      const accessToken = sessionStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Token d'accès non trouvé. Veuillez vous reconnecter.");
      }

      console.log("Récupération des hôtels...");

      const response = await fetch(`${API_BASE_URL}/api/auth/hotels`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || `Erreur HTTP: ${response.status}`
        );
      }

      const hotelsData = await response.json();
      console.log("Hôtels récupérés:", hotelsData);

      // Correction : Vérifier si hotelsData est un tableau, sinon le définir comme tableau vide
      // Cela gère le cas où l'API retourne {message: "..."} au lieu d'un tableau (ex: aucun hôtel)
      const hotelsArray = Array.isArray(hotelsData) ? hotelsData : [];
      setHotels(hotelsArray);
    } catch (error) {
      console.error("Erreur lors de la récupération des hôtels:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Erreur lors de la récupération des hôtels"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (hotel: Hotel) => {
    try {
      setErrorMessage("");
      setSuccessMessage("");

      const accessToken = sessionStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Token d'accès non trouvé. Veuillez vous reconnecter.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/auth/hotel/${hotel.id}/activate`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ is_active: !hotel.is_active }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || `Erreur HTTP: ${response.status}`
        );
      }

      const data = await response.json();
      setSuccessMessage(data.message);
      setTimeout(() => setSuccessMessage(""), 5000);
      await fetchHotels();
    } catch (error) {
      console.error("Erreur lors de l'activation/désactivation:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Erreur lors de l'activation/désactivation de l'hôtel"
      );
      setTimeout(() => setErrorMessage(""), 5000);
    }
  };

  const handleDeleteClick = (hotel: Hotel) => {
    setHotelToDelete(hotel);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!hotelToDelete) return;

    try {
      setErrorMessage("");
      setSuccessMessage("");

      const accessToken = sessionStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Token d'accès non trouvé. Veuillez vous reconnecter.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/auth/hotel/${hotelToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || `Erreur HTTP: ${response.status}`
        );
      }

      const data = await response.json();
      setSuccessMessage(data.message);
      setTimeout(() => setSuccessMessage(""), 5000);
      setShowDeleteModal(false);
      setHotelToDelete(null);
      await fetchHotels();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Erreur lors de la suppression de l'hôtel"
      );
      setTimeout(() => setErrorMessage(""), 5000);
      setShowDeleteModal(false);
      setHotelToDelete(null);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  const filteredHotels = hotels.filter(
    (hotel) =>
      hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hotel.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hotel.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hotel.admin_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredHotels.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentHotels = filteredHotels.slice(startIndex, endIndex);

  const renderStars = (stars: number) => {
    return "★".repeat(stars) + "☆".repeat(5 - stars);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR");
  };

  const getImageUrl = (logoPath: string | null) => {
    // Ajout de | null pour correspondre à l'interface
    if (!logoPath) {
      return "https://via.placeholder.com/40x40?text=H";
    }
    if (logoPath.startsWith("http://") || logoPath.startsWith("https://")) {
      return logoPath;
    }
    const baseUrl = API_BASE_URL.endsWith("/")
      ? API_BASE_URL.slice(0, -1)
      : API_BASE_URL;
    const path = logoPath.startsWith("/") ? logoPath : `/${logoPath}`;
    return `${baseUrl}${path}`;
  };

  if (loading) {
    return (
      <>
        <PageTitle>Gestion des hôtels</PageTitle>
        <div className="w-full h-screen p-1 overflow-y-auto font-['Laura'] rounded-lg">
          <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
            <Spin size="large" tip="Chargement..." />
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageTitle>Gestion des hôtels</PageTitle>
        <div className="w-full h-screen p-1 overflow-y-auto font-['Laura'] rounded-lg">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-center text-red-600">
              <p className="mb-4">Erreur : {error}</p>
              <button
                onClick={fetchHotels}
                className="px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="relative">
      <PageTitle>Gestion des hôtels</PageTitle>
      <div className="w-full h-screen p-1 overflow-y-auto font-['Laura'] rounded-lg">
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
        <div className="bg-white rounded-lg shadow-lg">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Building2 className="w-6 h-6 text-purple-800" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                Gestion des hôtels
              </h1>
              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-sm font-medium">
                {hotels.length} hôtel{hotels.length > 1 ? "s" : ""}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-800 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Rechercher un hôtel..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border-3 border-purple-400 rounded-lg focus:border-purple-800 focus:outline-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={fetchHotels}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Actualiser
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  <Download className="w-4 h-4" />
                  Export
                </button>
                <Link
                  to="/staff/dashboard/hotel/new-hotel"
                  className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un hôtel
                </Link>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-purple-800 text-white">
                <tr>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Logo
                  </th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Nom
                  </th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Administrateur
                  </th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Adresse
                  </th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Ville
                  </th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Étoiles
                  </th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Site
                  </th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Création
                  </th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentHotels.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-6 py-8 text-center">
                      {searchTerm ? (
                        <span className="text-gray-500">
                          Aucun hôtel trouvé pour cette recherche
                        </span>
                      ) : (
                        <div className="flex flex-col items-center justify-center flex-1 py-6">
                          <SmileOutlined
                            style={{
                              fontSize: 64,
                              color: "#3B82F6",
                              marginBottom: 4,
                            }}
                          />
                          <span className="text-xs text-gray-400 whitespace-nowrap">
                            Rien pour le moment
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                ) : (
                  currentHotels.map((hotel) => (
                    <tr key={hotel.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img
                          src={getImageUrl(hotel.logo)}
                          alt={hotel.name}
                          className="w-10 h-10 rounded-full object-cover"
                          onError={(e) => {
                            if (!e.currentTarget.dataset.error) {
                              e.currentTarget.dataset.error = "true";
                              e.currentTarget.src =
                                "https://via.placeholder.com/40x40?text=H";
                            }
                          }}
                        />
                      </td>
                      <td className="px-1 py-1 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {hotel.name}
                        </div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {hotel.description || "Aucune description"}
                        </div>
                      </td>
                      <td className="px-1 py-1 whitespace-nowrap text-sm text-gray-900">
                        {hotel.admin_name}
                      </td>
                      <td className="px-1 py-1 whitespace-nowrap text-sm text-gray-900">
                        {hotel.address}
                      </td>
                      <td className="px-1 py-1 whitespace-nowrap text-sm text-gray-900">
                        {hotel.city}, {hotel.country}
                      </td>
                      <td className="px-1 py-1 whitespace-nowrap text-sm text-yellow-500">
                        {renderStars(hotel.number_of_stars)}
                      </td>
                      <td className="px-1 py-1 whitespace-nowrap text-sm">
                        {hotel.website ? (
                          <a
                            href={hotel.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-purple-800 hover:text-purple-900 underline"
                          >
                            Visiter
                          </a>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-1 py-1 whitespace-nowrap text-sm">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            hotel.is_active
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {hotel.is_active ? "Actif" : "Inactif"}
                        </span>
                      </td>
                      <td className="px-1 py-1 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(hotel.created_at)}
                      </td>
                      <td className="px-1 py-1 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/staff/dashboard/hotel/details/${hotel.id}`}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded"
                            title="Afficher les détails"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            to={`/staff/dashboard/hotel/edith/${hotel.id}`}
                            className="text-green-600 hover:text-green-900 p-1 rounded"
                            title="Modifier"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleToggleActive(hotel)}
                            className="text-orange-600 hover:text-orange-900 p-1 rounded"
                            title={hotel.is_active ? "Désactiver" : "Activer"}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(hotel)}
                            className="text-red-600 hover:text-red-900 p-1 rounded"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {filteredHotels.length > 0 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Affichage de {startIndex + 1} à{" "}
                  {Math.min(endIndex, filteredHotels.length)} sur{" "}
                  {filteredHotels.length} résultats
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-3 py-1 text-sm rounded ${
                            currentPage === page
                              ? "bg-purple-800 text-white"
                              : "text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}
                  </div>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        {showDeleteModal && hotelToDelete && (
          <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Confirmer la suppression
              </h3>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer l'hôtel "{hotelToDelete.name}
                " ? Cette action est irréversible.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default HotelsTable;
