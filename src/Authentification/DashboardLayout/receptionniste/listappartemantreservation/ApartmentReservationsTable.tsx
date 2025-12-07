import React, { useState, useEffect } from "react";
import {
  Search,
  Calendar,
  Users,
  ChevronLeft,
  ChevronRight,
  X,
  CreditCard,
  AlertCircle,
  MoreVertical,
  Edit,
  CheckCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Spin } from "antd";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Reservation {
  id: number;
  full_name: string;
  email: string;
  phone_number?: string;
  hotel_id: number;
  apartment_id: number;
  check_in_date: string;
  check_out_date: string;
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

const ApartmentReservationsTablerecep: React.FC = () => {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showCompletePaymentModal, setShowCompletePaymentModal] =
    useState(false);
  const [selectedReservation, setSelectedReservation] =
    useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCanceling, setIsCanceling] = useState(false);
  const [isCompletingPayment, setIsCompletingPayment] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const itemsPerPage = 10;

  // Fetch apartment reservations from backend
  const fetchReservations = async () => {
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("Vous devez être connecté pour voir les réservations");
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/apartment-reservations/`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          setErrorMessage("Session expirée. Veuillez vous reconnecter.");
          sessionStorage.removeItem("access_token");
        } else {
          throw new Error(`Erreur ${response.status}: ${response.statusText}`);
        }
        return;
      }

      const data: Reservation[] = await response.json();
      setReservations(data);
      setErrorMessage("");
    } catch (err: any) {
      setErrorMessage(
        err.message || "Erreur lors du chargement des réservations"
      );
      console.error("Erreur lors du chargement des réservations:", err);
    } finally {
      setLoading(false);
    }
  };

  // Cancel apartment reservation
  const cancelReservation = async (reservationId: number) => {
    try {
      setIsCanceling(true);
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage(
          "Vous devez être connecté pour annuler une réservation"
        );
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/apartment-reservations/${reservationId}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de l'annulation de la réservation"
        );
      }

      const data = await response.json();
      setReservations(
        reservations.map((res) =>
          res.id === reservationId
            ? { ...res, reservation_status: "canceled" }
            : res
        )
      );
      setSuccessMessage(data.message || "Réservation annulée avec succès");
      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Erreur lors de l'annulation de la réservation"
      );
      setTimeout(() => setErrorMessage(""), 5000);
    } finally {
      setIsCanceling(false);
      setShowCancelModal(false);
      setSelectedReservation(null);
    }
  };

  // Complete payment for an apartment reservation
  const completePayment = async (reservationId: number) => {
    try {
      setIsCompletingPayment(true);
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("Vous devez être connecté pour compléter le paiement");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/apartment-reservations/${reservationId}/complete-payment`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la complétion du paiement"
        );
      }

      const data = await response.json();
      setReservations(
        reservations.map((res) =>
          res.id === reservationId
            ? {
                ...res,
                payment_status: "paid",
                reservation_status: "confirmed",
                deposit_amount: null,
                remaining_amount: 0,
              }
            : res
        )
      );
      setSuccessMessage(data.message || "Paiement complété avec succès");
      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Erreur lors de la complétion du paiement"
      );
      setTimeout(() => setErrorMessage(""), 5000);
    } finally {
      setIsCompletingPayment(false);
      setShowCompletePaymentModal(false);
      setSelectedReservation(null);
    }
  };

  // Load reservations on mount
  useEffect(() => {
    fetchReservations();
  }, []);

  // Auto-hide messages after 5 seconds
  useEffect(() => {
    if (errorMessage || successMessage) {
      const timer = setTimeout(() => {
        setErrorMessage("");
        setSuccessMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage, successMessage]);

  const filteredReservations = reservations.filter((reservation) => {
    const search = searchTerm.toLowerCase();
    return (
      reservation.full_name.toLowerCase().includes(search) ||
      reservation.email.toLowerCase().includes(search) ||
      reservation.id.toString().includes(search)
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredReservations.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentReservations = filteredReservations.slice(startIndex, endIndex);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Confirmée
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            En attente
          </span>
        );
      case "canceled":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            Annulée
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Inconnue
          </span>
        );
    }
  };

  const getPaymentBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Payé
          </span>
        );
      case "deposit":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            Avancé
          </span>
        );
      case "unpaid":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            Non payé
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Inconnu
          </span>
        );
    }
  };

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleCancelClick = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setShowCancelModal(true);
    setSelectedRowId(null);
  };

  const handleCompletePaymentClick = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setShowCompletePaymentModal(true);
    setSelectedRowId(null);
  };

  const handleEditClick = (reservation: Reservation) => {
    navigate(`/receptionniste/dashboard/list-apatment/edit/${reservation.id}`);
    setSelectedRowId(null);
  };

  const confirmCancel = () => {
    if (selectedReservation) {
      cancelReservation(selectedReservation.id);
    }
  };

  const confirmCompletePayment = () => {
    if (selectedReservation) {
      completePayment(selectedReservation.id);
    }
  };

  const handleMenuClick = (reservationId: number) => {
    setSelectedRowId(selectedRowId === reservationId ? null : reservationId);
  };

  const confirmedReservationsCount = reservations.filter(
    (r) => r.reservation_status === "confirmed"
  ).length;
  const pendingReservationsCount = reservations.filter(
    (r) => r.reservation_status === "pending"
  ).length;
  const totalRevenue = reservations
    .filter((r) => r.reservation_status === "confirmed")
    .reduce((sum, r) => sum + r.price, 0);

  if (loading) {
    return (
      <div className="flex justify-center items-center">
        <Spin size="large" tip="Chargement..." />
      </div>
    );
  }

  return (
    <>
    <div className="p-3">
    <div className="min-h-screen bg-white p-6 mt-6 w-full">
      {(errorMessage || successMessage) && (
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

      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">
              Réservations d'Appartements
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {reservations.length}
              </div>
              <div className="text-purple-600 text-sm">Total réservations</div>
            </div>
            <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-800">
                {confirmedReservationsCount}
              </div>
              <div className="text-green-600 text-sm">Confirmées</div>
            </div>
            <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 p-4 rounded-lg">
              <div className="text-2xl font-bold text-yellow-800">
                {pendingReservationsCount}
              </div>
              <div className="text-yellow-600 text-sm">En attente</div>
            </div>
            <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-800">
                {totalRevenue.toLocaleString()}
              </div>
              <div className="text-purple-600 text-sm">Revenus (F CFA)</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-600 w-4 h-4" />
              <input
                type="text"
                placeholder="Rechercher une réservation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border-2 border-purple-400 rounded-lg focus:border-purple-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-purple-600 text-white">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Client
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Statut de paiement
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Montant restant
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Appartement
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Dates
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentReservations.map((reservation) => (
                <tr
                  key={reservation.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-purple-600">
                          {getUserInitials(reservation.full_name)}
                        </span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-800">
                          {reservation.full_name}
                        </div>
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {reservation.number_of_people} invité
                          {reservation.number_of_people > 1 ? "s" : ""}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      {getPaymentBadge(reservation.payment_status)}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-800">
                        {reservation.remaining_amount?.toLocaleString() ?? 0} F
                        CFA
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-800">
                      Appartement #{reservation.apartment_id}
                    </div>
                    <div className="text-xs text-gray-500">
                      {(new Date(reservation.check_out_date).getTime() -
                        new Date(reservation.check_in_date).getTime()) /
                        (1000 * 60 * 60 * 24)}{" "}
                      nuit
                      {(new Date(reservation.check_out_date).getTime() -
                        new Date(reservation.check_in_date).getTime()) /
                        (1000 * 60 * 60 * 24) >
                      1
                        ? "s"
                        : ""}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <div className="text-xs text-gray-600">
                        <span className="font-medium">Arrivée:</span>{" "}
                        {formatDate(reservation.check_in_date)}
                      </div>
                      <div className="text-xs text-gray-600">
                        <span className="font-medium">Départ:</span>{" "}
                        {formatDate(reservation.check_out_date)}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-800">
                        {reservation.price.toLocaleString()} F CFA
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    {getStatusBadge(reservation.reservation_status)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="relative">
                      {reservation.reservation_status !== "canceled" && (
                        <>
                          <button
                            onClick={() => handleMenuClick(reservation.id)}
                            className="p-2 rounded-full hover:bg-gray-200 transition-colors"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-600" />
                          </button>
                          {selectedRowId === reservation.id && (
                            <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border py-2 z-10 min-w-[150px]">
                              <button
                                onClick={() => handleEditClick(reservation)}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 w-full text-left"
                              >
                                <Edit className="w-4 h-4" />
                                Modifier
                              </button>
                              {reservation.payment_status === "deposit" && (
                                <button
                                  onClick={() =>
                                    handleCompletePaymentClick(reservation)
                                  }
                                  className="flex items-center gap-2 px-4 py-2 text-sm text-green-600 hover:bg-green-50 w-full text-left"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Compléter le paiement
                                </button>
                              )}
                              <button
                                onClick={() => handleCancelClick(reservation)}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                              >
                                <X className="w-4 h-4" />
                                Annuler
                              </button>
                            </div>
                          )}
                        </>
                      )}
                      {reservation.reservation_status === "canceled" && (
                        <span className="text-gray-400 text-xs">Annulée</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {currentReservations.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              Aucune réservation trouvée
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm
                ? "Aucune réservation ne correspond à votre recherche."
                : "Aucune réservation disponible."}
            </p>
          </div>
        )}

        <div className="px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Affichage de {startIndex + 1} à{" "}
              {Math.min(endIndex, filteredReservations.length)} sur{" "}
              {filteredReservations.length} résultats
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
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
                          ? "bg-purple-600 text-white"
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
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && selectedReservation && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-800">
                Annuler la réservation
              </h2>
            </div>

            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                Êtes-vous sûr de vouloir annuler la réservation de{" "}
                <strong>{selectedReservation.full_name}</strong> ?
              </p>

              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Hôtel:</span>
                  <span className="font-medium">
                    Hôtel #{selectedReservation.hotel_id}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Dates:</span>
                  <span className="font-medium">
                    {formatDate(selectedReservation.check_in_date)} -{" "}
                    {formatDate(selectedReservation.check_out_date)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Montant:</span>
                  <span className="font-medium">
                    {selectedReservation.price.toLocaleString()} F CFA
                  </span>
                </div>
              </div>

              <p className="text-red-600 text-sm mt-3">
                ⚠️ Cette action est irréversible.
              </p>
            </div>

            <div className="flex justify-end gap-4">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedReservation(null);
                }}
                disabled={isCanceling}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Conserver
              </button>
              <button
                onClick={confirmCancel}
                disabled={isCanceling}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-4 h-4" />
                {isCanceling ? "Annulation..." : "Annuler la réservation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Payment Confirmation Modal */}
      {showCompletePaymentModal && selectedReservation && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-800">
                Compléter le paiement
              </h2>
            </div>

            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                Confirmez-vous que le paiement restant de{" "}
                <strong>
                  {selectedReservation.remaining_amount?.toLocaleString()} F CFA
                </strong>{" "}
                pour la réservation de{" "}
                <strong>{selectedReservation.full_name}</strong> a été effectué
                ?
              </p>

              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Hôtel:</span>
                  <span className="font-medium">
                    Hôtel #{selectedReservation.hotel_id}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Dates:</span>
                  <span className="font-medium">
                    {formatDate(selectedReservation.check_in_date)} -{" "}
                    {formatDate(selectedReservation.check_out_date)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Montant total:</span>
                  <span className="font-medium">
                    {selectedReservation.price.toLocaleString()} F CFA
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Acompte versé:</span>
                  <span className="font-medium">
                    {selectedReservation.deposit_amount?.toLocaleString() ?? 0}{" "}
                    F CFA
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Montant restant:</span>
                  <span className="font-medium">
                    {selectedReservation.remaining_amount?.toLocaleString() ??
                      0}{" "}
                    F CFA
                  </span>
                </div>
              </div>

              <p className="text-green-600 text-sm mt-3">
                ✅ Cette action marquera la réservation comme entièrement payée
                et confirmée.
              </p>
            </div>

            <div className="flex justify-end gap-4">
              <button
                onClick={() => {
                  setShowCompletePaymentModal(false);
                  setSelectedReservation(null);
                }}
                disabled={isCompletingPayment}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Annuler
              </button>
              <button
                onClick={confirmCompletePayment}
                disabled={isCompletingPayment}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle className="w-4 h-4" />
                {isCompletingPayment
                  ? "Complétion..."
                  : "Confirmer le paiement"}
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

export default ApartmentReservationsTablerecep;
