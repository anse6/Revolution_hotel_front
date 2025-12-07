import { useState, useEffect } from "react";
import { Bell } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Notification {
  id: number;
  read: boolean;
}

const NotificationIcon = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [, setLoading] = useState(false);

  // Fonction pour récupérer le nombre de notifications non lues
  const fetchUnreadCount = async () => {
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) return;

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

      if (!response.ok) return;

      const data: Notification[] = await response.json();
      const unread = data.filter((n) => !n.read).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error("Erreur lors du chargement des notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  // Chargement initial
  useEffect(() => {
    fetchUnreadCount();

    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(fetchUnreadCount, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative text-white">
      <div className="p-1 rounded-full cursor-pointer hover:bg-purple-100 transition-colors">
        <Bell className="text-purple-800 w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center font-medium px-1">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </div>
    </div>
  );
};

export default NotificationIcon;
