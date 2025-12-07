import React, { useState, useEffect } from "react";
import { Upload, X, Save, Camera, ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Spin } from "antd"; // ✅ Import ajouté pour le composant Spin d'Ant Design
import PageTitle from "../../../../component/PageTitle";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface PartyHallFormData {
  name: string;
  hall_type: string;
  price_per_day: number;
  capacity: number;
  description: string;
  status: string;
  amenities: string[];
}

interface FormErrors {
  name?: string;
  hall_type?: string;
  price_per_day?: string;
  capacity?: string;
  description?: string;
}

const EditPartyHallForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<PartyHallFormData>({
    name: "",
    hall_type: "",
    price_per_day: 0,
    capacity: 1,
    description: "",
    status: "Disponible",
    amenities: [],
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true); // ✅ État de chargement ajouté pour le fetch initial des données de la salle
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const hallTypes = [
    "Banquet",
    "Conférence",
    "Réception",
    "Théâtre",
    "Multifonction",
  ];
  const hallStatuses = [
    "Disponible",
    "Réservée",
    "En préparation",
    "En maintenance",
  ];
  const availableAmenities = [
    "WiFi gratuit",
    "Climatisation",
    "Projecteur",
    "Système audio",
    "Éclairage personnalisé",
    "Scène",
    "Piste de danse",
    "Parking privé",
    "Service traiteur",
    "Décoration personnalisée",
  ];

  // Fetch party hall data on mount
  useEffect(() => {
    const fetchPartyHall = async () => {
      try {
        setLoading(true); // ✅ Activation du chargement au début du fetch
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage(
            "Token d'authentification manquant. Veuillez vous reconnecter."
          );
          navigate("/login");
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/party_halls/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error ||
              "Erreur lors de la récupération de la salle de fête"
          );
        }

        const hall = await response.json();
        setFormData({
          name: hall.name || "",
          hall_type: hall.hall_type || "",
          price_per_day: hall.price_per_day || 0,
          capacity: hall.capacity || 1,
          description: hall.description || "",
          status: hall.status || "Disponible",
          amenities: hall.amenities || [],
        });
        setExistingImages(hall.images || []);
        setImagePreviews(hall.images || []);
      } catch (error: any) {
        setErrorMessage(
          error.message || "Erreur lors de la récupération de la salle de fête"
        );
      } finally {
        setLoading(false); // ✅ Désactivation du chargement après le fetch (succès ou erreur)
      }
    };

    fetchPartyHall();
  }, [id, navigate]);

  // Auto-hide messages after 5 seconds
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage("");
        setErrorMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleAmenityChange = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles: File[] = [];
    const validPreviews: string[] = [];

    files.forEach((file) => {
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        setErrorMessage(
          `Le fichier ${file.name} est trop volumineux. La taille maximale est de 5MB.`
        );
        return;
      }

      const allowedTypes = ["image/png", "image/jpg", "image/jpeg"];
      if (!allowedTypes.includes(file.type)) {
        setErrorMessage(
          `Format non supporté pour ${file.name}. Utilisez PNG, JPG ou JPEG.`
        );
        return;
      }

      validFiles.push(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        validPreviews.push(reader.result as string);
        if (validPreviews.length === validFiles.length) {
          setImagePreviews((prev) => [...prev, ...validPreviews]);
          setSelectedImages((prev) => [...prev, ...validFiles]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = async (index: number) => {
    const imageToRemove = imagePreviews[index];
    if (imageToRemove.startsWith("data:")) {
      const fileIndex = imagePreviews
        .slice(0, index)
        .filter((img) => img.startsWith("data:")).length;
      setSelectedImages((prev) => prev.filter((_, i) => i !== fileIndex));
    } else {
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
          `${API_BASE_URL}/api/party_halls/${id}/remove-image`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ image_url: imageToRemove }),
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || "Erreur lors de la suppression de l'image"
          );
        }

        setExistingImages((prev) =>
          prev.filter((img) => img !== imageToRemove)
        );
      } catch (error: any) {
        setErrorMessage(
          `Erreur lors de la suppression de l'image: ${error.message}`
        );
        return;
      }
    }
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = "Le nom est requis";
    if (!formData.hall_type)
      newErrors.hall_type = "Le type de salle est requis";
    if (formData.price_per_day <= 0)
      newErrors.price_per_day = "Le prix doit être supérieur à 0";
    if (formData.capacity <= 0)
      newErrors.capacity = "La capacité doit être supérieure à 0";
    if (!formData.description.trim())
      newErrors.description = "La description est requise";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage(
          "Token d'authentification manquant. Veuillez vous reconnecter."
        );
        navigate("/login");
        setIsSubmitting(false);
        return;
      }

      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("hall_type", formData.hall_type);
      formDataToSend.append("price_per_day", formData.price_per_day.toString());
      formDataToSend.append("capacity", formData.capacity.toString());
      formDataToSend.append("description", formData.description);
      formDataToSend.append("status", formData.status);
      formDataToSend.append("amenities", JSON.stringify(formData.amenities));

      // ✅ AJOUT : Nettoyage des URLs existantes pour matcher le format backend (relatif)
      const cleanedExistingImages = existingImages.map((img) => {
        try {
          const url = new URL(img.startsWith('http') ? img : `${window.location.origin}${img}`);
          // Extraire le pathname et remplacer /static par static (sans leading /)
          let relative = url.pathname.replace(/^\/static/, 'static');
          // Nettoyer si leading / persiste
          if (relative.startsWith('/')) {
            relative = relative.slice(1);
          }
          return relative;
        } catch {
          // Fallback si déjà relatif ou invalide
          return img.startsWith('static/') ? img : img.replace(/.*\/static\//, 'static/');
        }
      });
      formDataToSend.append("existing_images", JSON.stringify(cleanedExistingImages));

      selectedImages.forEach((image) => formDataToSend.append("images", image));

      const response = await fetch(`${API_BASE_URL}/api/party_halls/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      const result = await response.json();
      if (response.ok) {
        setSuccessMessage(
          "Salle de fête mise à jour avec succès ! Redirection en cours..."
        );
        setTimeout(() => navigate("/admin/dashboard/eventparty"), 2000);
      } else {
        throw new Error(
          result.error || "Erreur lors de la mise à jour de la salle de fête"
        );
      }
    } catch (error: any) {
      setErrorMessage(`Erreur: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/admin/dashboard/eventparty");
  };

  if (loading) {
    // ✅ Affichage du chargement pendant le fetch initial des données de la salle de fête
    return (
      <div className="min-h-screen  flex items-center justify-center">
        <Spin
          size="large"
          
        />
      </div>
    );
  }

  return (
    <>
    <div className="p-3">
      <PageTitle>Modifier une Salle de Fête</PageTitle>
      <div className="min-h-screen w-full bg-white p-6 mt-6">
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

        <div className="w-full mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={handleCancel}
                className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Retour aux salles de fête</span>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Modifier la salle de fête
                </h1>
                <p className="text-gray-600">
                  Mettez à jour les informations de la salle de fête
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Informations de base
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Nom de la salle *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none ${
                      errors.name ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="Ex: Salle Étoile"
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="hall_type"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Type de salle *
                  </label>
                  <select
                    id="hall_type"
                    name="hall_type"
                    value={formData.hall_type}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none ${
                      errors.hall_type ? "border-red-500" : "border-gray-300"
                    }`}
                  >
                    <option value="">Sélectionner un type</option>
                    {hallTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {errors.hall_type && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.hall_type}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="price_per_day"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Prix par jour (F) *
                  </label>
                  <input
                    type="number"
                    id="price_per_day"
                    name="price_per_day"
                    min="0"
                    step="1"
                    value={formData.price_per_day}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none ${
                      errors.price_per_day
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="500.00"
                  />
                  {errors.price_per_day && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.price_per_day}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="capacity"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Capacité (personnes) *
                  </label>
                  <input
                    type="number"
                    id="capacity"
                    name="capacity"
                    min="1"
                    max="500"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none ${
                      errors.capacity ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.capacity && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.capacity}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="status"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Statut
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                  >
                    {hallStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6">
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
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none resize-none ${
                    errors.description ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Décrivez les caractéristiques de cette salle de fête..."
                />
                {errors.description && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.description}
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Photos de la salle
              </h2>
              <div className="relative mb-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors cursor-pointer">
                  <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg text-gray-600 mb-2">
                    Glissez-déposez vos images ici
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    ou cliquez pour parcourir vos fichiers
                  </p>
                  <div className="bg-purple-600 text-white px-4 py-2 rounded-lg inline-block hover:bg-purple-700 transition-colors">
                    <span className="flex items-center gap-2">
                      <Camera className="w-4 h-4" />
                      Sélectionner des images
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-3">
                    Formats acceptés: PNG, JPG, JPEG (max 5MB par fichier)
                  </p>
                  <input
                    type="file"
                    accept="image/png,image/jpg,image/jpeg"
                    multiple
                    onChange={handleImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Aperçu ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg shadow-md"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors shadow-md"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Équipements
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {availableAmenities.map((amenity) => (
                  <label
                    key={amenity}
                    className="flex items-center space-x-3 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={formData.amenities.includes(amenity)}
                      onChange={() => handleAmenityChange(amenity)}
                      className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-600"
                    />
                    <span className="text-sm text-gray-700">{amenity}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex flex-col sm:flex-row gap-4 justify-end">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors font-medium"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 px-6 cursor-pointer py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium min-w-[180px]"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent cursor-pointer rounded-full animate-spin"></div>
                      Mise à jour en cours...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Mettre à jour la salle
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
};

export default EditPartyHallForm;