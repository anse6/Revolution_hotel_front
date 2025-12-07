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
} from "lucide-react";
import { Link } from "react-router-dom";
import { Spin } from "antd"; // ✅ Import ajouté pour le composant Spin d'Ant Design
import PageTitle from "../../../../component/PageTitle";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
interface EventHall {
  id: number;
  name: string;
  hall_type: string;
  price_per_day: number;
  capacity: number;
  description: string;
  images: string[];
  status: string;
  amenities: string[];
}

const EventHallsPage: React.FC = () => {
  const [eventHalls, setEventHalls] = useState<EventHall[]>([]);
  const [loading, setLoading] = useState(true); // ✅ État de chargement ajouté pour afficher les placeholders pendant le fetch
  const [selectedHall, setSelectedHall] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [hallToDelete, setHallToDelete] = useState<EventHall | null>(null);
  const [hallToChangeStatus, setHallToChangeStatus] =
    useState<EventHall | null>(null);
  const [newStatus, setNewStatus] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const navigate = useNavigate();

  // Statuts disponibles
  const availableStatuses = [
    { value: "Disponible", label: "Disponible", color: "bg-green-500" },
    { value: "Réservée", label: "Réservée", color: "bg-red-500" },
    {
      value: "En préparation",
      label: "En préparation",
      color: "bg-yellow-500",
    },
    {
      value: "En maintenance",
      label: "En maintenance",
      color: "bg-orange-500",
    },
  ];

  // Fonction pour obtenir la couleur du statut
  const getStatusColor = (status: string) => {
    const statusObj = availableStatuses.find((s) => s.value === status);
    return statusObj ? statusObj.color : "bg-gray-500";
  };

  // Fetch event halls from the API
  const fetchEventHalls = async () => {
    try {
      setLoading(true); // ✅ Activation du chargement au début du fetch
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage(
          "Vous devez être connecté pour voir les salles de fête."
        );
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/party_halls/voir`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la récupération des salles de fête"
        );
      }

      const data = await response.json();
      // Map API data to EventHall interface
      const mappedHalls: EventHall[] = data.map((hall: any) => ({
        id: hall.id,
        name: hall.name,
        hall_type: hall.hall_type,
        price_per_day: hall.price_per_day,
        capacity: hall.capacity,
        description: hall.description,
        images:
          hall.images && hall.images.length > 0
            ? hall.images
            : ["/placeholder-image.jpg"],
        status: hall.status,
        amenities: hall.amenities || [],
      }));

      setEventHalls(mappedHalls);
      setErrorMessage("");
    } catch (error: any) {
      console.error("Erreur lors de la récupération des salles:", error);
      setErrorMessage(
        error.message || "Erreur lors de la récupération des salles de fête"
      );
    } finally {
      setLoading(false); // ✅ Désactivation du chargement après le fetch (succès ou erreur)
    }
  };

  // Change hall status
  const changeHallStatus = async (hallId: number, status: string) => {
    try {
      setIsChangingStatus(true);
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage(
          "Vous devez être connecté pour modifier le statut d'une salle."
        );
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/party_halls/${hallId}/change-status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors du changement de statut"
        );
      }

      const data = await response.json();
      setEventHalls(
        eventHalls.map((hall) =>
          hall.id === hallId ? { ...hall, status } : hall
        )
      );
      setSuccessMessage(
        data.message || "Statut de la salle mis à jour avec succès"
      );
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error: any) {
      console.error("Erreur lors du changement de statut:", error);
      setErrorMessage(error.message || "Erreur lors du changement de statut");
      setTimeout(() => setErrorMessage(""), 5000);
    } finally {
      setIsChangingStatus(false);
    }
  };

  // Delete hall
  const deleteHall = async (hallId: number) => {
    try {
      setIsDeleting(true);
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("Vous devez être connecté pour supprimer une salle.");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/party_halls/${hallId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la suppression de la salle"
        );
      }

      const data = await response.json();
      setEventHalls(eventHalls.filter((hall) => hall.id !== hallId));
      setSuccessMessage(data.message || "Salle supprimée avec succès");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error: any) {
      console.error("Erreur lors de la suppression:", error);
      setErrorMessage(
        error.message || "Erreur lors de la suppression de la salle"
      );
      setTimeout(() => setErrorMessage(""), 5000);
    } finally {
      setIsDeleting(false);
    }
  };

  // Fetch halls on component mount
  useEffect(() => {
    fetchEventHalls();
  }, []);

  const handleMenuClick = (hallId: number) => {
    setSelectedHall(selectedHall === hallId ? null : hallId);
  };

  const handleDeleteClick = (hall: EventHall) => {
    setHallToDelete(hall);
    setShowDeleteModal(true);
    setSelectedHall(null);
  };

  const handleStatusClick = (hall: EventHall) => {
    setHallToChangeStatus(hall);
    setNewStatus(hall.status);
    setShowStatusModal(true);
    setSelectedHall(null);
  };

  const handleExport = () => {
    alert("Export des salles de fête en cours...");
  };

  // Filter event halls based on search term
  const filteredHalls = eventHalls.filter(
    (hall) =>
      hall.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hall.hall_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hall.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const confirmDelete = async () => {
    if (hallToDelete) {
      await deleteHall(hallToDelete.id);
      setShowDeleteModal(false);
      setHallToDelete(null);
    }
  };

  const confirmStatusChange = async () => {
    if (hallToChangeStatus && newStatus !== hallToChangeStatus.status) {
      await changeHallStatus(hallToChangeStatus.id, newStatus);
      setShowStatusModal(false);
      setHallToChangeStatus(null);
      setNewStatus("");
    } else {
      setShowStatusModal(false);
      setHallToChangeStatus(null);
      setNewStatus("");
    }
  };

  return (
    <>
      <PageTitle>Gestion des Salles de Fête</PageTitle>
      <div className="min-h-screen bg-white py-8 px-4">
        <div className="w-full mx-auto">
          {/* Messages */}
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
                  Nos Salles de Fête
                </h1>
                <p className="text-gray-600">
                  Découvrez notre sélection de salles pour vos événements
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Exporter
                </button>
                <button
                  onClick={() => navigate("/admin/dashboard/eventparty/new-hall")}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter une salle
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher une salle de fête..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
              />
            </div>

            {/* Results Counter */}
            {searchTerm &&
              !loading && ( // ✅ Masquage du compteur pendant le chargement
                <p className="mt-3 text-sm text-gray-600">
                  {filteredHalls.length} salle
                  {filteredHalls.length !== 1 ? "s" : ""} trouvée
                  {filteredHalls.length !== 1 ? "s" : ""}
                </p>
              )}
          </div>

          {/* Event Halls Grid */}
          {loading ? (
            // ✅ Section de chargement ajoutée : placeholders dans la grille pour simuler les cartes pendant le fetch
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
          ) : filteredHalls.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredHalls.map((hall) => (
                <div
                  key={hall.id}
                  className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                >
                  {/* Image */}
                  <div className="relative">
                    <img
                      src={hall.images[0] || "/placeholder-image.jpg"}
                      alt={hall.name}
                      className="w-full h-48 object-cover"
                      onError={(e) =>
                        (e.currentTarget.src = "/placeholder-image.jpg")
                      }
                    />
                    <div
                      className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-semibold text-white ${getStatusColor(
                        hall.status
                      )}`}
                    >
                      {hall.status}
                    </div>

                    {/* Menu Button */}
                    <div className="absolute top-3 left-3">
                      <div className="relative">
                        <button
                          onClick={() => handleMenuClick(hall.id)}
                          className="bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors"
                        >
                          <MoreVertical className="w-4 h-4 text-gray-600" />
                        </button>
                        {selectedHall === hall.id && (
                          <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg border py-2 z-10 min-w-[150px]">
                            <Link
                              to={`/admin/dashboard/eventparty/details/${hall.id}`}
                              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-600 w-full text-left"
                            >
                              <Eye className="w-4 h-4" />
                              Voir détails
                            </Link>
                            <Link
                              to={`/admin/dashboard/eventparty/edit/${hall.id}`}
                              className="flex items-center gap-2 px-4 py-2 text-sm text-yellow-500 hover:bg-purple-50 hover:text-yellow-500 w-full text-left"
                            >
                              <Edit className="w-4 h-4" />
                              Modifier
                            </Link>
                            <button
                              onClick={() => handleStatusClick(hall)}
                              className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 w-full text-left"
                            >
                              <Settings className="w-4 h-4" />
                              Changer statut
                            </button>
                            <button
                              onClick={() => handleDeleteClick(hall)}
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
                      {hall.hall_type}
                    </div>
                  </div>

                  {/* Hall Details */}
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-xl font-semibold text-gray-800">
                        {hall.name}
                      </h3>
                      <div className="text-2xl font-bold text-purple-600">
                        {hall.price_per_day} F
                        <span className="text-sm font-normal text-gray-500">
                          /jour
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {hall.description}
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-4">
                      <div className="text-center">
                        <div className="font-semibold text-gray-800">
                          {hall.capacity}
                        </div>
                        <div>Personnes</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-gray-800">
                          {hall.amenities.length}
                        </div>
                        <div>Équipements</div>
                      </div>
                    </div>
                    {hall.amenities && hall.amenities.length > 0 && (
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-700 mb-2">
                          Équipements:
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {hall.amenities.slice(0, 3).map((item, index) => (
                            <span
                              key={index}
                              className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full"
                            >
                              {item}
                            </span>
                          ))}
                          {hall.amenities.length > 3 && (
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                              +{hall.amenities.length - 3} autres
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => navigate(`/admin/dashboard/eventparty/new-reservation-hall/${hall.id}`)}
                      className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                        hall.status === "Disponible"
                          ? "bg-purple-600 text-white hover:bg-purple-700"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                    >
                      {hall.status === "Disponible"
                        ? "Réserver maintenant"
                        : "Non disponible"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Search className="w-16 h-16 mx-auto mb-4" />
              </div>
              <h3 className="text-lg font-medium text-gray-600 mb-2">
                Aucune salle trouvée
              </h3>
              <p className="text-gray-500">
                Essayez de modifier votre recherche ou
                <button
                  onClick={() => setSearchTerm("")}
                  className="text-purple-600 hover:text-purple-700 ml-1"
                >
                  effacez les filtres
                </button>
              </p>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {showDeleteModal && hallToDelete && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Confirmer la suppression
                  </h3>
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                    disabled={isDeleting}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-gray-600 mb-6">
                  Êtes-vous sûr de vouloir supprimer la salle "
                  {hallToDelete.name}" ? Cette action est irréversible.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    disabled={isDeleting}
                  >
                    Annuler
                  </button>
                  <button
                    onClick={confirmDelete}
                    disabled={isDeleting}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isDeleting ? "Suppression..." : "Supprimer"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Status Change Modal */}
          {showStatusModal && hallToChangeStatus && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Changer le statut
                  </h3>
                  <button
                    onClick={() => setShowStatusModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                    disabled={isChangingStatus}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-gray-600 mb-4">
                  Modifier le statut de la salle "{hallToChangeStatus.name}"
                </p>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nouveau statut
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                    disabled={isChangingStatus}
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
                    disabled={isChangingStatus}
                  >
                    Annuler
                  </button>
                  <button
                    onClick={confirmStatusChange}
                    disabled={
                      isChangingStatus ||
                      newStatus === hallToChangeStatus.status
                    }
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isChangingStatus ? "Modification..." : "Confirmer"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default EventHallsPage;
