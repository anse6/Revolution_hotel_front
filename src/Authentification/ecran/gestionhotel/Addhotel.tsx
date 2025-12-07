import React, { useState } from "react";
import { Upload, Star, Save, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import PageTitle from "../../../component/PageTitle";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // `${API_BASE_URL}/api/auth/hotel/create`

interface HotelFormData {
  hotel_name: string;
  logo: File | null;
  description: string;
  country: string;
  city: string;
  website: string;
  address: string;
  phone: string;
  number_of_stars: number;
  admin_name: string;
  admin_email: string;
  admin_password: string;
}

interface HotelFormErrors {
  hotel_name?: string;
  logo?: string;
  description?: string;
  country?: string;
  city?: string;
  website?: string;
  address?: string;
  phone?: string;
  number_of_stars?: string;
  admin_name?: string;
  admin_email?: string;
  admin_password?: string;
}

const CreateHotelForm: React.FC = () => {
  const [formData, setFormData] = useState<HotelFormData>({
    hotel_name: "",
    logo: null,
    description: "",
    country: "",
    city: "",
    website: "",
    address: "",
    phone: "",
    number_of_stars: 1,
    admin_name: "",
    admin_email: "",
    admin_password: "",
  });

  const [errors, setErrors] = useState<HotelFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>("");

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "number_of_stars" ? parseInt(value) || 0 : value,
    }));

    // Effacer l'erreur du champ modifié
    if (errors[name as keyof HotelFormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;

    // Supprimer tous les caractères non numériques sauf le +
    value = value.replace(/[^\d+]/g, "");

    // Si l'utilisateur tape sans +237, l'ajouter automatiquement
    if (value && !value.startsWith("+237")) {
      if (value.startsWith("237")) {
        value = "+" + value;
      } else if (value.startsWith("+")) {
        // eslint-disable-next-line no-self-assign
        value = value;
      } else {
        value = "+237" + value;
      }
    }

    // Limiter à +237 + 9 chiffres
    if (value.startsWith("+237")) {
      const phoneNumber = value.substring(4);
      if (phoneNumber.length > 9) {
        value = "+237" + phoneNumber.substring(0, 9);
      }
    }

    setFormData((prev) => ({ ...prev, phone: value }));

    // Effacer l'erreur du champ modifié
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Vérifier le type de fichier
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          logo: "Veuillez sélectionner un fichier image valide",
        }));
        return;
      }

      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          logo: "La taille du fichier ne doit pas dépasser 5MB",
        }));
        return;
      }

      setFormData((prev) => ({ ...prev, logo: file }));

      // Créer un aperçu
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Effacer l'erreur
      if (errors.logo) {
        setErrors((prev) => ({ ...prev, logo: undefined }));
      }
    }
  };

  const validateForm = (): boolean => {
    const newErrors: HotelFormErrors = {};

    if (!formData.hotel_name.trim())
      newErrors.hotel_name = "Le nom de l'hôtel est requis";
    if (!formData.description.trim())
      newErrors.description = "La description est requise";
    if (!formData.country.trim()) newErrors.country = "Le pays est requis";
    if (!formData.city.trim()) newErrors.city = "La ville est requise";
    if (!formData.address.trim()) newErrors.address = "L'adresse est requise";
    if (!formData.phone.trim()) newErrors.phone = "Le téléphone est requis";
    if (!formData.admin_name.trim())
      newErrors.admin_name = "Le nom de l'administrateur est requis";
    if (!formData.admin_email.trim())
      newErrors.admin_email = "L'email de l'administrateur est requis";
    if (!formData.admin_password.trim())
      newErrors.admin_password =
        "Le mot de passe de l'administrateur est requis";

    // Validation du téléphone camerounais (+237 + 9 chiffres)
    if (formData.phone) {
      const phoneRegex = /^\+237\d{9}$/;
      if (!phoneRegex.test(formData.phone)) {
        newErrors.phone =
          "Le numéro doit être au format +237XXXXXXXXX (9 chiffres après 237)";
      }
    }

    // Validation de l'email
    if (formData.admin_email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.admin_email)) {
        newErrors.admin_email = "Veuillez entrer un email valide";
      }
    }

    // Validation du site web
    if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
      newErrors.website =
        "L'URL du site web doit commencer par http:// ou https://";
    }

    // Validation du mot de passe
    if (formData.admin_password && formData.admin_password.length < 6) {
      newErrors.admin_password =
        "Le mot de passe doit contenir au moins 6 caractères";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Récupérer le token d'accès depuis sessionStorage
      const accessToken = sessionStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Token d'accès non trouvé. Veuillez vous reconnecter.");
      }

      // Créer FormData pour l'envoi multipart
      const formDataToSend = new FormData();
      formDataToSend.append("hotel_name", formData.hotel_name);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("country", formData.country);
      formDataToSend.append("city", formData.city);
      formDataToSend.append("address", formData.address);
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append(
        "number_of_stars",
        formData.number_of_stars.toString()
      );
      formDataToSend.append("admin_name", formData.admin_name);
      formDataToSend.append("admin_email", formData.admin_email);
      formDataToSend.append("admin_password", formData.admin_password);

      if (formData.website) {
        formDataToSend.append("website", formData.website);
      }

      if (formData.logo) {
        formDataToSend.append("logo", formData.logo);
      }

      // Appel API
      const response = await fetch(`${API_BASE_URL}/api/auth/hotel/create`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formDataToSend,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || `Erreur HTTP: ${response.status}`
        );
      }

      const responseData = await response.json();

      navigate("/staff/dashboard/hotel");
      console.log("Réponse du serveur:", responseData);

      // Réinitialiser le formulaire
      setFormData({
        hotel_name: "",
        logo: null,
        description: "",
        country: "",
        city: "",
        website: "",
        address: "",
        phone: "",
        number_of_stars: 1,
        admin_name: "",
        admin_email: "",
        admin_password: "",
      });
      setLogoPreview("");
    } catch (error) {
      console.error("Erreur lors de la création de l'hôtel:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Erreur lors de la création de l'hôtel"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStarRating = () => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() =>
              setFormData((prev) => ({ ...prev, number_of_stars: star }))
            }
            className={`text-2xl transition-colors ${
              star <= formData.number_of_stars
                ? "text-yellow-400 hover:text-yellow-500"
                : "text-gray-300 hover:text-yellow-300"
            }`}
          >
            <Star
              className={`w-6 h-6 ${
                star <= formData.number_of_stars ? "fill-current" : ""
              }`}
            />
          </button>
        ))}
        <span className="ml-2 text-sm text-gray-600">
          {formData.number_of_stars} étoile
          {formData.number_of_stars > 1 ? "s" : ""}
        </span>
      </div>
    );
  };

  const navigate = useNavigate();

  // Composant drapeau Cameroun en SVG
  const CameroonFlag = () => (
    <svg width="24" height="16" viewBox="0 0 24 16" className="rounded-sm">
      <rect width="8" height="16" fill="#00A651" />
      <rect x="8" width="8" height="16" fill="#FF0000" />
      <rect x="16" width="8" height="16" fill="#FFE900" />
      <polygon
        points="12,4 13.2,7.2 16.8,7.2 14,9.6 15.2,12.8 12,10.4 8.8,12.8 10,9.6 7.2,7.2 10.8,7.2"
        fill="#FFE900"
      />
    </svg>
  );

  // Options pour les pays d'Afrique (5 exemples)
  const africanCountries = [
    { value: "Cameroon", label: "Cameroun" },
    { value: "Nigeria", label: "Nigeria" },
    { value: "South Africa", label: "Afrique du Sud" },
    { value: "Kenya", label: "Kenya" },
    { value: "Egypt", label: "Égypte" },
  ];

  // Options pour les villes du Cameroun (5 exemples)
  const cameroonCities = [
    { value: "Douala", label: "Douala" },
    { value: "Yaoundé", label: "Yaoundé" },
    { value: "Garoua", label: "Garoua" },
    { value: "Bamenda", label: "Bamenda" },
    { value: "Bafoussam", label: "Bafoussam" },
  ];

  return (
    <>
      <PageTitle>Gestion des hôtels</PageTitle>
      <div className="min-h-screen bg-white py-2">
        <div className="w-full mx-auto sm:px-2 pb-15 lg:px-8">
          {/* En-tête */}
          <div className="mb-8">
            <Link
              to="/staff/dashboard/hotel"
              className="flex items-center gap-2 text-purple-800 hover:text-purple-900 mb-4"
            >
              <div className="text-sm text-purple-700 mb-3">
                Hôtels &gt; Nouvel hôtel
              </div>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">
              Créer un nouvel hôtel
            </h1>
            <p className="text-gray-600 mt-2">
              Remplissez les informations ci-dessous pour ajouter un nouvel
              hôtel
            </p>
          </div>

          {/* Formulaire */}
          <div className="bg-white rounded-lg py-2 ">
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Nom de l'hôtel */}
                <div className="lg:col-span-2">
                  <label
                    htmlFor="hotel_name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Nom de l'hôtel *
                  </label>
                  <input
                    type="text"
                    id="hotel_name"
                    name="hotel_name"
                    value={formData.hotel_name}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none ${
                      errors.hotel_name ? "border-red-500" : "border-purple-800"
                    }`}
                    placeholder="Ex: Hôtel Royal Palace"
                  />
                  {errors.hotel_name && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.hotel_name}
                    </p>
                  )}
                </div>

                {/* Logo */}
                <div className="lg:col-span-2">
                  <label
                    htmlFor="logo"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Logo de l'hôtel
                  </label>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <input
                          type="file"
                          id="logo"
                          name="logo"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                        <label
                          htmlFor="logo"
                          className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg cursor-pointer hover:border-purple-800 focus:border-purple-800 bg-white flex items-center justify-center gap-2 transition-colors ${
                            errors.logo ? "border-red-500" : "border-purple-800"
                          }`}
                        >
                          <Upload className="w-5 h-5 text-purple-800" />
                          <span className="text-purple-800">
                            {formData.logo
                              ? formData.logo.name
                              : "Choisir un fichier image"}
                          </span>
                        </label>
                      </div>
                      {errors.logo && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.logo}
                        </p>
                      )}
                      <p className="text-gray-500 text-xs mt-1">
                        Formats acceptés: JPG, PNG, GIF, WEBP (max 5MB)
                      </p>
                    </div>
                    {logoPreview && (
                      <div className="w-20 h-20 border-3 border-purple-800 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center">
                        <img
                          src={logoPreview}
                          alt="Aperçu logo"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="lg:col-span-2">
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Description *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none resize-none ${
                      errors.description
                        ? "border-red-500"
                        : "border-purple-800"
                    }`}
                    placeholder="Décrivez l'hôtel, ses services et caractéristiques principales..."
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.description}
                    </p>
                  )}
                </div>

                {/* Pays */}
                <div>
                  <label
                    htmlFor="country"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Pays *
                  </label>
                  <select
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none ${
                      errors.country ? "border-red-500" : "border-purple-800"
                    }`}
                  >
                    <option value="">Sélectionnez un pays</option>
                    {africanCountries.map((country) => (
                      <option key={country.value} value={country.value}>
                        {country.label}
                      </option>
                    ))}
                  </select>
                  {errors.country && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.country}
                    </p>
                  )}
                </div>

                {/* Ville */}
                <div>
                  <label
                    htmlFor="city"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Ville *
                  </label>
                  <select
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none ${
                      errors.city ? "border-red-500" : "border-purple-800"
                    }`}
                  >
                    <option value="">Sélectionnez une ville</option>
                    {cameroonCities.map((city) => (
                      <option key={city.value} value={city.value}>
                        {city.label}
                      </option>
                    ))}
                  </select>
                  {errors.city && (
                    <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                  )}
                </div>

                {/* Adresse */}
                <div className="lg:col-span-2">
                  <label
                    htmlFor="address"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Adresse complète *
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none ${
                      errors.address ? "border-red-500" : "border-purple-800"
                    }`}
                    placeholder="Ex: Bonapriso, Rue des Palmiers"
                  />
                  {errors.address && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.address}
                    </p>
                  )}
                </div>

                {/* Téléphone avec drapeau Cameroun */}
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Téléphone *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CameroonFlag />
                      <span className="ml-2 text-gray-600 font-medium">
                        +237
                      </span>
                    </div>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      className={`w-full pl-20 pr-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none ${
                        errors.phone ? "border-red-500" : "border-purple-800"
                      }`}
                      placeholder="695683485"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                  )}
                  <p className="text-gray-500 text-xs mt-1">
                    Format: +237 suivi de 9 chiffres
                  </p>
                </div>

                {/* Site web */}
                <div>
                  <label
                    htmlFor="website"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Site web
                  </label>
                  <input
                    type="url"
                    id="website"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none ${
                      errors.website ? "border-red-500" : "border-purple-800"
                    }`}
                    placeholder="https://example.com"
                  />
                  {errors.website && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.website}
                    </p>
                  )}
                </div>

                {/* Nombre d'étoiles */}
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre d'étoiles *
                  </label>
                  {renderStarRating()}
                </div>

                {/* Section Administrateur */}
                <div className="lg:col-span-2">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200 pb-2">
                    Informations de l'administrateur
                  </h3>
                </div>

                {/* Nom de l'administrateur */}
                <div>
                  <label
                    htmlFor="admin_name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Nom de l'administrateur *
                  </label>
                  <input
                    type="text"
                    id="admin_name"
                    name="admin_name"
                    value={formData.admin_name}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none ${
                      errors.admin_name ? "border-red-500" : "border-purple-800"
                    }`}
                    placeholder="Ex: John Doe"
                  />
                  {errors.admin_name && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.admin_name}
                    </p>
                  )}
                </div>

                {/* Email de l'administrateur */}
                <div>
                  <label
                    htmlFor="admin_email"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Email de l'administrateur *
                  </label>
                  <input
                    type="email"
                    id="admin_email"
                    name="admin_email"
                    value={formData.admin_email}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none ${
                      errors.admin_email
                        ? "border-red-500"
                        : "border-purple-800"
                    }`}
                    placeholder="admin@example.com"
                  />
                  {errors.admin_email && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.admin_email}
                    </p>
                  )}
                </div>

                {/* Mot de passe de l'administrateur */}
                <div className="lg:col-span-2">
                  <label
                    htmlFor="admin_password"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Mot de passe de l'administrateur *
                  </label>
                  <input
                    type="password"
                    id="admin_password"
                    name="admin_password"
                    value={formData.admin_password}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-3 border-purple-800 rounded-lg focus:border-purple-800 hover:border-purple-800 focus:outline-none ${
                      errors.admin_password
                        ? "border-red-500"
                        : "border-purple-800"
                    }`}
                    placeholder="Mot de passe (minimum 6 caractères)"
                  />
                  {errors.admin_password && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.admin_password}
                    </p>
                  )}
                  <p className="text-gray-500 text-xs mt-1">
                    Le mot de passe doit contenir au moins 6 caractères
                  </p>
                </div>
              </div>

              {/* Boutons d'action */}
              <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  className="px-6 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Création en cours...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Créer l'hôtel
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateHotelForm;
