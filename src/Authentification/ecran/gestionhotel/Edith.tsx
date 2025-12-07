import React, { useState, useEffect } from "react";
import { Upload, Star, Save, } from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import PageTitle from "../../../component/PageTitle";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ──────────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────────
interface HotelFormData {
  name: string;
  logo: File | null;
  description: string;
  country: string;
  city: string;
  website: string;
  address: string;
  phone: string;
  number_of_stars: number;
}

interface FormErrors {
  name?: string;
  logo?: string;
  description?: string;
  country?: string;
  city?: string;
  website?: string;
  address?: string;
  phone?: string;
  number_of_stars?: string;
}

// ──────────────────────────────────────────────────────────────
// Composant
// ──────────────────────────────────────────────────────────────
const EdithHotelForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<HotelFormData>({
    name: "",
    logo: null,
    description: "",
    country: "",
    city: "",
    website: "",
    address: "",
    phone: "",
    number_of_stars: 1,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string>("");

  // ────── Utilitaire d’URL d’image ──────
  const getImageUrl = (logoPath: string) => {
    if (!logoPath) return "https://via.placeholder.com/150?text=H";
    if (logoPath.startsWith("http://") || logoPath.startsWith("https://"))
      return logoPath;

    const baseUrl = API_BASE_URL.endsWith("/")
      ? API_BASE_URL.slice(0, -1)
      : API_BASE_URL;
    const path = logoPath.startsWith("/") ? logoPath : `/${logoPath}`;
    return `${baseUrl}${path}`;
  };

  // ────── Chargement des données de l’hôtel ──────
  useEffect(() => {
    const fetchHotel = async () => {
      if (!id) return;

      try {
        setIsLoading(true);
        setFetchError("");

        const accessToken = sessionStorage.getItem("access_token");
        if (!accessToken) throw new Error("Token d'accès manquant");

        const response = await fetch(`${API_BASE_URL}/api/auth/hotel/${id}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err.message || `Erreur ${response.status}`);
        }

        const data = await response.json();

        setFormData({
          name: data.name || "",
          description: data.description || "",
          country: data.country || "",
          city: data.city || "",
          website: data.website || "",
          address: data.address || "",
          phone: data.phone || "",
          number_of_stars: data.number_of_stars || 1,
          logo: null,
        });

        if (data.logo) {
          setLogoPreview(getImageUrl(data.logo));
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erreur inconnue";
        setFetchError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHotel();
  }, [id]);

  // ────── Gestion des champs ──────
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "number_of_stars" ? Number(value) || 1 : value,
    }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^\d+]/g, "");

    if (value && !value.startsWith("+237")) {
      if (value.startsWith("237")) value = "+" + value;
      else if (!value.startsWith("+")) value = "+237" + value;
    }

    if (value.startsWith("+237")) {
      const nums = value.slice(4);
      if (nums.length > 9) value = "+237" + nums.slice(0, 9);
    }

    setFormData((prev) => ({ ...prev, phone: value }));
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        logo: "Veuillez sélectionner une image valide",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        logo: "Le fichier ne doit pas dépasser 5 Mo",
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, logo: file }));
    setErrors((prev) => ({ ...prev, logo: undefined }));

    const reader = new FileReader();
    reader.onload = (ev) => setLogoPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  // ────── Validation ──────
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) newErrors.name = "Le nom de l'hôtel est requis";
    if (!formData.description.trim())
      newErrors.description = "La description est requise";
    if (!formData.country.trim()) newErrors.country = "Le pays est requis";
    if (!formData.city.trim()) newErrors.city = "La ville est requise";
    if (!formData.address.trim()) newErrors.address = "L'adresse est requise";
    if (!formData.phone.trim()) newErrors.phone = "Le téléphone est requis";

    if (formData.phone && !/^\+237\d{9}$/.test(formData.phone)) {
      newErrors.phone = "Format : +237 suivi de 9 chiffres";
    }

    if (formData.website && !/^https?:\/\//i.test(formData.website)) {
      newErrors.website = "L'URL doit commencer par http:// ou https://";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ────── Soumission ──────
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) throw new Error("Token manquant");

      const form = new FormData();
      form.append("name", formData.name);
      form.append("description", formData.description);
      form.append("country", formData.country);
      form.append("city", formData.city);
      form.append("website", formData.website);
      form.append("address", formData.address);
      form.append("phone", formData.phone);
      form.append("number_of_stars", formData.number_of_stars.toString());
      if (formData.logo) form.append("logo", formData.logo);

      const res = await fetch(`${API_BASE_URL}/api/auth/hotel/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Erreur lors de la modification");
      }

      navigate("/staff/dashboard/hotel");
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ────── UI : étoiles ──────
  const renderStars = () => (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => setFormData((p) => ({ ...p, number_of_stars: n }))}
          className={`transition-colors ${
            n <= formData.number_of_stars ? "text-yellow-500" : "text-gray-300"
          }`}
        >
          <Star
            className={`w-8 h-8 ${
              n <= formData.number_of_stars ? "fill-current" : ""
            }`}
          />
        </button>
      ))}
      <span className="ml-3 text-gray-700 font-medium">
        {formData.number_of_stars} étoile
        {formData.number_of_stars > 1 ? "s" : ""}
      </span>
    </div>
  );

  const CameroonFlag = () => (
    <svg width="28" height="20" viewBox="0 0 28 20" className="rounded">
      <rect width="9.33" height="20" fill="#007A3D" />
      <rect x="9.33" width="9.33" height="20" fill="#CE1126" />
      <rect x="18.66" width="9.34" height="20" fill="#FCD116" />
      <polygon
        points="14,5 15.5,8.5 19.5,8.5 16.5,11 18,14.5 14,12 10,14.5 11.5,11 8.5,8.5 12.5,8.5"
        fill="#FCD116"
      />
    </svg>
  );

  // ────── Rendu ──────
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de l'hôtel...</p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center text-red-600">
          <p className="text-lg font-medium">{fetchError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageTitle>Modifier un hôtel</PageTitle>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4">
          <Link
            to="/staff/dashboard/hotel"
            className="text-purple-600 hover:underline"
          >
            ← Retour à la liste
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 mt-6">
            Modifier l'hôtel
          </h1>

          <div className="mt-8 bg-white rounded-2xl shadow-xl p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Nom */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom de l'hôtel *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-purple-600 ${
                    errors.name ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Hôtel Royal Palace"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>

              {/* Logo */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Logo de l'hôtel
                </label>
                <div className="flex items-start gap-6">
                  <div className="flex-1">
                    <input
                      type="file"
                      id="logo"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="logo"
                      className={`block w-full px-5 py-4 border-2 border-dashed rounded-lg cursor-pointer text-center transition ${
                        errors.logo
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300 hover:border-purple-500"
                      }`}
                    >
                      <Upload className="w-8 h-8 mx-auto text-purple-600 mb-2" />
                      <span className="block text-purple-700">
                        {formData.logo
                          ? formData.logo.name
                          : "Cliquer pour choisir une image"}
                      </span>
                      <span className="text-xs text-gray-500">
                        Max 5 Mo – JPG, PNG, WebP
                      </span>
                    </label>
                    {errors.logo && (
                      <p className="text-red-500 text-sm mt-2">{errors.logo}</p>
                    )}
                  </div>

                  {logoPreview && (
                    <img
                      src={logoPreview}
                      alt="Aperçu du logo"
                      className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200"
                    />
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  rows={5}
                  value={formData.description}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-purple-600 ${
                    errors.description ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Décrivez votre hôtel..."
                />
                {errors.description && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Pays & Ville */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pays *
                </label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-purple-600 ${
                    errors.country ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Cameroun"
                />
                {errors.country && (
                  <p className="text-red-500 text-sm mt-1">{errors.country}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ville *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-purple-600 ${
                    errors.city ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Douala"
                />
                {errors.city && (
                  <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                )}
              </div>

              {/* Adresse */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Adresse complète *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-purple-600 ${
                    errors.address ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Bonapriso, Rue des Cocotiers..."
                />
                {errors.address && (
                  <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                )}
              </div>

              {/* Téléphone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Téléphone *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center gap-2">
                    <CameroonFlag />
                    <span className="text-gray-600">+237</span>
                  </div>
                  <input
                    type="tel"
                    value={formData.phone.replace("+237", "")}
                    onChange={handlePhoneChange}
                    className={`w-full pl-24 pr-4 py-3 rounded-lg border-2 focus:outline-none focus:border-purple-600 ${
                      errors.phone ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="695 683 485"
                  />
                </div>
                {errors.phone && (
                  <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                )}
              </div>

              {/* Site web */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site web
                </label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-purple-600 ${
                    errors.website ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="https://www.example.com"
                />
                {errors.website && (
                  <p className="text-red-500 text-sm mt-1">{errors.website}</p>
                )}
              </div>

              {/* Étoiles */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Nombre d'étoiles *
                </label>
                {renderStars()}
              </div>
            </div>

            {/* Boutons */}
            <div className="flex justify-end gap-4 mt-10 pt-8 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate("/staff/dashboard/hotel")}
                className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-60 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Enregistrer les modifications
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EdithHotelForm;
