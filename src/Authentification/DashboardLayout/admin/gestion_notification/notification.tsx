import React, { useState, useEffect } from "react";
import {
  Bell,
  Check,
  X,
  Trash2,
  Filter,
  Search,
  Calendar,
  AlertCircle,
  XCircle,
  Clock,
  Eye,
  EyeOff,
  RefreshCw,
  Home,
  Calendar as CalendarIcon,
  CreditCard,
  AlertTriangle,
  Info,
} from "lucide-react";
import { Spin } from "antd";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Notification {
  id: number;
  message: string;
  notification_type: string;
  read: boolean;
  created_at: string;
  recipient_id?: number;
  reservation_id?: number;
}

const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [typeFilter, setTypeFilter] = useState<
    | "all"
    | "reservation"
    | "payment"
    | "system"
    | "apartment_reservation"
    | "party_hall_reservation"
  >("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedNotifications, setSelectedNotifications] = useState<number[]>(
    []
  );
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedNotification, setSelectedNotification] =
    useState<Notification | null>(null);

  // Récupération des notifications
  const fetchNotifications = async () => {
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setError("Vous devez être connecté pour voir les notifications");
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/reservations/notifications`,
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
          setError("Session expirée. Veuillez vous reconnecter.");
          sessionStorage.removeItem("access_token");
        } else {
          throw new Error(`Erreur ${response.status}: ${response.statusText}`);
        }
        return;
      }

      const data: Notification[] = await response.json();
      setNotifications(data);
      setError("");
    } catch (err: any) {
      setError(err.message || "Erreur lors du chargement des notifications");
      console.error("Erreur lors du chargement des notifications:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchNotifications();
  };

  // Extraction du titre
  const extractTitle = (message: string, type: string) => {
    if (
      type === "apartment_reservation" ||
      type === "party_hall_reservation" ||
      type === "reservation"
    ) {
      if (message.includes("Nouvelle réservation"))
        return "Nouvelle réservation";
      if (message.includes("validée")) return "Réservation validée";
      if (message.includes("rejetée")) return "Réservation rejetée";
    }
    return "Notification";
  };

  // Type de notification (pour la couleur)
  type NotificationType = "info" | "success" | "warning" | "error";

  const getNotificationType = (notificationType: string): NotificationType => {
    switch (notificationType) {
      case "apartment_reservation":
      case "party_hall_reservation":
      case "reservation":
        return "info";
      case "payment":
        return "success";
      case "system":
        return "warning";
      default:
        return "info";
    }
  };

  const getNotificationBorderColor = (type: string) => {
    const mappedType = getNotificationType(type);
    switch (mappedType) {
      case "success":
        return "border-l-green-500";
      case "warning":
        return "border-l-yellow-500";
      case "error":
        return "border-l-red-500";
      default:
        return "border-l-blue-500";
    }
  };

  // Icône selon le type de notification (la fonction qui manquait)
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "apartment_reservation":
        return <Home className="w-8 h-8 text-blue-600" />;
      case "party_hall_reservation":
        return <CalendarIcon className="w-8 h-8 text-purple-600" />;
      case "reservation":
        return <Calendar className="w-8 h-8 text-indigo-600" />;
      case "payment":
        return <CreditCard className="w-8 h-8 text-green-600" />;
      case "system":
        return <AlertTriangle className="w-8 h-8 text-orange-600" />;
      default:
        return <Info className="w-8 h-8 text-gray-600" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours =
      Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes =
        Math.abs(now.getTime() - date.getTime()) / (1000 * 60);
      return `Il y a ${Math.floor(diffInMinutes)} min`;
    } else if (diffInHours < 24) {
      return `Il y a ${Math.floor(diffInHours)} h`;
    } else {
      return date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  };

  const filteredNotifications = notifications.filter((notification) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "read" && notification.read) ||
      (filter === "unread" && !notification.read);

    const matchesTypeFilter =
      typeFilter === "all" || notification.notification_type === typeFilter;

    const matchesSearch =
      notification.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      extractTitle(notification.message, notification.notification_type)
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    return matchesFilter && matchesTypeFilter && matchesSearch;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Chemin API selon le type de réservation
  const getReservationApiPath = (notificationType: string) => {
    switch (notificationType) {
      case "apartment_reservation":
        return "/api/apartment-reservations";
      case "party_hall_reservation":
        return "/api/party-hall-reservations";
      default:
        return "/api/reservations";
    }
  };

  // --- Actions API ---
  const markAsRead = async (id: number) => {
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) return;

      const response = await fetch(
        `${API_BASE_URL}/api/reservations/notifications/${id}/read`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error("Échec du marquage comme lu");

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err: any) {
      console.error("Erreur marquage lu :", err);
      setError(err.message || "Erreur lors du marquage comme lu");
    }
  };

  const markAsUnread = async (id: number) => {
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) return;

      const response = await fetch(
        `${API_BASE_URL}/api/reservations/notifications/${id}/unread`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error("Échec du marquage comme non lu");

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: false } : n))
      );
    } catch (err: any) {
      console.error("Erreur marquage non lu :", err);
      setError(err.message || "Erreur lors du marquage comme non lu");
    }
  };

  const validateReservation = async (
    reservationId: number,
    notificationId: number,
    notificationType: string
  ) => {
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) return;

      const basePath = getReservationApiPath(notificationType);
      const response = await fetch(
        `${API_BASE_URL}${basePath}/${reservationId}/validate`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error("Échec de la validation");

      const data = await response.json();
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId
            ? {
                ...n,
                message: `Réservation validée : ${data.reservation.reservation_status}`,
              }
            : n
        )
      );
      setError("");
      setShowDetailsModal(false);
    } catch (err: any) {
      console.error("Erreur validation :", err);
      setError(err.message || "Erreur lors de la validation");
    }
  };

  const rejectReservation = async (
    reservationId: number,
    notificationId: number,
    notificationType: string
  ) => {
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) return;

      const basePath = getReservationApiPath(notificationType);
      const response = await fetch(
        `${API_BASE_URL}${basePath}/${reservationId}/reject`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error("Échec du rejet");

      const data = await response.json();
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId
            ? {
                ...n,
                message: `Réservation rejetée : ${data.reservation.reservation_status}`,
              }
            : n
        )
      );
      setError("");
      setShowDetailsModal(false);
    } catch (err: any) {
      console.error("Erreur rejet :", err);
      setError(err.message || "Erreur lors du rejet");
    }
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    try {
      await Promise.all(unread.map((n) => markAsRead(n.id)));
    } catch (err: any) {
      console.error("Erreur tout marquer lu :", err);
      setError(err.message || "Erreur lors du marquage global");
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) return;

      const response = await fetch(
        `${API_BASE_URL}/api/reservations/notifications/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error("Échec suppression");

      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err: any) {
      console.error("Erreur suppression :", err);
      setError(err.message || "Erreur lors de la suppression");
    }
  };

  const deleteSelectedNotifications = async () => {
    try {
      await Promise.all(
        selectedNotifications.map((id) => deleteNotification(id))
      );
      setSelectedNotifications([]);
      setShowDeleteModal(false);
    } catch (err: any) {
      console.error("Erreur suppression multiple :", err);
      setError(err.message || "Erreur suppression multiple");
    }
  };

  const toggleSelection = (id: number) => {
    setSelectedNotifications((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map((n) => n.id));
    }
  };

  const openDetails = (notification: Notification) => {
    setSelectedNotification(notification);
    setShowDetailsModal(true);
  };

  // ---------- RENDER ----------
  if (loading) {
    return (
      <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
        <Spin size="large" tip="Chargement..." />
      </div>
    );
  }

  if (error && notifications.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Erreur de chargement
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              setError("");
              fetchNotifications();
            }}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Notifications
                </h1>
                <p className="text-gray-600 mt-1">
                  {unreadCount > 0
                    ? `${unreadCount} notification${
                        unreadCount > 1 ? "s" : ""
                      } non lue${unreadCount > 1 ? "s" : ""}`
                    : "Toutes les notifications sont lues"}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center space-x-2"
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                />
                <span>Actualiser</span>
              </button>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center space-x-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Tout marquer comme lu</span>
                </button>
              )}
              {selectedNotifications.length > 0 && (
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center space-x-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Supprimer ({selectedNotifications.length})</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Message d'erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Filtres */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
              />
            </div>

            <div className="relative">
              <Filter className="w-5 h-5 absolute left-3 top-3 text-gray-400" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none appearance-none bg-white"
              >
                <option value="all">Toutes</option>
                <option value="unread">Non lues</option>
                <option value="read">Lues</option>
              </select>
            </div>

            <div className="col-span-2 md:col-span-1">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none appearance-none bg-white"
              >
                <option value="all">Tous les types</option>
                <option value="reservation">Réservations générales</option>
                <option value="apartment_reservation">
                  Réservations Appartements
                </option>
                <option value="party_hall_reservation">
                  Réservations Salles de Fête
                </option>
                <option value="payment">Paiements</option>
                <option value="system">Système</option>
              </select>
            </div>

            <div className="flex items-center">
              <button
                onClick={selectAll}
                className="px-4 py-2 text-purple-600 border border-purple-600 rounded-lg hover:bg-purple-50 transition-colors font-medium"
              >
                {selectedNotifications.length === filteredNotifications.length
                  ? "Tout désélectionner"
                  : "Tout sélectionner"}
              </button>
            </div>
          </div>
        </div>

        {/* Liste */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucune notification
              </h3>
              <p className="text-gray-500">
                {searchTerm || filter !== "all" || typeFilter !== "all"
                  ? "Aucune notification ne correspond à vos critères."
                  : "Vous n'avez aucune notification pour le moment."}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`bg-white rounded-lg shadow-sm border-l-4 ${getNotificationBorderColor(
                  notification.notification_type
                )} p-6 transition-all hover:shadow-md ${
                  !notification.read ? "bg-purple-50" : ""
                }`}
              >
                <div className="flex items-start space-x-4">
                  <input
                    type="checkbox"
                    checked={selectedNotifications.includes(notification.id)}
                    onChange={() => toggleSelection(notification.id)}
                    className="mt-1 h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                  />

                  {/* Icône */}
                  <div className="flex-shrink-0">
                    {getNotificationIcon(notification.notification_type)}
                  </div>

                  <div
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => openDetails(notification)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3
                          className={`text-lg font-semibold ${
                            !notification.read
                              ? "text-purple-900"
                              : "text-gray-900"
                          }`}
                        >
                          {extractTitle(
                            notification.message,
                            notification.notification_type
                          )}
                          {!notification.read && (
                            <span className="ml-2 inline-block w-2 h-2 bg-purple-600 rounded-full"></span>
                          )}
                        </h3>
                        <p className="text-gray-600 mt-1 text-sm">
                          {notification.message}
                        </p>
                        <div className="flex items-center space-x-4 mt-3 text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(notification.created_at)}</span>
                          </div>
                          {notification.reservation_id && (
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-3 h-3" />
                              <span>
                                Réservation #{notification.reservation_id}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center space-x-1">
                            <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">
                              {notification.notification_type}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        className="flex items-center space-x-2 ml-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {notification.read ? (
                          <button
                            onClick={() => markAsUnread(notification.id)}
                            className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Marquer comme non lu"
                          >
                            <EyeOff className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Marquer comme lu"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notification.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Statistiques */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Statistiques
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {notifications.length}
              </div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {
                  notifications.filter(
                    (n) =>
                      n.notification_type === "reservation" ||
                      n.notification_type === "apartment_reservation" ||
                      n.notification_type === "party_hall_reservation"
                  ).length
                }
              </div>
              <div className="text-sm text-gray-600">Réservations</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {
                  notifications.filter((n) => n.notification_type === "payment")
                    .length
                }
              </div>
              <div className="text-sm text-gray-600">Paiements</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {
                  notifications.filter(
                    (n) => n.notification_type === "apartment_reservation"
                  ).length
                }
              </div>
              <div className="text-sm text-gray-600">Appartements</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {unreadCount}
              </div>
              <div className="text-sm text-gray-600">Non lues</div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal suppression multiple */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-center text-gray-900 mb-2">
              Confirmer la suppression
            </h3>
            <p className="text-gray-600 text-center mb-6">
              Êtes-vous sûr de vouloir supprimer {selectedNotifications.length}{" "}
              notification{selectedNotifications.length > 1 ? "s" : ""} ? Cette
              action est irréversible.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={deleteSelectedNotifications}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal détails */}
      {showDetailsModal && selectedNotification && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Détails de la notification
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-500">Type</label>
                <p className="font-medium">
                  {selectedNotification.notification_type}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Message</label>
                <p>{selectedNotification.message}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Date</label>
                <p>{formatDate(selectedNotification.created_at)}</p>
              </div>
              {selectedNotification.reservation_id && (
                <div>
                  <label className="text-sm text-gray-500">
                    Réservation ID
                  </label>
                  <p>{selectedNotification.reservation_id}</p>
                </div>
              )}
              {selectedNotification.recipient_id && (
                <div>
                  <label className="text-sm text-gray-500">
                    Destinataire ID
                  </label>
                  <p>{selectedNotification.recipient_id}</p>
                </div>
              )}
              <div>
                <label className="text-sm text-gray-500">Statut</label>
                <p>{selectedNotification.read ? "Lu" : "Non lu"}</p>
              </div>
            </div>

            {selectedNotification.reservation_id &&
              (selectedNotification.notification_type ===
                "apartment_reservation" ||
                selectedNotification.notification_type ===
                  "party_hall_reservation") && (
                <div className="mt-6 flex justify-between">
                  <button
                    onClick={() =>
                      validateReservation(
                        selectedNotification.reservation_id!,
                        selectedNotification.id,
                        selectedNotification.notification_type
                      )
                    }
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Valider
                  </button>
                  <button
                    onClick={() =>
                      rejectReservation(
                        selectedNotification.reservation_id!,
                        selectedNotification.id,
                        selectedNotification.notification_type
                      )
                    }
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Rejeter
                  </button>
                </div>
              )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
