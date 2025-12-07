import React, { useState, useEffect } from "react";
import {
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  X,
  Search,
  Download,
  Plus,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageTitle from "../../../../component/PageTitle";
import { Spin } from "antd";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Apartment {
  id: number;
  name: string;
  type: string;
  price: number;
  capacity: number;
  description: string;
  image: string;
  available: boolean;
  amenities?: string[];
  surface?: number;
  bedrooms?: number;
  bathrooms?: number;
  address?: string;
  status: string;
}

const ApartmentsPage: React.FC = () => {
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [selectedApartment, setSelectedApartment] = useState<number | null>(
    null
  );
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [apartmentToDelete, setApartmentToDelete] = useState<Apartment | null>(
    null
  );
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [apartmentToChangeStatus, setApartmentToChangeStatus] =
    useState<Apartment | null>(null);
  const [newStatus, setNewStatus] = useState<string>("Disponible");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(""); // Nouveau: filtre par statut
  const [isLoading, setIsLoading] = useState(true); // ✅ État de chargement initialisé à true pour le montage du composant
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const navigate = useNavigate();

  // Statuts disponibles
  const availableStatuses = [
    { value: "Disponible", label: "Disponible", color: "bg-green-500" },
    { value: "Occupé", label: "Occupé", color: "bg-red-500" },
    { value: "Réservé", label: "Réservé", color: "bg-yellow-500" },
    {
      value: "En maintenance",
      label: "En maintenance",
      color: "bg-orange-500",
    },
    { value: "Hors service", label: "Hors service", color: "bg-gray-500" },
  ];

  // Options de pagination
  const paginationOptions = [5, 10, 20, 50];

  // Fonction pour obtenir la couleur du statut
  const getStatusColor = (status: string) => {
    const statusObj = availableStatuses.find((s) => s.value === status);
    return statusObj ? statusObj.color : "bg-gray-500";
  };

  // Charger les appartements au montage
  useEffect(() => {
    const fetchApartments = async () => {
      setIsLoading(true); // ✅ Activation du chargement au début du fetch
      setErrorMessage("");
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage("Erreur : Aucun token d'authentification trouvé.");
          setTimeout(() => setErrorMessage(""), 3000);
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/apartments/voir`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          // Mapper les données de l'API au format du composant
          const mappedApartments: Apartment[] = data.map((apt: any) => ({
            id: apt.id,
            name: apt.title,
            type: apt.apartment_type,
            price: apt.price_per_night,
            capacity: apt.capacity,
            description: apt.description,
            image:
              apt.images && apt.images.length > 0
                ? apt.images[0]
                : "https://via.placeholder.com/400x300",
            available: apt.status === "Disponible",
            status: apt.status,
            amenities: apt.amenities,
            surface: undefined,
            bedrooms: undefined,
            bathrooms: undefined,
            address: undefined,
          }));
          setApartments(mappedApartments);
        } else {
          const errorData = await response.json();
          setErrorMessage(
            errorData.error ||
              "Erreur lors de la récupération des appartements."
          );
          setTimeout(() => setErrorMessage(""), 3000);
        }
      } catch (error) {
        setErrorMessage("Erreur réseau. Veuillez réessayer plus tard.");
        setTimeout(() => setErrorMessage(""), 3000);
      } finally {
        setIsLoading(false); // ✅ Désactivation du chargement après le fetch (succès ou erreur)
      }
    };

    fetchApartments();
  }, []);

  // Filtrer les appartements
  const filteredApartments = apartments.filter((apartment) => {
    const matchesSearch =
      apartment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apartment.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apartment.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "" || apartment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calcul de la pagination
  const totalPages = Math.ceil(filteredApartments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentApartments = filteredApartments.slice(startIndex, endIndex);

  // Réinitialiser à la première page quand les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, itemsPerPage]);

  // Fonctions de navigation de la pagination
  const goToPage = (page: number) => {
    setCurrentPage(page);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Générer les numéros de pages à afficher
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const handleMenuClick = (apartmentId: number) => {
    setSelectedApartment(
      selectedApartment === apartmentId ? null : apartmentId
    );
  };

  const handleDeleteClick = (apartment: Apartment) => {
    setApartmentToDelete(apartment);
    setShowDeleteModal(true);
    setSelectedApartment(null);
  };

  const handleChangeStatusClick = (apartment: Apartment) => {
    setApartmentToChangeStatus(apartment);
    setNewStatus(apartment.status);
    setShowStatusModal(true);
    setSelectedApartment(null);
  };

  const handleExport = () => {
    alert("Export des appartements en cours...");
  };

  const confirmDelete = async () => {
    if (!apartmentToDelete) return;

    setErrorMessage("");
    setSuccessMessage("");
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("rreur : Aucun token d'authentification trouvé.");
        setTimeout(() => setErrorMessage(""), 3000);
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/apartments/${apartmentToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setApartments(
          apartments.filter((apt) => apt.id !== apartmentToDelete.id)
        );
        setSuccessMessage(
          `Appartement "${apartmentToDelete.name}" supprimé avec succès !`
        );
        setTimeout(() => setSuccessMessage(""), 3000);
        setShowDeleteModal(false);
        setApartmentToDelete(null);
      } else {
        const errorData = await response.json();
        setErrorMessage(
          errorData.error || "Erreur lors de la suppression de l'appartement."
        );
        setTimeout(() => setErrorMessage(""), 3000);
      }
    } catch (error) {
      setErrorMessage("Erreur réseau. Veuillez réessayer plus tard.");
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  const confirmChangeStatus = async () => {
    if (!apartmentToChangeStatus) return;

    setErrorMessage("");
    setSuccessMessage("");
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("Erreur : Aucun token d'authentification trouvé.");
        setTimeout(() => setErrorMessage(""), 3000);
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/apartments/${apartmentToChangeStatus.id}/change-status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (response.ok) {
        const updatedApartment = (await response.json()).apartment;
        setApartments(
          apartments.map((apt) =>
            apt.id === apartmentToChangeStatus.id
              ? {
                  ...apt,
                  status: updatedApartment.status,
                  available: updatedApartment.status === "Disponible",
                }
              : apt
          )
        );
        setSuccessMessage(
          `Statut de l'appartement "${apartmentToChangeStatus.name}" mis à jour avec succès !`
        );
        setTimeout(() => setSuccessMessage(""), 3000);
        setShowStatusModal(false);
        setApartmentToChangeStatus(null);
      } else {
        const errorData = await response.json();
        setErrorMessage(
          errorData.error || "Erreur lors de la mise à jour du statut."
        );
        setTimeout(() => setErrorMessage(""), 3000);
      }
    } catch (error) {
      setErrorMessage("Erreur réseau. Veuillez réessayer plus tard.");
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  return (
    <>
      <PageTitle>Gestion des Appartements</PageTitle>
      <div className="min-h-screen bg-white py-8 px-4">
        {" "}
        {/* ✅ Wrapper nettoyé pour éviter les classes inutiles comme h-screen et font-['Laura'] */}
        <div className="w-full mx-auto">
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

          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-4xl font-bold text-purple-600 mb-2">
                  Nos Appartements
                </h1>
                <p className="text-gray-600">
                  Découvrez notre sélection d'appartements en location
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Exporter
                </button>
                <button
                  onClick={() => navigate("/admin/dashboard/appartement/new-appartement")}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un appartement
                </button>
              </div>
            </div>

            {/* Filtres et contrôles */}
            <div className="flex flex-col lg:flex-row gap-4 mb-6">
              {/* Search Bar */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Rechercher un appartement..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                />
              </div>

              {/* Filtre par statut */}
              <div className="flex-shrink-0">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                >
                  <option value="">Tous les statuts</option>
                  {availableStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sélecteur d'éléments par page */}
              <div className="flex-shrink-0">
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                >
                  {paginationOptions.map((option) => (
                    <option key={option} value={option}>
                      {option} par page
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Informations sur les résultats */}
            {!isLoading && ( // ✅ Masquage des infos pendant le chargement
              <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
                <div>
                  {filteredApartments.length > 0 ? (
                    <>
                      Affichage de {startIndex + 1} à{" "}
                      {Math.min(endIndex, filteredApartments.length)} sur{" "}
                      {filteredApartments.length} appartement
                      {filteredApartments.length !== 1 ? "s" : ""}
                    </>
                  ) : (
                    "Aucun appartement trouvé"
                  )}
                </div>
                {totalPages > 1 && (
                  <div>
                    Page {currentPage} sur {totalPages}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Apartments Grid */}
          {isLoading ? (
            // ✅ Section de chargement ajoutée : placeholders dans la grille pour simuler les cartes pendant le fetch
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
              {Array.from({ length: 6 }).map(
                (
                  _,
                  index // 6 placeholders pour couvrir ~2 lignes en lg:3 cols
                ) => (
                  <div
                    key={index}
                    className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg"
                  >
                    <Spin size="large" tip="Chargement..." />
                  </div>
                )
              )}
            </div>
          ) : currentApartments.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
                {currentApartments.map((apartment) => (
                  <div
                    key={apartment.id}
                    className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                  >
                    {/* Image */}
                    <div className="relative">
                      <img
                        src={apartment.image}
                        alt={apartment.name}
                        className="w-full h-48 object-cover"
                      />
                      <div
                        className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold text-white ${getStatusColor(
                          apartment.status
                        )}`}
                      >
                        {apartment.status}
                      </div>

                      {/* Menu Button */}
                      <div className="absolute top-3 left-3">
                        <div className="relative">
                          <button
                            onClick={() => handleMenuClick(apartment.id)}
                            className="bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-600" />
                          </button>

                          {/* Dropdown Menu */}
                          {selectedApartment === apartment.id && (
                            <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg border py-2 z-10 min-w-[150px]">
                              <Link
                                to={`/admin/dashboard/appartement/details/${apartment.id}`}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-purple-600 w-full text-left"
                              >
                                <Eye className="w-4 h-4" />
                                Voir détails
                              </Link>
                              <Link
                                to={`/admin/dashboard/appartement/edith/${apartment.id}`}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-yellow-600 hover:bg-blue-50 w-full text-left"
                              >
                                <Edit className="w-4 h-4" />
                                Modifier
                              </Link>
                              <button
                                onClick={() =>
                                  handleChangeStatusClick(apartment)
                                }
                                className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 w-full text-left"
                              >
                                <Settings className="w-4 h-4" />
                                Changer statut
                              </button>
                              <button
                                onClick={() => handleDeleteClick(apartment)}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                              >
                                <Trash2 className="w-4 h-4" />
                                Supprimer
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Type Badge */}
                      <div className="absolute bottom-3 left-3 bg-purple-600 text-white px-2 py-1 rounded-full text-xs font-medium">
                        {apartment.type}
                      </div>
                    </div>

                    {/* Apartment Details */}
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-xl font-semibold text-gray-800">
                          {apartment.name}
                        </h3>
                        <div className="text-2xl font-bold text-purple-600">
                          {apartment.price}F
                          <span className="text-sm font-normal text-gray-500">
                            /nuit
                          </span>
                        </div>
                      </div>

                      {apartment.address && (
                        <p className="text-sm text-gray-500 mb-2">
                          📍 {apartment.address}
                        </p>
                      )}

                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {apartment.description}
                      </p>

                      {/* Apartment Features */}
                      <div className="grid grid-cols-3 gap-2 text-xs text-gray-500 mb-4">
                        {apartment.surface && (
                          <div className="text-center">
                            <div className="font-semibold text-gray-800">
                              {apartment.surface}m²
                            </div>
                            <div>Surface</div>
                          </div>
                        )}
                        {apartment.bedrooms && (
                          <div className="text-center">
                            <div className="font-semibold text-gray-800">
                              {apartment.bedrooms}
                            </div>
                            <div>
                              Chambre{apartment.bedrooms > 1 ? "s" : ""}
                            </div>
                          </div>
                        )}
                        {apartment.bathrooms && (
                          <div className="text-center">
                            <div className="font-semibold text-gray-800">
                              {apartment.bathrooms}
                            </div>
                            <div>SdB</div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center mb-4">
                        <div className="text-sm text-gray-500">
                          <span className="font-medium">Capacité:</span>{" "}
                          {apartment.capacity} personne
                          {apartment.capacity > 1 ? "s" : ""}
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/admin/dashboard/appartement/new-reservation-appartement/${apartment.id}`)}
                        className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                          apartment.available
                            ? "bg-purple-600 text-white hover:bg-purple-700"
                            : "bg-gray-300 text-gray-500 cursor-not-allowed"
                        }`}
                      >
                        {apartment.available
                          ? "Réserver maintenant"
                          : "Non disponible"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-sm text-gray-600">
                    Affichage de {startIndex + 1} à{" "}
                    {Math.min(endIndex, filteredApartments.length)} sur{" "}
                    {filteredApartments.length} résultats
                  </div>

                  {/* Navigation de pagination */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    {getPageNumbers().map((page, index) => (
                      <React.Fragment key={index}>
                        {page === "..." ? (
                          <span className="px-3 py-2 text-gray-500">...</span>
                        ) : (
                          <button
                            onClick={() => goToPage(page as number)}
                            className={`px-3 py-2 rounded-lg border ${
                              currentPage === page
                                ? "bg-purple-600 text-white border-purple-600"
                                : "border-gray-300 hover:bg-gray-50"
                            }`}
                          >
                            {page}
                          </button>
                        )}
                      </React.Fragment>
                    ))}

                    <button
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            !isLoading && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Search className="w-16 h-16 mx-auto mb-4" />
                </div>
                <h3 className="text-lg font-medium text-gray-600 mb-2">
                  Aucun appartement trouvé
                </h3>
                <p className="text-gray-500">
                  Essayez de modifier votre recherche ou{" "}
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setStatusFilter("");
                    }}
                    className="text-purple-600 hover:text-purple-700"
                  >
                    effacez les filtres
                  </button>
                </p>
              </div>
            )
          )}
        </div>
        {/* Delete Confirmation Modal */}
        {showDeleteModal && apartmentToDelete && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md mx-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Confirmer la suppression
                </h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer l'appartement "
                {apartmentToDelete.name}" ? Cette action est irréversible.
              </p>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Change Status Modal */}
        {showStatusModal && apartmentToChangeStatus && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md mx-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Changer le statut de l'appartement
                </h3>
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6">
                <label
                  htmlFor="status"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Nouveau statut
                </label>
                <select
                  id="status"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                >
                  {availableStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmChangeStatus}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ApartmentsPage;
