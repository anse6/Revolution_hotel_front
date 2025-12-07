// Code for HotelRoomsPage.jsx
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
import { Spin } from "antd"; // ✅ Import ajouté pour le composant Spin d'Ant Design
import PageTitle from "../../../../component/PageTitle";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Room {
  id: number;
  room_number: string; // Added room_number
  name: string;
  type: string;
  price: number;
  capacity: number;
  description: string;
  image: string;
  available: boolean;
  status: string;
}

const HotelRoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true); // ✅ État de chargement ajouté pour afficher les placeholders pendant le fetch
  const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [roomToChangeStatus, setRoomToChangeStatus] = useState<Room | null>(
    null
  );
  const [newStatus, setNewStatus] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(""); // Nouveau: filtre par statut
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isChangingStatus, setIsChangingStatus] = useState(false);

  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const navigate = useNavigate();

  // Statuts disponibles
  const availableStatuses = [
    { value: "Disponible", label: "Disponible", color: "bg-green-500" },
    { value: "Occupée", label: "Occupée", color: "bg-red-500" },
    { value: "En nettoyage", label: "En nettoyage", color: "bg-yellow-500" },
    {
      value: "En maintenance",
      label: "En maintenance",
      color: "bg-orange-500",
    },
  ];

  // Options de pagination
  const paginationOptions = [5, 10, 20, 50];

  // Fonction pour obtenir la couleur du statut
  const getStatusColor = (status: string) => {
    const statusObj = availableStatuses.find((s) => s.value === status);
    return statusObj ? statusObj.color : "bg-gray-500";
  };

  // Fetch rooms from the API
  const fetchRooms = async () => {
    try {
      setLoading(true); // ✅ Activation du chargement au début du fetch
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("Vous devez être connecté pour voir les chambres.");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/rooms/voir`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la récupération des chambres"
        );
      }

      const data = await response.json();
      // Map API data to Room interface
      const mappedRooms: Room[] = data.map((room: any) => ({
        id: room.id,
        room_number: room.room_number || "", // Added mapping
        name: `${room.room_type} ${room.room_number || ""}`,
        type: room.room_type,
        price: room.price_per_night,
        capacity: room.capacity,
        description: room.description,
        image:
          room.images && room.images.length > 0
            ? room.images[0]
            : "/placeholder-image.jpg",
        available: room.status === "Disponible",
        status: room.status,
      }));

      setRooms(mappedRooms);
      setErrorMessage("");
    } catch (error: any) {
      console.error("Erreur lors de la récupération des chambres:", error);
      setErrorMessage(
        error.message || "Erreur lors de la récupération des chambres"
      );
    } finally {
      setLoading(false); // ✅ Désactivation du chargement après le fetch (succès ou erreur)
    }
  };

  // Fonction pour changer le statut d'une chambre
  const changeRoomStatus = async (roomId: number, status: string) => {
    try {
      setIsChangingStatus(true);
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage(
          "Vous devez être connecté pour modifier le statut d'une chambre."
        );
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/rooms/${roomId}/change-status`,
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

      // Mettre à jour la chambre dans le state
      setRooms(
        rooms.map((room) =>
          room.id === roomId
            ? { ...room, status: status, available: status === "Disponible" }
            : room
        )
      );

      setSuccessMessage(
        data.message || "Statut de la chambre mis à jour avec succès"
      );

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error: any) {
      console.error("Erreur lors du changement de statut:", error);
      setErrorMessage(error.message || "Erreur lors du changement de statut");

      // Clear error message after 5 seconds
      setTimeout(() => setErrorMessage(""), 5000);
    } finally {
      setIsChangingStatus(false);
    }
  };

  // Delete room function
  const deleteRoom = async (roomId: number) => {
    try {
      setIsDeleting(true);
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("Vous devez être connecté pour supprimer une chambre.");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/rooms/${roomId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la suppression de la chambre"
        );
      }

      const data = await response.json();

      // Remove the deleted room from the state
      setRooms(rooms.filter((room) => room.id !== roomId));
      setSuccessMessage(data.message || "Chambre supprimée avec succès");

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error: any) {
      console.error("Erreur lors de la suppression:", error);
      setErrorMessage(
        error.message || "Erreur lors de la suppression de la chambre"
      );

      // Clear error message after 5 seconds
      setTimeout(() => setErrorMessage(""), 5000);
    } finally {
      setIsDeleting(false);
    }
  };

  // Call fetchRooms on component mount
  useEffect(() => {
    fetchRooms();
  }, []);

  // Filtrer les chambres
  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "" || room.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calcul de la pagination
  const totalPages = Math.ceil(filteredRooms.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRooms = filteredRooms.slice(startIndex, endIndex);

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

  const handleMenuClick = (roomId: number) => {
    setSelectedRoom(selectedRoom === roomId ? null : roomId);
  };

  const handleDeleteClick = (room: Room) => {
    setRoomToDelete(room);
    setShowDeleteModal(true);
    setSelectedRoom(null);
  };

  const handleStatusClick = (room: Room) => {
    setRoomToChangeStatus(room);
    setNewStatus(room.status);
    setShowStatusModal(true);
    setSelectedRoom(null);
  };

  const handleAddRoom = () => {
    navigate("/admin/dashboard/room/new-room");
  };

  const handleExport = () => {
    alert("Export des chambres en cours...");
  };

  const confirmDelete = async () => {
    if (roomToDelete) {
      await deleteRoom(roomToDelete.id);
      setShowDeleteModal(false);
      setRoomToDelete(null);
    }
  };

  const confirmStatusChange = async () => {
    if (roomToChangeStatus && newStatus !== roomToChangeStatus.status) {
      await changeRoomStatus(roomToChangeStatus.id, newStatus);
      setShowStatusModal(false);
      setRoomToChangeStatus(null);
      setNewStatus("");
    } else {
      setShowStatusModal(false);
      setRoomToChangeStatus(null);
      setNewStatus("");
    }
  };

  return (
    <>
      <PageTitle>Gestion des Chambres</PageTitle>

      <div className="min-h-screen bg-white py-8 px-4">
        <div className="min-w-full mx-auto">
          {/* Error Message */}
          {errorMessage && (
            <div className="fixed top-4 right-4 z-50">
              <div className="px-4 py-2 rounded-md shadow-lg bg-red-500 text-white animate-fade-in">
                {errorMessage}
              </div>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="fixed top-4 right-4 z-50">
              <div className="px-4 py-2 rounded-md shadow-lg bg-green-500 text-white animate-fade-in">
                {successMessage}
              </div>
            </div>
          )}

          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-4xl font-bold text-purple-600 mb-2">
                  Nos Chambres
                </h1>
                <p className="text-gray-600">
                  Découvrez notre sélection de chambres d'hôtel
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-500 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Exporter
                </button>
                <button
                  onClick={handleAddRoom}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter une chambre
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
                  placeholder="Rechercher une chambre..."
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
            {!loading && ( // ✅ Masquage des infos pendant le chargement
              <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
                <div>
                  {filteredRooms.length > 0 ? (
                    <>
                      Affichage de {startIndex + 1} à{" "}
                      {Math.min(endIndex, filteredRooms.length)} sur{" "}
                      {filteredRooms.length} chambre
                      {filteredRooms.length !== 1 ? "s" : ""}
                    </>
                  ) : (
                    "Aucune chambre trouvée"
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

          {/* Rooms Grid */}
          {loading ? (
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
          ) : currentRooms.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
                {currentRooms.map((room) => (
                  <div
                    key={room.id}
                    className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                  >
                    {/* Image */}
                    <div className="relative">
                      <img
                        src={room.image}
                        alt={room.name}
                        className="w-full h-48 object-cover"
                        onError={(e) =>
                          (e.currentTarget.src = "/placeholder-image.jpg")
                        }
                      />
                      <div
                        className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-semibold text-white ${getStatusColor(
                          room.status
                        )}`}
                      >
                        {room.status}
                      </div>

                      {/* Menu Button */}
                      <div className="absolute top-3 left-3">
                        <div className="relative">
                          <button
                            onClick={() => handleMenuClick(room.id)}
                            className="bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-600" />
                          </button>

                          {/* Dropdown Menu */}
                          {selectedRoom === room.id && (
                            <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg border py-2 z-10 min-w-[150px]">
                              <Link
                                to={`/admin/dashboard/room/details/${room.id}`}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-600 w-full text-left"
                              >
                                <Eye className="w-4 h-4" />
                                Afficher détails
                              </Link>
                              <Link
                                to={`/admin/dashboard/room/edit/${room.id}`}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-yellow-600 hover:bg-blue-50 w-full text-left"
                              >
                                <Edit className="w-4 h-4" />
                                Modifier
                              </Link>
                              <button
                                onClick={() => handleStatusClick(room)}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 w-full text-left"
                              >
                                <Settings className="w-4 h-4" />
                                Changer statut
                              </button>
                              <button
                                onClick={() => handleDeleteClick(room)}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                              >
                                <Trash2 className="w-4 h-4" />
                                Supprimer
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Room Details */}
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-xl font-semibold text-gray-800">
                          {room.name}
                        </h3>
                        <span className="bg-purple-100 text-purple-600 px-2 py-1 rounded-full text-xs font-medium">
                          {room.type}
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm mb-4">
                        {room.description}
                      </p>

                      <div className="flex justify-between items-center mb-4">
                        <div className="text-sm text-gray-500">
                          <span className="font-medium">Capacité:</span>{" "}
                          {room.capacity} personne
                          {room.capacity > 1 ? "s" : ""}
                        </div>
                        <div className="text-2xl font-bold text-purple-600">
                          {room.price} F
                          <span className="text-sm font-normal text-gray-500">
                            /nuit
                          </span>
                        </div>
                      </div>

                      <button
                      onClick={() => navigate(`/admin/dashboard/room/new-reservation-room/${room.id}`)}
                        className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                          room.available
                            ? "bg-purple-600 text-white hover:bg-purple-700"
                            : "bg-gray-300 text-gray-500 cursor-not-allowed"
                        }`}
                      >
                        {room.available
                          ? "Réserver maintenant"
                          : "Non disponible"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Informations de pagination */}
                  <div className="text-sm text-gray-600">
                    Affichage de {startIndex + 1} à{" "}
                    {Math.min(endIndex, filteredRooms.length)} sur{" "}
                    {filteredRooms.length} résultats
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
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Search className="w-16 h-16 mx-auto mb-4" />
              </div>
              <h3 className="text-lg font-medium text-gray-600 mb-2">
                Aucune chambre trouvée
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
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && roomToDelete && (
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
              Êtes-vous sûr de vouloir supprimer la chambre "{roomToDelete.name}
              " ? Cette action est irréversible.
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
      {showStatusModal && roomToChangeStatus && (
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
              Modifier le statut de la chambre "{roomToChangeStatus.name}"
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
                  isChangingStatus || newStatus === roomToChangeStatus.status
                }
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isChangingStatus ? "Modification..." : "Confirmer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HotelRoomsPage;
