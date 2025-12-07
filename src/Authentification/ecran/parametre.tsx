import React, { useState, useEffect } from "react";
import { User, Bell, Shield, Save, Settings, Calendar } from "lucide-react";
import PageTitle from "../../component/PageTitle";
import axios from "axios";
import { Spin } from "antd";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // `${API_BASE_URL}/api/auth/hotel/create`

interface UserProfile {
  id: number;
  name: string;
  email: string;
  created_at: string;
  role: string;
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

interface PasswordForm {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
  },
});

const UserSettingsPage: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile>({
    id: 0,
    name: "",
    email: "",
    created_at: "",
    role: "SuperAdmin",
  });
  const [settings, setSettings] = useState<UserSettings>({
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
      timezone: "Europe/Paris",
    },
  });
  const [activeTab, setActiveTab] = useState("profile");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<UserProfile>(userProfile);
  const [passwordForm, setPasswordForm] = useState<PasswordForm>({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Clear messages after 3 seconds
  const clearMessages = () => {
    setTimeout(() => {
      setSuccessMessage(null);
      setErrorMessage(null);
    }, 3000);
  };

  // Fetch superadmin info on component mount
  useEffect(() => {
    const fetchSuperadminInfo = async () => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/auth/superadmin/info`,
          getAuthHeaders()
        );
        const data = response.data;
        const profile: UserProfile = {
          id: data.id ?? 0,
          name: data.name ?? "",
          email: data.email ?? "",
          created_at: data.created_at ?? "",
          role: "SuperAdmin",
        };
        setUserProfile(profile);
        setProfileForm(profile);
        setSuccessMessage("");
        clearMessages();
        console.log("Fetched superadmin info:", data); // Debug log
      } catch (err: any) {
        setErrorMessage(
          err.response?.data?.error ||
            "Erreur lors du chargement des informations du superadmin"
        );
        clearMessages();
      } finally {
        setLoading(false);
      }
    };
    fetchSuperadminInfo();
  }, []);

  const handleSettingChange = (
    category: keyof UserSettings,
    setting: string,
    value: any
  ) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value,
      },
    }));
  };

  const handleProfileInputChange = (
    field: keyof UserProfile,
    value: string
  ) => {
    setProfileForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handlePasswordInputChange = (
    field: keyof PasswordForm,
    value: string
  ) => {
    setPasswordForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleProfileSave = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const updateData = {
        name: profileForm.name,
        email: profileForm.email,
      };
      const response = await axios.put(
        `${API_BASE_URL}/api/auth/superadmin/update`,
        updateData,
        getAuthHeaders()
      );
      setUserProfile(profileForm);
      setEditingProfile(false);
      setSuccessMessage(
        response.data.message || "Profil mis à jour avec succès"
      );
      clearMessages();
      console.log("Profile updated:", updateData); // Debug log
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.error || "Erreur lors de la mise à jour du profil"
      );
      clearMessages();
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSave = async () => {
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setErrorMessage("Les mots de passe ne correspondent pas");
      clearMessages();
      return;
    }
    setLoading(true);
    setErrorMessage(null);
    try {
      const updateData = {
        name: userProfile.name, // Include name and email to satisfy API requirements
        email: userProfile.email,
        password: passwordForm.new_password,
      };
      const response = await axios.put(
        `${API_BASE_URL}/api/auth/superadmin/update`,
        updateData,
        getAuthHeaders()
      );
      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
      setSuccessMessage(
        response.data.message || "Mot de passe mis à jour avec succès"
      );
      clearMessages();
      console.log("Password updated:", updateData); // Debug log
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.error ||
          "Erreur lors de la mise à jour du mot de passe"
      );
      clearMessages();
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const containerClass = settings.display.dark_mode
    ? "w-full h-screen p-1 overflow-y-auto font-['Laura'] rounded-lg bg-gray-900"
    : "w-full h-screen p-1 overflow-y-auto font-['Laura'] rounded-lg bg-gray-50";

  const cardClass = settings.display.dark_mode
    ? "bg-gray-800 rounded-lg shadow-lg border border-gray-700"
    : "bg-white rounded-lg shadow-lg";

  const textClass = settings.display.dark_mode
    ? "text-gray-100"
    : "text-gray-900";
  const mutedTextClass = settings.display.dark_mode
    ? "text-gray-400"
    : "text-gray-600";
  const borderClass = settings.display.dark_mode
    ? "border-gray-700"
    : "border-gray-200";

  return (
    <>
      <PageTitle>Paramètres</PageTitle>
      <div className={containerClass}>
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
        {loading && (
          <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
            <Spin size="large" tip="Chargement..." />
          </div>
        )}
        {!loading && (
          <div className={cardClass}>
            {/* En-tête */}
            <div className={`p-6 border-b ${borderClass}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Settings className="w-6 h-6 text-purple-800" />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Paramètres
                  </h1>
                </div>
              </div>
            </div>

            <div className="flex">
              {/* Menu latéral */}
              <div className={`w-64 p-6 border-r ${borderClass}`}>
                <nav className="space-y-2">
                  {[
                    { id: "profile", label: "Profil", icon: User },
                    { id: "security", label: "Sécurité", icon: Shield },
                    { id: "notifications", label: "Notifications", icon: Bell },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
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

              {/* Contenu principal */}
              <div className="flex-1 p-6">
                {/* Onglet Profil */}
                {activeTab === "profile" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className={`text-xl font-semibold ${textClass}`}>
                        Informations du profil
                      </h2>
                      <button
                        onClick={() =>
                          editingProfile
                            ? handleProfileSave()
                            : setEditingProfile(true)
                        }
                        className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                      >
                        {editingProfile ? (
                          <Save className="w-4 h-4" />
                        ) : (
                          <User className="w-4 h-4" />
                        )}
                        {editingProfile ? "Sauvegarder" : "Modifier"}
                      </button>
                    </div>

                    {/* Texte statique */}
                    <p className={`text-sm ${mutedTextClass}`}>
                      En tant que SuperAdmin, vous êtes le responsable principal
                      de cette application de gestion hôtelière, supervisant
                      toutes les opérations et configurations du système.
                    </p>

                    {/* Informations personnelles */}
                    <div
                      className={`p-6 rounded-lg ${
                        settings.display.dark_mode
                          ? "bg-gray-700"
                          : "bg-gray-50"
                      }`}
                    >
                      <h3 className={`text-lg font-semibold ${textClass} mb-4`}>
                        Informations personnelles
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label
                            className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                          >
                            Nom complet
                          </label>
                          {editingProfile ? (
                            <input
                              type="text"
                              value={profileForm.name}
                              onChange={(e) =>
                                handleProfileInputChange("name", e.target.value)
                              }
                              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                                settings.display.dark_mode
                                  ? "bg-gray-600 border-gray-600 text-white"
                                  : "bg-white border-gray-300"
                              }`}
                            />
                          ) : (
                            <p className={textClass}>{userProfile.name}</p>
                          )}
                        </div>

                        <div>
                          <label
                            className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                          >
                            Email
                          </label>
                          {editingProfile ? (
                            <input
                              type="email"
                              value={profileForm.email}
                              onChange={(e) =>
                                handleProfileInputChange(
                                  "email",
                                  e.target.value
                                )
                              }
                              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                                settings.display.dark_mode
                                  ? "bg-gray-600 border-gray-600 text-white"
                                  : "bg-white border-gray-300"
                              }`}
                            />
                          ) : (
                            <p className={textClass}>{userProfile.email}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Informations du compte */}
                    <div
                      className={`p-6 rounded-lg ${
                        settings.display.dark_mode
                          ? "bg-gray-700"
                          : "bg-gray-50"
                      }`}
                    >
                      <h3 className={`text-lg font-semibold ${textClass} mb-4`}>
                        Informations du compte
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3">
                          <User className={`w-5 h-5 ${mutedTextClass}`} />
                          <div>
                            <p className={`text-sm ${mutedTextClass}`}>Rôle</p>
                            <p className={`font-medium ${textClass}`}>
                              {userProfile.role}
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
                  </div>
                )}

                {/* Onglet Sécurité */}
                {activeTab === "security" && (
                  <div className="space-y-6">
                    <h2 className={`text-xl font-semibold ${textClass}`}>
                      Sécurité
                    </h2>
                    <div
                      className={`p-6 rounded-lg ${
                        settings.display.dark_mode
                          ? "bg-gray-700"
                          : "bg-gray-50"
                      }`}
                    >
                      <h3 className={`text-lg font-semibold ${textClass} mb-4`}>
                        Changer le mot de passe
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label
                            className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                          >
                            Mot de passe actuel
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
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                              settings.display.dark_mode
                                ? "bg-gray-600 border-gray-600 text-white"
                                : "bg-white border-gray-300"
                            }`}
                            placeholder="Entrez votre mot de passe actuel"
                          />
                        </div>
                        <div>
                          <label
                            className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                          >
                            Nouveau mot de passe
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
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                              settings.display.dark_mode
                                ? "bg-gray-600 border-gray-600 text-white"
                                : "bg-white border-gray-300"
                            }`}
                            placeholder="Entrez votre nouveau mot de passe"
                          />
                        </div>
                        <div>
                          <label
                            className={`block text-sm font-medium ${mutedTextClass} mb-1`}
                          >
                            Confirmer le mot de passe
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
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                              settings.display.dark_mode
                                ? "bg-gray-600 border-gray-600 text-white"
                                : "bg-white border-gray-300"
                            }`}
                            placeholder="Confirmez votre nouveau mot de passe"
                          />
                        </div>
                      </div>
                      <button
                        onClick={handlePasswordSave}
                        className="mt-4 flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        Mettre à jour le mot de passe
                      </button>
                    </div>
                  </div>
                )}

                {/* Onglet Notifications */}
                {activeTab === "notifications" && (
                  <div className="space-y-6">
                    <h2 className={`text-xl font-semibold ${textClass}`}>
                      Notifications
                    </h2>
                    <div
                      className={`p-6 rounded-lg ${
                        settings.display.dark_mode
                          ? "bg-gray-700"
                          : "bg-gray-50"
                      }`}
                    >
                      <h3 className={`text-lg font-semibold ${textClass} mb-4`}>
                        Préférences de notification
                      </h3>
                      <div className="space-y-4">
                        {[
                          {
                            label: "Notifications par email",
                            key: "email_notifications",
                          },
                          {
                            label: "Alertes de réservation",
                            key: "booking_alerts",
                          },
                        ].map((item) => (
                          <div
                            key={item.key}
                            className="flex items-center justify-between"
                          >
                            <span className={textClass}>{item.label}</span>
                            <input
                              type="checkbox"
                              checked={
                                settings.notifications[
                                  item.key as keyof UserSettings["notifications"]
                                ]
                              }
                              onChange={(e) =>
                                handleSettingChange(
                                  "notifications",
                                  item.key,
                                  e.target.checked
                                )
                              }
                              className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default UserSettingsPage;
