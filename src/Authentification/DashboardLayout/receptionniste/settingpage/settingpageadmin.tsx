import React, { useState, useEffect } from "react";
import { User, Shield, Save, Settings, Calendar, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PageTitle from "../../../../component/PageTitle";
import { useHotelStore } from "./../store/hotelStore";
import { Spin } from "antd";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Interfaces adapted for receptionist
interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone_number?: string;
  district?: string;
  salary?: number;
  is_active: boolean;
  created_at: string;
  hotel: {
    id: number;
    name: string;
    logo: string | null;
    description: string;
    country: string;
    city: string;
    website: string;
    address: string;
    phone: string;
    number_of_stars: number;
    created_at: string;
  } | null;
  admin_name?: string;
}

interface UserSettings {
  notifications: {
    email_notifications: boolean;
    push_notifications: boolean;
    booking_alerts: boolean;
    system_updates: boolean;
  };
  privacy: {
    profile_visibility: string;
    data_sharing: boolean;
    analytics: boolean;
  };
  display: {
    dark_mode: boolean;
    language: string;
    timezone: string;
  };
}

interface ProfileForm {
  name: string;
  email: string;
  phone_number?: string;
  district?: string;
}

interface PasswordForm {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

const UserSettingsReceptionistPage: React.FC = () => {
  const navigate = useNavigate();

  // Ajout du store
  const { setHotelLogo, setHotelName } = useHotelStore();

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [settings] = useState<UserSettings>({
    notifications: {
      email_notifications: true,
      push_notifications: true,
      booking_alerts: true,
      system_updates: false,
    },
    privacy: {
      profile_visibility: "team",
      data_sharing: false,
      analytics: true,
    },
    display: {
      dark_mode: false,
      language: "fr",
      timezone: "AFRIQUE/Cameroun",
    },
  });
  const [activeTab, setActiveTab] = useState("profile");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<ProfileForm>({
    name: "",
    email: "",
    phone_number: "",
    district: "",
  });
  const [passwordForm, setPasswordForm] = useState<PasswordForm>({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [profileErrors, setProfileErrors] = useState<Partial<ProfileForm>>({});
  const [passwordErrors, setPasswordErrors] = useState<Partial<PasswordForm>>(
    {}
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fetch profile data on mount - MODIFIÉ pour réceptionniste et stocker le logo
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage(
            "Token d'authentification manquant. Veuillez vous reconnecter."
          );
          navigate("/login");
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/auth/receptionist/profile`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || "Erreur lors de la récupération du profil"
          );
        }

        const data = await response.json();
        setUserProfile(data);
        setProfileForm({
          name: data.name,
          email: data.email,
          phone_number: data.phone_number || "",
          district: data.district || "",
        });

        // NOUVEAU: Stocker le logo et le nom de l'hôtel dans le store
        if (data.hotel) {
          setHotelLogo(data.hotel.logo);
          setHotelName(data.hotel.name);
        }

        setErrorMessage(null);
      } catch (error: any) {
        setErrorMessage(
          error.message || "Erreur lors de la récupération du profil"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [navigate, setHotelLogo, setHotelName]); // Ajout des dépendances du store

  // Clear messages after 3 seconds (unchanged)
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        setErrorMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  // Handle profile input change (adapted for new fields)
  const handleProfileInputChange = (
    field: keyof ProfileForm,
    value: string
  ) => {
    setProfileForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (profileErrors[field]) {
      setProfileErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Handle password input change (unchanged)
  const handlePasswordInputChange = (
    field: keyof PasswordForm,
    value: string
  ) => {
    setPasswordForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (passwordErrors[field]) {
      setPasswordErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Validate profile form (adapted for new fields)
  const validateProfileForm = (): boolean => {
    const newErrors: Partial<ProfileForm> = {};
    if (!profileForm.name.trim()) {
      newErrors.name = "Le nom est requis";
    } else if (profileForm.name.trim().length < 2) {
      newErrors.name = "Le nom doit contenir au moins 2 caractères";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!profileForm.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!emailRegex.test(profileForm.email)) {
      newErrors.email = "Format d'email invalide";
    }

    // Optional fields - no validation needed, but can add if required

    setProfileErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate password form (unchanged)
  const validatePasswordForm = (): boolean => {
    const newErrors: Partial<PasswordForm> = {};
    if (!passwordForm.current_password) {
      newErrors.current_password = "Le mot de passe actuel est requis";
    }
    if (!passwordForm.new_password) {
      newErrors.new_password = "Le nouveau mot de passe est requis";
    } else if (passwordForm.new_password.length < 6) {
      newErrors.new_password =
        "Le mot de passe doit contenir au moins 6 caractères";
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      newErrors.confirm_password = "Les mots de passe ne correspondent pas";
    }

    setPasswordErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle profile save (adapted for new fields)
  const handleProfileSave = async () => {
    if (!validateProfileForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage(
          "Token d'authentification manquant. Veuillez vous reconnecter."
        );
        navigate("/login");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/auth/receptionist/profile`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: profileForm.name,
            email: profileForm.email,
            phone_number: profileForm.phone_number || undefined,
            district: profileForm.district || undefined,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la mise à jour du profil"
        );
      }

      const data = await response.json();
      setUserProfile((prev) =>
        prev
          ? {
              ...prev,
              name: profileForm.name,
              email: profileForm.email,
              phone_number: profileForm.phone_number,
              district: profileForm.district,
            }
          : prev
      );
      setEditingProfile(false);
      setSuccessMessage(data.message);
    } catch (error: any) {
      setErrorMessage(
        error.message || "Erreur lors de la mise à jour du profil"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle password save (adapted endpoint)
  const handlePasswordSave = async () => {
    if (!validatePasswordForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage(
          "Token d'authentification manquant. Veuillez vous reconnecter."
        );
        navigate("/login");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/auth/receptionist/change-password`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            current_password: passwordForm.current_password,
            new_password: passwordForm.new_password,
            confirm_password: passwordForm.confirm_password,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors du changement de mot de passe"
        );
      }

      const data = await response.json();
      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
      setSuccessMessage(data.message);
    } catch (error: any) {
      setErrorMessage(
        error.message || "Erreur lors du changement de mot de passe"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format date (unchanged)
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Adjusted container classes for mobile
  const containerClass = settings.display.dark_mode
    ? "w-full min-h-screen p-6 mt-6 overflow-y-auto font-['Laura'] bg-white  "
    : "w-full min-h-screen p-6 mt-6 overflow-y-auto font-['Laura'] bg-white ";

  const textClass = settings.display.dark_mode
    ? "text-gray-100"
    : "text-gray-900";
  const mutedTextClass = settings.display.dark_mode
    ? "text-gray-400"
    : "text-gray-600";
  const borderClass = settings.display.dark_mode
    ? "border-gray-700"
    : "border-gray-200";

  if (isLoading) {
    return (
      <div className="flex justify-center items-center ">
        <Spin size="large" tip="Chargement..." />
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        Erreur: Profil non chargé
      </div>
    );
  }

  return (
    <>
    <div className="p-3">
      <PageTitle>Paramètres</PageTitle>
      <div className={containerClass}>
        {/* Notification adjusted for mobile */}
        {(successMessage || errorMessage) && (
          <div className="fixed top-4 left-4 right-4 z-50 sm:top-4 sm:right-4 sm:left-auto">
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

        <div className={`p-4 sm:p-6 border-b ${borderClass}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Settings className="w-6 h-6 text-purple-800" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Paramètres
              </h1>
            </div>
            {/* Hamburger menu button for mobile */}
            <button
              className="sm:hidden p-2 rounded-lg bg-gray-100 hover:bg-gray-200"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row">
          {/* Mobile menu (hidden on larger screens) */}
          <div
            className={`${
              isMobileMenuOpen ? "block" : "hidden"
            } sm:hidden p-4 bg-gray-50 dark:bg-gray-800 border-b sm:border-r ${borderClass}`}
          >
            <nav className="space-y-2">
              {[
                { id: "profile", label: "Profil", icon: User },
                { id: "security", label: "Sécurité", icon: Shield },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileMenuOpen(false); // Close menu on selection
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left text-base ${
                      activeTab === tab.id
                        ? "bg-purple-100 text-purple-800 border border-purple-200"
                        : settings.display.dark_mode
                        ? "text-gray-300 hover:bg-gray-700"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar for larger screens */}
          <div
            className={`hidden sm:block w-full sm:w-64 p-4 sm:p-6 border-b sm:border-r ${borderClass}`}
          >
            <nav className="space-y-2">
              {[
                { id: "profile", label: "Profil", icon: User },
                { id: "security", label: "Sécurité", icon: Shield },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left text-base ${
                      activeTab === tab.id
                        ? "bg-purple-100 text-purple-800 border border-purple-200"
                        : settings.display.dark_mode
                        ? "text-gray-300 hover:bg-gray-700"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex-1 p-4 sm:p-6">
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
                  <h2
                    className={`text-lg sm:text-xl font-semibold ${textClass}`}
                  >
                    Informations du profil
                  </h2>
                  <button
                    onClick={() =>
                      editingProfile
                        ? handleProfileSave()
                        : setEditingProfile(true)
                    }
                    className={`mt-2 sm:mt-0 flex items-center gap-2 px-4 py-2 text-base bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors min-h-[44px] ${
                      isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                    disabled={isSubmitting}
                  >
                    {isSubmitting && editingProfile ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Sauvegarde...
                      </>
                    ) : (
                      <>
                        {editingProfile ? (
                          <Save className="w-4 h-4" />
                        ) : (
                          <User className="w-4 h-4" />
                        )}
                        {editingProfile ? "Sauvegarder" : "Modifier"}
                      </>
                    )}
                  </button>
                </div>

                <p className={`text-sm ${mutedTextClass}`}>
                  En tant que Réceptionniste, vous gérez les réservations et les
                  opérations quotidiennes de l'hôtel.
                </p>

                <div
                  className={`p-4 sm:p-6 rounded-lg ${
                    settings.display.dark_mode ? "bg-gray-700" : "bg-gray-50"
                  }`}
                >
                  <h3
                    className={`text-base sm:text-lg font-semibold ${textClass} mb-4`}
                  >
                    Informations personnelles
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label
                        className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                      >
                        Nom complet *
                      </label>
                      {editingProfile ? (
                        <>
                          <input
                            type="text"
                            value={profileForm.name}
                            onChange={(e) =>
                              handleProfileInputChange("name", e.target.value)
                            }
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-base min-h-[44px] ${
                              profileErrors.name
                                ? "border-red-500"
                                : settings.display.dark_mode
                                ? "bg-gray-600 border-gray-600 text-white"
                                : "bg-white border-gray-300"
                            }`}
                          />
                          {profileErrors.name && (
                            <p className="mt-1 text-sm text-red-600">
                              {profileErrors.name}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className={textClass}>{userProfile.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                      >
                        Email *
                      </label>
                      {editingProfile ? (
                        <>
                          <input
                            type="email"
                            value={profileForm.email}
                            onChange={(e) =>
                              handleProfileInputChange("email", e.target.value)
                            }
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-base min-h-[44px] ${
                              profileErrors.email
                                ? "border-red-500"
                                : settings.display.dark_mode
                                ? "bg-gray-600 border-gray-600 text-white"
                                : "bg-white border-gray-300"
                            }`}
                          />
                          {profileErrors.email && (
                            <p className="mt-1 text-sm text-red-600">
                              {profileErrors.email}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className={textClass}>{userProfile.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                      >
                        Numéro de téléphone
                      </label>
                      {editingProfile ? (
                        <>
                          <input
                            type="tel"
                            value={profileForm.phone_number || ""}
                            onChange={(e) =>
                              handleProfileInputChange(
                                "phone_number",
                                e.target.value
                              )
                            }
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-base min-h-[44px] ${
                              settings.display.dark_mode
                                ? "bg-gray-600 border-gray-600 text-white"
                                : "bg-white border-gray-300"
                            }`}
                          />
                        </>
                      ) : (
                        <p className={textClass}>
                          {userProfile.phone_number || "Non renseigné"}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                      >
                        Quartier
                      </label>
                      {editingProfile ? (
                        <>
                          <input
                            type="text"
                            value={profileForm.district || ""}
                            onChange={(e) =>
                              handleProfileInputChange(
                                "district",
                                e.target.value
                              )
                            }
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-base min-h-[44px] ${
                              settings.display.dark_mode
                                ? "bg-gray-600 border-gray-600 text-white"
                                : "bg-white border-gray-300"
                            }`}
                          />
                        </>
                      ) : (
                        <p className={textClass}>
                          {userProfile.district || "Non renseigné"}
                        </p>
                      )}
                    </div>

                    {userProfile.salary && (
                      <div>
                        <label
                          className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                        >
                          Salaire
                        </label>
                        <p className={textClass}>{userProfile.salary} F</p>
                        <p className={`text-xs ${mutedTextClass} mt-1`}>
                          Contactez votre administrateur pour toute
                          modification.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className={`p-4 sm:p-6 rounded-lg ${
                    settings.display.dark_mode ? "bg-gray-700" : "bg-gray-50"
                  }`}
                >
                  <h3
                    className={`text-base sm:text-lg font-semibold ${textClass} mb-4`}
                  >
                    Informations du compte
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center gap-3">
                      <User className={`w-5 h-5 ${mutedTextClass}`} />
                      <div>
                        <p className={`text-sm ${mutedTextClass}`}>Statut</p>
                        <p className={`font-medium ${textClass}`}>
                          {userProfile.is_active ? "Actif" : "Inactif"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Calendar className={`w-5 h-5 ${mutedTextClass}`} />
                      <div>
                        <p className={`text-sm ${mutedTextClass}`}>
                          Membre depuis
                        </p>
                        <p className={`font-medium ${textClass}`}>
                          {formatDate(userProfile.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {userProfile.hotel && (
                  <div
                    className={`p-4 sm:p-6 rounded-lg ${
                      settings.display.dark_mode ? "bg-gray-700" : "bg-gray-50"
                    }`}
                  >
                    <h3
                      className={`text-base sm:text-lg font-semibold ${textClass} mb-4`}
                    >
                      Hôtel Associé
                    </h3>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <p className={`text-sm ${mutedTextClass}`}>Nom</p>
                        <p className={`font-medium ${textClass} truncate`}>
                          {userProfile.hotel.name}
                        </p>
                      </div>
                      <div>
                        <p className={`text-sm ${mutedTextClass}`}>Pays</p>
                        <p className={`font-medium ${textClass}`}>
                          {userProfile.hotel.country}
                        </p>
                      </div>
                      <div>
                        <p className={`text-sm ${mutedTextClass}`}>Ville</p>
                        <p className={`font-medium ${textClass}`}>
                          {userProfile.hotel.city}
                        </p>
                      </div>
                      <div>
                        <p className={`text-sm ${mutedTextClass}`}>Adresse</p>
                        <p className={`font-medium ${textClass} truncate`}>
                          {userProfile.hotel.address}
                        </p>
                      </div>
                      <div>
                        <p className={`text-sm ${mutedTextClass}`}>Téléphone</p>
                        <p className={`font-medium ${textClass}`}>
                          {userProfile.hotel.phone}
                        </p>
                      </div>
                      <div>
                        <p className={`text-sm ${mutedTextClass}`}>Étoiles</p>
                        <p className={`font-medium ${textClass}`}>
                          {userProfile.hotel.number_of_stars}
                        </p>
                      </div>
                      {userProfile.hotel.logo && (
                        <div>
                          <p className={`text-sm ${mutedTextClass}`}>Logo</p>
                          <img
                            src={userProfile.hotel.logo}
                            alt="Hotel Logo"
                            className="w-16 h-16 sm:w-24 sm:h-24 object-cover rounded-[50px] mt-2"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {userProfile.admin_name && (
                  <div
                    className={`p-4 sm:p-6 rounded-lg ${
                      settings.display.dark_mode ? "bg-gray-700" : "bg-gray-50"
                    }`}
                  >
                    <h3
                      className={`text-base sm:text-lg font-semibold ${textClass} mb-4`}
                    >
                      Administrateur
                    </h3>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <p className={`text-sm ${mutedTextClass}`}>Nom</p>
                        <p className={`font-medium ${textClass}`}>
                          {userProfile.admin_name}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "security" && (
              <div className="space-y-6">
                <h2 className={`text-lg sm:text-xl font-semibold ${textClass}`}>
                  Sécurité
                </h2>
                <div
                  className={`p-4 sm:p-6 rounded-lg ${
                    settings.display.dark_mode ? "bg-gray-700" : "bg-gray-50"
                  }`}
                >
                  <h3
                    className={`text-base sm:text-lg font-semibold ${textClass} mb-4`}
                  >
                    Changer le mot de passe
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label
                        className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                      >
                        Mot de passe actuel *
                      </label>
                      <input
                        type="password"
                        value={passwordForm.current_password}
                        onChange={(e) =>
                          handlePasswordInputChange(
                            "current_password",
                            e.target.value
                          )
                        }
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-base min-h-[44px] ${
                          passwordErrors.current_password
                            ? "border-red-500"
                            : settings.display.dark_mode
                            ? "bg-gray-600 border-gray-600 text-white"
                            : "bg-white border-gray-300"
                        }`}
                        placeholder="Entrez votre mot de passe actuel"
                      />
                      {passwordErrors.current_password && (
                        <p className="mt-1 text-sm text-red-600">
                          {passwordErrors.current_password}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                      >
                        Nouveau mot de passe *
                      </label>
                      <input
                        type="password"
                        value={passwordForm.new_password}
                        onChange={(e) =>
                          handlePasswordInputChange(
                            "new_password",
                            e.target.value
                          )
                        }
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-base min-h-[44px] ${
                          passwordErrors.new_password
                            ? "border-red-500"
                            : settings.display.dark_mode
                            ? "bg-gray-600 border-gray-600 text-white"
                            : "bg-white border-gray-300"
                        }`}
                        placeholder="Entrez votre nouveau mot de passe"
                      />
                      {passwordErrors.new_password && (
                        <p className="mt-1 text-sm text-red-600">
                          {passwordErrors.new_password}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                      >
                        Confirmer le mot de passe *
                      </label>
                      <input
                        type="password"
                        value={passwordForm.confirm_password}
                        onChange={(e) =>
                          handlePasswordInputChange(
                            "confirm_password",
                            e.target.value
                          )
                        }
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-base min-h-[44px] ${
                          passwordErrors.confirm_password
                            ? "border-red-500"
                            : settings.display.dark_mode
                            ? "bg-gray-600 border-gray-600 text-white"
                            : "bg-white border-gray-300"
                        }`}
                        placeholder="Confirmez votre nouveau mot de passe"
                      />
                      {passwordErrors.confirm_password && (
                        <p className="mt-1 text-sm text-red-600">
                          {passwordErrors.confirm_password}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={handlePasswordSave}
                    className={`mt-4 flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors text-base min-h-[44px] ${
                      isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Mise à jour...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Mettre à jour le mot de passe
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </>
  );
};

export default UserSettingsReceptionistPage;
