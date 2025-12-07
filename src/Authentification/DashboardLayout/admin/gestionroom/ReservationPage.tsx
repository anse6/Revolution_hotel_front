import React, { useState, useEffect } from "react";
import {
  Calendar,
  User,
  Phone,
  Mail,
  CreditCard,
  Check,
  X,
  Users,
  MapPin,
  ArrowLeft,
  Printer,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import PageTitle from "../../../../component/PageTitle";
import image from "./../../../../assets/cameroun.png";
import { Spin } from "antd";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Room {
  id: number;
  name: string;
  room_number: string;
  room_type: string;
  price_per_night: number;
  capacity: number;
  description: string;
  images: string[];
  status: string;
}

interface ReservationData {
  full_name: string;
  email: string;
  phone: string;
  check_in_date: string;
  check_out_date: string;
  number_of_people: number;
  special_requests: string;
  payment_type?: string;
  payment_status?: string;
  deposit_amount?: number;
  remaining_amount?: number;
}

interface User {
  role: string;
}

const HotelReservationRoomPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [currentStep, setCurrentStep] = useState<
    "booking-form" | "confirmation"
  >("booking-form");
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [reservationData, setReservationData] = useState<ReservationData>({
    full_name: "",
    email: "",
    phone: "",
    check_in_date: "",
    check_out_date: "",
    number_of_people: 1,
    special_requests: "",
    payment_type: "",
    payment_status: "unpaid",
  });
  const [room, setRoom] = useState<Room | null>(null);
  const [userRole, setUserRole] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [reservationId, setReservationId] = useState<number | null>(null);
  const [hotelName, setHotelName] = useState<string>("");
  const [hotelLogo, setHotelLogo] = useState<string>("");
  const [hotelAddress, setHotelAddress] = useState<string>("");
  const [hotelCity, setHotelCity] = useState<string>("");
  const [hotelCountry, setHotelCountry] = useState<string>("");
  const [hotelPhone, setHotelPhone] = useState<string>("");
  const [hotelWebsite, setHotelWebsite] = useState<string>("");

  // Fetch hotel details from sessionStorage
  useEffect(() => {
    const name = sessionStorage.getItem("hotel_name") || "Votre Hôtel";
    const phone = sessionStorage.getItem("hotel_phone") || "+237 6XX XXX XXX";
    const address =
      sessionStorage.getItem("hotel_address") || "123 Rue Principale";
    const city = sessionStorage.getItem("hotel_city") || "Yaoundé";
    const country = sessionStorage.getItem("hotel_country") || "Cameroun";
    const website =
      sessionStorage.getItem("hotel_website") || "www.votrehotel.com";
    const logoPath =
      sessionStorage.getItem("hotel_logo") || "/placeholder-logo.jpg";
    const logo = logoPath.startsWith("http")
      ? logoPath
      : `${API_BASE_URL}/${logoPath.replace(/^\/+/, "")}`;
    console.log("Hotel Logo URL:", logo); // Pour débogage
    setHotelName(name);
    setHotelPhone(phone);
    setHotelAddress(address);
    setHotelCity(city);
    setHotelCountry(country);
    setHotelWebsite(website);
    setHotelLogo(logo);
  }, []);

  // Fetch current user role
  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/api/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data: User = await response.json();
          setUserRole(data.role);
        }
      } catch (err) {
        console.error("Error fetching user role", err);
      }
    };
    fetchUserRole();
  }, []);

  // Fetch room details
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setError("Vous devez être connecté");
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/rooms/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error("Erreur lors de la récupération de la chambre");
        }
        const data: Room = await response.json();
        setRoom(data);
      } catch (err: any) {
        setError(err.message);
      }
    };
    if (id) fetchRoom();
  }, [id]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setReservationData((prev) => ({
      ...prev,
      [name]:
        name === "number_of_people" || name === "deposit_amount"
          ? Number(value)
          : value,
    }));
  };

  const calculateNights = () => {
    if (reservationData.check_in_date && reservationData.check_out_date) {
      const checkIn = new Date(reservationData.check_in_date);
      const checkOut = new Date(reservationData.check_out_date);
      const diffTime = checkOut.getTime() - checkIn.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 1;
    }
    return 1;
  };

  const calculateTotal = () => {
    if (room) {
      const nights = calculateNights();
      return room.price_per_night * nights;
    }
    return 0;
  };

  const handleSubmitReservation = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!room) return;

    const { full_name, email, check_in_date, check_out_date, deposit_amount } =
      reservationData;

    if (!full_name || !email || !check_in_date || !check_out_date) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (new Date(check_out_date) <= new Date(check_in_date)) {
      setError("La date de départ doit être postérieure à la date d'arrivée.");
      return;
    }

    if (!reservationData.payment_type) {
      setError("Veuillez sélectionner le type de paiement.");
      return;
    }

    if (reservationData.payment_type === "advance") {
      if (
        !deposit_amount ||
        deposit_amount <= 0 ||
        deposit_amount >= calculateTotal()
      ) {
        setError(
          "Le montant de l'avance doit être positif et inférieur au total."
        );
        return;
      }
    }

    setShowConfirmationModal(true);
  };

  const confirmReservation = async () => {
    setShowConfirmationModal(false);
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setError("Vous devez être connecté");
        return;
      }

      // Ensure dates are in ISO format without extra seconds
      const checkInDate = new Date(reservationData.check_in_date)
        .toISOString()
        .slice(0, 19);
      const checkOutDate = new Date(reservationData.check_out_date)
        .toISOString()
        .slice(0, 19);

      // Map payment_type to payment_status for all roles
      let paymentStatus;
      if (reservationData.payment_type === "full") {
        paymentStatus = userRole === "client" ? "unpaid" : "paid"; // Backend sets 'confirmed' for clients with 'full'
      } else if (reservationData.payment_type === "advance") {
        paymentStatus = "deposit";
      } else {
        paymentStatus = "unpaid";
      }

      const payload = {
        full_name: reservationData.full_name,
        email: reservationData.email,
        phone: reservationData.phone,
        special_requests: reservationData.special_requests,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        number_of_people: reservationData.number_of_people,
        room_id: room ? room.id : undefined,
        payment_type: reservationData.payment_type,
        payment_status: paymentStatus,
        ...(reservationData.payment_type === "advance"
          ? { deposit_amount: Number(reservationData.deposit_amount) }
          : {}),
      };

      console.log("Payload sent to backend:", payload); // Debug payload

      const response = await fetch(`${API_BASE_URL}/api/reservations/create`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la création de la réservation"
        );
      }

      const data = await response.json();
      console.log("Reservation created:", data);
      setReservationId(data.reservation.id);
      setSuccess("Réservation créée avec succès");
      setTimeout(() => setSuccess(""), 5000);
      setCurrentStep("confirmation");
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(""), 5000);
    }
  };

  const resetReservation = () => {
    setCurrentStep("booking-form");
    setReservationData({
      full_name: "",
      email: "",
      phone: "",
      check_in_date: "",
      check_out_date: "",
      number_of_people: 1,
      special_requests: "",
      payment_type: "",
      payment_status: "unpaid",
    });
  };

  const getPaymentStatusText = () => {
    if (reservationData.payment_type === "full") return "Payé totalement";
    if (reservationData.payment_type === "advance") return "Acompte payé";
    return "Non payé";
  };

  const handlePrint = () => {
    // Create a print-friendly version of the confirmation
    const printContent = `
      <html>
        <head>
          <title>Confirmation de Réservation - ${hotelName}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 20px; }
            .header img { max-height: 80px; border-radius: 50px; }
            .header h1 { color: #6B46C1; font-size: 24px; }
            .header-slogan { display: flex; justify-content: center; gap: 20px; font-size: 12px; color: #4A5568; }
            .content { max-width: 800px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; }
            .content h2 { color: #38A169; text-align: center; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
            .grid p { margin: 4px 0; }
            .footer { text-align: center; margin-top: 20px; color: #4A5568; }
            .currency { font-size: 12px; color: #4A5568; }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="${hotelLogo}" alt="${hotelName} Logo" onerror="this.src='/placeholder-logo.jpg'" />
            <h1>${hotelName}</h1>
            <p>${hotelAddress}, ${hotelCity}, ${hotelCountry}</p>
            <p>Téléphone: ${hotelPhone} | Site: <a href="${hotelWebsite}">${hotelWebsite}</a></p>
            <p class="currency">Pays: Cameroun | Devise: Franc CFA (F CFA) / CFA Franc (XAF)</p>
            <div class="header-slogan">
              <span>Excellence - Service de Qualité</span>
              <span>Hospitalité - Accueil Chaleureux</span>
              <span>Confort - Séjour Mémorable</span>
            </div>
          </div>
          <div class="content">
            <h2>Réservation Confirmée !</h2>
            <p style="text-align: center;">Cher(e) ${
              reservationData.full_name
            }, merci d'avoir choisi ${hotelName}. Votre réservation (ID: ${reservationId}) a été enregistrée avec succès.</p>
            <div class="grid">
              <div>
                <p><strong>Chambre:</strong> ${room?.name} (${
      room?.room_type
    })</p>
                <p><strong>Client:</strong> ${reservationData.full_name}</p>
                <p><strong>Arrivée:</strong> ${new Date(
                  reservationData.check_in_date
                ).toLocaleString("fr-FR")}</p>
                <p><strong>Départ:</strong> ${new Date(
                  reservationData.check_out_date
                ).toLocaleString("fr-FR")}</p>
              </div>
              <div>
                <p><strong>Invités:</strong> ${
                  reservationData.number_of_people
                } personne${reservationData.number_of_people > 1 ? "s" : ""}</p>
                <p><strong>Total:</strong> ${calculateTotal().toLocaleString()} F CFA</p>
                <p><strong>Type de paiement:</strong> ${getPaymentStatusText()}</p>
                <p><strong>Méthode:</strong> Espèces</p>
                ${
                  reservationData.payment_type === "advance" &&
                  reservationData.deposit_amount
                    ? `
                  <p><strong>Avance payée:</strong> ${reservationData.deposit_amount.toLocaleString()} F CFA</p>
                  <p><strong>Reste à payer:</strong> ${(
                    calculateTotal() - (reservationData.deposit_amount || 0)
                  ).toLocaleString()} F CFA</p>
                `
                    : ""
                }
              </div>
              ${
                reservationData.special_requests
                  ? `
                <div style="grid-column: span 2;">
                  <p><strong>Demandes spéciales:</strong> ${reservationData.special_requests}</p>
                </div>
              `
                  : ""
              }
            </div>
          </div>
          <div class="footer">
            <p>Nous vous remercions pour votre confiance et vous souhaitons un séjour agréable chez ${hotelName}.</p>
            <p>${hotelName} - ${hotelAddress}, ${hotelCity}, ${hotelCountry} - Tous droits réservés © ${new Date().getFullYear()}</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    } else {
      alert("Veuillez autoriser les fenêtres contextuelles pour imprimer.");
    }
  };

  const today = new Date().toISOString().slice(0, 16);

  if (!room) {
    return (
      <div className="flex justify-center items-center h-[150px]  rounded-lg">
        <Spin size="large" tip="Chargement..." />
      </div>
    );
  }

  return (
    <>
    <div className="p-3">
      <PageTitle>Réservation de Chambre</PageTitle>
      <div className="min-h-screen bg-white  p-6 mt-6">
        <div className="w-full ">
          {/* Progress Steps */}
          <div className="mb-8">
            <div>
              <Link
                to="/admin/dashboard/room"
                className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Retour sur les chambres</span>
              </Link>
              <p className="text-gray-600">
                Remplissez les informations pour ajouter une réservation
              </p>
            </div>
            <div className="flex items-center justify-center space-x-4 md:space-x-8">
              {["booking-form", "confirmation"].map((step, index) => (
                <React.Fragment key={step}>
                  <div className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        currentStep === step
                          ? "bg-purple-600 text-white"
                          : index <
                            ["booking-form", "confirmation"].indexOf(
                              currentStep
                            )
                          ? "bg-green-500 text-white"
                          : "bg-gray-300 text-gray-600"
                      }`}
                    >
                      {index <
                      ["booking-form", "confirmation"].indexOf(currentStep) ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <span
                      className={`ml-2 text-sm font-medium ${
                        currentStep === step
                          ? "text-purple-600"
                          : "text-gray-500"
                      }`}
                    >
                      {step === "booking-form" ? "Réservation" : "Confirmation"}
                    </span>
                  </div>
                  {index < 1 && (
                    <div className="w-8 md:w-16 h-0.5 bg-gray-300"></div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              {success}
            </div>
          )}

          {/* Booking Form Step */}
          {currentStep === "booking-form" && (
            <div>
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-purple-600">
                  Finaliser la Réservation
                </h1>
                <p className="text-gray-600 mt-2">
                  Complétez les informations pour confirmer la réservation
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <form
                    onSubmit={handleSubmitReservation}
                    className="bg-white rounded-lg shadow-lg p-6"
                  >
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
                          value={reservationData.full_name}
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
                          value={reservationData.email}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                          placeholder="email@exemple.com"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Phone className="w-4 h-4 inline mr-1" />
                          Téléphone
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                            <img
                              src={image}
                              alt="Drapeau du Cameroun"
                              className="w-6 h-4 mr-2"
                            />
                            <span className="text-gray-600 text-sm">+237</span>
                          </div>
                          <input
                            type="tel"
                            name="phone"
                            value={reservationData.phone}
                            onChange={handleInputChange}
                            className="w-full pl-20 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                            placeholder="6XX XXX XXX"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Users className="w-4 h-4 inline mr-1" />
                          Nombre d'invités
                        </label>
                        <select
                          name="number_of_people"
                          value={reservationData.number_of_people}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                        >
                          {[...Array(room.capacity)].map((_, i) => (
                            <option key={i + 1} value={i + 1}>
                              {i + 1} personne{i > 0 ? "s" : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          Date et heure d'arrivée *
                        </label>
                        <input
                          type="datetime-local"
                          name="check_in_date"
                          value={reservationData.check_in_date}
                          onChange={handleInputChange}
                          min={today}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          Date et heure de départ *
                        </label>
                        <input
                          type="datetime-local"
                          name="check_out_date"
                          value={reservationData.check_out_date}
                          onChange={handleInputChange}
                          min={reservationData.check_in_date || today}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                          required
                        />
                      </div>
                    </div>
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Demandes spéciales
                      </label>
                      <textarea
                        name="special_requests"
                        value={reservationData.special_requests}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                        placeholder="Indiquez les demandes particulières ici"
                        rows={3}
                      />
                    </div>
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <CreditCard className="w-4 h-4 inline mr-1" />
                        Type de paiement *
                      </label>
                      <select
                        name="payment_type"
                        value={reservationData.payment_type || ""}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                        required
                      >
                        <option value="">
                          Sélectionnez le type de paiement...
                        </option>
                        <option value="full">Paiement complet</option>
                        <option value="advance">Paiement d'avance</option>
                        {(userRole === "admin" ||
                          userRole === "receptionist") && (
                          <option value="unpaid">Non payé</option>
                        )}
                      </select>
                      {userRole === "client" && (
                        <p className="text-xs text-gray-500 mt-1">
                          Choisissez "Paiement complet" pour payer la totalité
                          ou "Paiement d'avance" pour un acompte.
                        </p>
                      )}
                      {(userRole === "admin" ||
                        userRole === "receptionist") && (
                        <p className="text-xs text-gray-500 mt-1">
                          Indiquez le type de paiement effectué par le client.
                        </p>
                      )}
                    </div>
                    {reservationData.payment_type === "advance" && (
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Montant de l'avance (F CFA) *
                        </label>
                        <input
                          type="number"
                          name="deposit_amount"
                          value={reservationData.deposit_amount || ""}
                          onChange={handleInputChange}
                          min={1}
                          max={calculateTotal() - 1}
                          step="0.01"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                          placeholder="Montant de l'avance"
                          required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Montant entre 1 F et{" "}
                          {(calculateTotal() - 1).toFixed(2)} F CFA
                        </p>
                      </div>
                    )}
                    <button
                      type="submit"
                      className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors font-medium"
                    >
                      Confirmer la Réservation
                    </button>
                  </form>
                </div>
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Récapitulatif de la Réservation
                    </h3>
                    <div className="mb-4">
                      <img
                        src={room.images?.[0] || "/placeholder-image.jpg"}
                        alt={room.name}
                        className="w-full h-32 object-cover rounded-lg mb-3"
                      />
                      <h4 className="font-semibold text-gray-800">
                        {room.name}
                      </h4>
                      <p className="text-sm text-gray-600">{room.room_type}</p>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span>Prix par nuit:</span>
                        <span className="font-medium">
                          {room.price_per_night.toLocaleString()} F CFA
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Nombre de nuits:</span>
                        <span className="font-medium">{calculateNights()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Nombre d'invités:</span>
                        <span className="font-medium">
                          {reservationData.number_of_people}
                        </span>
                      </div>
                      {reservationData.payment_type && (
                        <div className="flex justify-between text-sm">
                          <span>Type de paiement:</span>
                          <span className="font-medium">
                            {reservationData.payment_type === "full"
                              ? "Complet"
                              : reservationData.payment_type === "advance"
                              ? "Avance"
                              : "Non payé"}
                          </span>
                        </div>
                      )}
                      {reservationData.payment_type === "advance" &&
                        reservationData.deposit_amount && (
                          <>
                            <div className="flex justify-between text-sm">
                              <span>Montant avance:</span>
                              <span className="font-medium">
                                {reservationData.deposit_amount.toLocaleString()}{" "}
                                F CFA
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Reste à payer:</span>
                              <span className="font-medium text-orange-600">
                                {(
                                  calculateTotal() -
                                  (reservationData.deposit_amount || 0)
                                ).toLocaleString()}{" "}
                                F CFA
                              </span>
                            </div>
                          </>
                        )}
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between text-lg font-bold text-purple-600">
                        <span>Total:</span>
                        <span>{calculateTotal().toLocaleString()} F CFA</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Paiement en espèces
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Confirmation Step */}
          {currentStep === "confirmation" && (
            <div className="min-h-screen bg-gradient-to-b from-purple-100 to-gray-50 py-12 px-4">
              <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Header */}
                <header className="bg-gradient-to-r from-purple-700 to-purple-900 text-white py-6 px-8">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <img
                        src={hotelLogo}
                        alt={`${hotelName} Logo`}
                        className="h-20 w-auto object-contain mr-4 rounded-[50px] border-2 border-white"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder-logo.jpg";
                        }}
                      />
                      <div>
                        <h1 className="text-3xl font-bold">{hotelName}</h1>
                        <p className="text-sm">
                          {hotelAddress}, {hotelCity}, {hotelCountry}
                        </p>
                        <p className="text-sm">
                          Téléphone: {hotelPhone} | Site:{" "}
                          <a
                            href={hotelWebsite}
                            className="underline hover:text-purple-200"
                          >
                            {hotelWebsite}
                          </a>
                        </p>
                        <p className="text-xs mt-1">
                          Pays: Cameroun | Devise: Franc CFA (F CFA) / CFA Franc
                          (XAF)
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center gap-6 mt-4 text-sm">
                    <span>Excellence - Service de Qualité</span>
                    <span>Hospitalité - Accueil Chaleureux</span>
                    <span>Confort - Séjour Mémorable</span>
                  </div>
                </header>

                {/* Body */}
                <main className="p-8">
                  {/* Thank You Message */}
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Check className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-semibold text-green-600 mb-2">
                      Réservation Confirmée !
                    </h2>
                    <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                      Cher(e) {reservationData.full_name}, merci d'avoir choisi{" "}
                      {hotelName}. Votre réservation (ID: {reservationId}) a été
                      enregistrée avec succès. Nous avons hâte de vous
                      accueillir !
                    </p>
                  </div>

                  {/* Reservation Summary */}
                  <div className="bg-gray-50 rounded-lg p-6 mb-8 border border-gray-200">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      Récapitulatif de votre réservation
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                      <div className="text-left">
                        <p className="font-semibold mb-1">Chambre:</p>
                        <p className="text-gray-600">
                          {room?.room_number}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold mb-1">Client:</p>
                        <p className="text-gray-600">
                          {reservationData.full_name}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold mb-1">Arrivée:</p>
                        <p className="text-gray-600">
                          {new Date(
                            reservationData.check_in_date
                          ).toLocaleString("fr-FR")}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold mb-1">Départ:</p>
                        <p className="text-gray-600">
                          {new Date(
                            reservationData.check_out_date
                          ).toLocaleString("fr-FR")}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold mb-1">Invités:</p>
                        <p className="text-gray-600">
                          {reservationData.number_of_people} personne
                          {reservationData.number_of_people > 1 ? "s" : ""}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold mb-1">Total:</p>
                        <p className="text-purple-600 font-bold text-lg">
                          {calculateTotal().toLocaleString()} F CFA
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold mb-1">Type de paiement:</p>
                        <p className="text-gray-600">
                          {getPaymentStatusText()}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold mb-1">
                          Méthode de paiement:
                        </p>
                        <p className="text-gray-600">Espèces</p>
                      </div>
                      {reservationData.payment_type === "advance" &&
                        reservationData.deposit_amount && (
                          <>
                            <div className="text-left">
                              <p className="font-semibold mb-1">
                                Avance payée:
                              </p>
                              <p className="text-gray-600">
                                {reservationData.deposit_amount.toLocaleString()}{" "}
                                F CFA
                              </p>
                            </div>
                            <div className="text-left">
                              <p className="font-semibold mb-1">
                                Reste à payer:
                              </p>
                              <p className="text-orange-600 font-medium">
                                {(
                                  calculateTotal() -
                                  (reservationData.deposit_amount || 0)
                                ).toLocaleString()}{" "}
                                F CFA
                              </p>
                            </div>
                          </>
                        )}
                      {reservationData.special_requests && (
                        <div className="text-left col-span-1 md:col-span-2">
                          <p className="font-semibold mb-1">
                            Demandes spéciales:
                          </p>
                          <p className="text-gray-600">
                            {reservationData.special_requests}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Payment Instructions */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
                    <div className="flex items-start">
                      <MapPin className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                      <div className="text-left">
                        <h4 className="font-medium text-blue-800 mb-2">
                          Instructions de paiement
                        </h4>
                        <p className="text-sm text-blue-600">
                          {reservationData.payment_type === "full" && (
                            <>
                              Le paiement complet de{" "}
                              <strong>
                                {calculateTotal().toLocaleString()} F CFA
                              </strong>{" "}
                              a été effectué en espèces.
                            </>
                          )}
                          {reservationData.payment_type === "advance" && (
                            <>
                              Avance payée:{" "}
                              <strong>
                                {reservationData.deposit_amount?.toLocaleString()}{" "}
                                F CFA
                              </strong>
                              .
                              <br />
                              Reste à payer:{" "}
                              <strong>
                                {(
                                  calculateTotal() -
                                  (reservationData.deposit_amount || 0)
                                ).toLocaleString()}{" "}
                                F CFA
                              </strong>{" "}
                              à l'arrivée.
                            </>
                          )}
                          {reservationData.payment_type === "unpaid" && (
                            <>
                              Aucun paiement effectué. Le montant total de{" "}
                              <strong>
                                {calculateTotal().toLocaleString()} F CFA
                              </strong>{" "}
                              sera à régler à l'arrivée.
                            </>
                          )}
                        </p>
                        <p className="text-sm text-blue-600 mt-2">
                          Pour toute question, contactez-nous au {hotelPhone} ou
                          visitez {hotelWebsite}.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={resetReservation}
                      className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      Nouvelle Réservation
                    </button>
                    <Link
                      to="/admin/dashboard/room"
                      className="px-6 py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                    >
                      Retour aux Chambres
                    </Link>
                    <button
                      onClick={handlePrint}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                    >
                      <Printer className="w-5 h-5" />
                      Imprimer Confirmation
                    </button>
                  </div>
                </main>
                <footer className="bg-gray-800 text-white text-center py-4">
                  <p className="text-sm">
                    Nous vous remercions pour votre confiance et vous souhaitons
                    un séjour agréable chez {hotelName}.
                  </p>
                  <p className="text-xs mt-2">
                    {hotelName} - {hotelAddress}, {hotelCity}, {hotelCountry} -
                    Tous droits réservés © {new Date().getFullYear()}
                  </p>
                </footer>
              </div>
            </div>
          )}
          {showConfirmationModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Confirmer la Réservation
                  </h3>
                  <button
                    onClick={() => setShowConfirmationModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="mb-6">
                  <p className="text-gray-600 mb-4">
                    Êtes-vous sûr de vouloir confirmer cette réservation ?
                  </p>
                  <div className="bg-gray-50 rounded p-3 text-sm">
                    <p>
                      <strong>Client:</strong> {reservationData.full_name}
                    </p>
                    <p>
                      <strong>Chambre:</strong> {room.room_number}
                    </p>
                    <p>
                      <strong>Total:</strong>{" "}
                      {calculateTotal().toLocaleString()} F CFA
                    </p>
                    <p>
                      <strong>Type de paiement:</strong>{" "}
                      {reservationData.payment_type === "full"
                        ? "Paiement complet"
                        : reservationData.payment_type === "advance"
                        ? "Paiement d'avance"
                        : "Non payé"}
                    </p>
                    <p>
                      <strong>Méthode:</strong> Espèces
                    </p>
                    {reservationData.payment_type === "advance" &&
                      reservationData.deposit_amount && (
                        <>
                          <p>
                            <strong>Avance:</strong>{" "}
                            {reservationData.deposit_amount.toLocaleString()} F
                            CFA
                          </p>
                          <p>
                            <strong>Reste:</strong>{" "}
                            {(
                              calculateTotal() -
                              (reservationData.deposit_amount || 0)
                            ).toLocaleString()}{" "}
                            F CFA
                          </p>
                        </>
                      )}
                  </div>
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setShowConfirmationModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={confirmReservation}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

export default HotelReservationRoomPage;
