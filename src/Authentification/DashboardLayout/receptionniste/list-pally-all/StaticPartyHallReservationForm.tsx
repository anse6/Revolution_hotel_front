import React, { useState, useEffect } from "react";
import {
  Calendar,
  User,
  Mail,
  CreditCard,
  Users,
  ArrowLeft,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { Spin } from "antd";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Reservation {
  id: number;
  full_name: string;
  email: string;
  phone_number?: string;
  hotel_id: number;
  party_hall_id: number;
  event_date: string;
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

interface ReservationResponse {
  message: string;
  reservation: Reservation;
}

interface User {
  role: string;
}

const StaticPartyHallReservationFormrecep: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    event_date: "",
    number_of_people: 1,
    payment_status: "",
    deposit_amount: "",
  });
  const [userRole] = useState<string | null>(null);
  const [reservationPrice, setReservationPrice] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchReservation = async () => {
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage("Vous devez être connecté");
          setLoading(false);
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/party-hall-reservations/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || "Erreur lors du chargement de la réservation"
          );
        }

        const apiResponse: ReservationResponse = await response.json();
        const data = apiResponse.reservation;

        console.log("Données complètes de l'API:", apiResponse);
        console.log("Réservation extraite:", data);

        const formatDateForInput = (
          dateString: string | null | undefined
        ): string => {
          if (!dateString) return "";
          try {
            return dateString.slice(0, 16);
          } catch (error) {
            console.error("Erreur lors du formatage de la date:", error);
            return "";
          }
        };

        setFormData({
          full_name: data.full_name || "",
          email: data.email || "",
          event_date: formatDateForInput(data.event_date),
          number_of_people: data.number_of_people || 1,
          payment_status: data.payment_status || "",
          deposit_amount: data.deposit_amount
            ? String(data.deposit_amount)
            : "",
        });
        setReservationPrice(data.price || 0);
      } catch (err: any) {
        console.error("Erreur détaillée:", err);
        setErrorMessage(err.message || "Erreur lors du chargement");
      } finally {
        setLoading(false);
      }
    };

    fetchReservation();
  }, [id]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "number_of_people" || name === "deposit_amount"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async () => {
    try {
      setIsUpdating(true);
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("Vous devez être connecté");
        return;
      }

      // Validate required fields
      if (
        !formData.full_name ||
        !formData.email ||
        !formData.event_date ||
        !formData.number_of_people
      ) {
        setErrorMessage("Veuillez remplir tous les champs obligatoires");
        return;
      }

      // Validate event_date is in the future
      if (new Date(formData.event_date) <= new Date()) {
        setErrorMessage("La date de l'événement doit être dans le futur");
        return;
      }

      // Validate number_of_people
      if (formData.number_of_people <= 0) {
        setErrorMessage("Le nombre de personnes doit être supérieur à 0");
        return;
      }

      // Validate deposit_amount for payment_status === 'deposit'
      if (
        (userRole === "receptionist" || userRole === "admin") &&
        formData.payment_status === "deposit"
      ) {
        const deposit = Number(formData.deposit_amount);
        if (!deposit || deposit <= 0 || deposit >= reservationPrice) {
          setErrorMessage(
            "Le montant de l'avance doit être positif et inférieur au prix total"
          );
          return;
        }
      }

      const payload: any = {
        full_name: formData.full_name,
        email: formData.email,
        event_date: formData.event_date,
        number_of_people: Number(formData.number_of_people),
      };

      if (userRole === "receptionist" || userRole === "admin") {
        if (formData.payment_status) {
          payload.payment_status = formData.payment_status;
          if (formData.payment_status === "deposit") {
            payload.deposit_amount = Number(formData.deposit_amount);
          }
        }
      }

      const response = await fetch(
        `${API_BASE_URL}/api/party-hall-reservations/${id}/update`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de la mise à jour");
      }

      const responseData = await response.json();
      setSuccessMessage(
        responseData.message || "Réservation mise à jour avec succès"
      );
      setTimeout(() => {
        setSuccessMessage("");
        navigate("/receptionniste/dashboard/eventparty");
      }, 3000);
    } catch (err: any) {
      setErrorMessage(err.message || "Erreur lors de la mise à jour");
      setTimeout(() => setErrorMessage(""), 5000);
    } finally {
      setIsUpdating(false);
    }
  };

  // Auto-hide messages
  useEffect(() => {
    if (errorMessage || successMessage) {
      const timer = setTimeout(() => {
        setErrorMessage("");
        setSuccessMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage, successMessage]);

  const today = new Date().toISOString().slice(0, 16);

  if (loading) {
    return (
      <div className="flex justify-center items-center ">
              <Spin size="large" tip="Chargement..." />
            </div>
    );
  }

  return (
    <>
    <div className="p-3">
    <div className="min-h-screen bg-white  p-6 mt-6 w-full">
      <div className="w-full">
        {(errorMessage || successMessage) && (
          <div className="mb-4">
            <div
              className={`px-4 py-2 rounded-md ${
                errorMessage
                  ? "bg-red-500 text-white"
                  : "bg-green-500 text-white"
              }`}
            >
              {errorMessage || successMessage}
            </div>
          </div>
        )}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="text-purple-600 hover:text-purple-800 font-medium flex items-center mb-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Retour
          </button>

          <h1 className="text-3xl font-bold text-purple-600">
            Modifier la Réservation de Salle de Fête
          </h1>
          <p className="text-gray-600 mt-2">
            Modifiez les informations de la réservation de salle de fête
          </p>
        </div>

        <div className="bg-white rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            Informations de Réservation
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-1" />
                Nom complet *
              </label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                placeholder="Nom complet du client"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-1" />
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                placeholder="email@exemple.com"
                required
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Date et heure de l'événement *
            </label>
            <input
              type="datetime-local"
              name="event_date"
              value={formData.event_date}
              onChange={handleInputChange}
              min={today}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Users className="w-4 h-4 inline mr-1" />
              Nombre d'invités
            </label>
            <select
              name="number_of_people"
              value={formData.number_of_people}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
            >
              {Array.from({ length: 100 }, (_, i) => i + 1).map((num) => (
                <option key={num} value={num}>
                  {num} personne{num > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>

          {(userRole === "receptionist" || userRole === "admin") && (
            <>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <CreditCard className="w-4 h-4 inline mr-1" />
                  Statut de paiement
                </label>
                <select
                  name="payment_status"
                  value={formData.payment_status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                >
                  <option value="">Sélectionnez le statut...</option>
                  <option value="paid">Payé</option>
                  <option value="unpaid">Non payé</option>
                  <option value="deposit">Avancé</option>
                </select>
              </div>

              {formData.payment_status === "deposit" && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Montant de l'avance (F CFA) *
                  </label>
                  <input
                    type="number"
                    name="deposit_amount"
                    value={formData.deposit_amount}
                    onChange={handleInputChange}
                    min={1}
                    max={reservationPrice - 1}
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                    placeholder="Montant de l'avance"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Montant entre 1 F CFA et{" "}
                    {(reservationPrice - 1).toLocaleString()} F CFA
                  </p>
                </div>
              )}
            </>
          )}

          <div className="flex justify-end gap-4">
            <button
              onClick={() => navigate(-1)}
              disabled={isUpdating}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              disabled={isUpdating}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CreditCard className="w-4 h-4" />
              {isUpdating ? "Mise à jour..." : "Enregistrer les modifications"}
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>
    </>
  );
};

export default StaticPartyHallReservationFormrecep;
