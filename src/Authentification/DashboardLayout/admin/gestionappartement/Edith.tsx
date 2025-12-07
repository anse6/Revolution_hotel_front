// EditApartmentForm.tsx
import React, { useState, useEffect } from "react";
import { Upload, X, Save, Camera, ArrowLeft } from "lucide-react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Spin } from "antd"; // ✅ Import ajouté pour le composant Spin d'Ant Design
import PageTitle from "../../../../component/PageTitle";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface ApartmentFormData {
  title: string;
  apartment_type: string;
  price_per_night: number;
  capacity: number;
  description: string;
  status: string;
  amenities: string[];
}

interface FormErrors {
  title?: string;
  apartment_type?: string;
  price_per_night?: string;
  capacity?: string;
  description?: string;
}

const EditApartmentForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ApartmentFormData>({
    title: "",
    apartment_type: "",
    price_per_night: 0,
    capacity: 1,
    description: "",
    status: "Disponible",
    amenities: [],
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]); // Nouvelles images à uploader
  const [existingImages, setExistingImages] = useState<string[]>([]); // Images existantes (URLs)
  const [imagePreviews, setImagePreviews] = useState<string[]>([]); // Prévisualisations (URLs + Data URLs)
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true); // ✅ État de chargement initialisé à true pour le montage du composant

  const apartmentTypes = [
    "simple",
    "Studio",
    "Duplex",
    "Triplex",
    "Penthouse",
    "Executive Suite",
    "Presidential Suite",
    "Appartement Familial",
    "Villa",
  ];

  const availableAmenities = [
    "WiFi gratuit",
    "Climatisation",
    "Cuisine équipée",
    "Lave-vaisselle",
    "Lave-linge",
    "Sèche-linge",
    "Balcon",
    "Terrasse",
    "Vue mer",
    "Vue montagne",
    "Parking privé",
    "Ascenseur",
    "Coffre-fort",
    "Télévision",
    "Service de ménage",
  ];

  // Charger les données de l'appartement au montage
  useEffect(() => {
    const fetchApartment = async () => {
      setIsLoading(true); // ✅ Activation du chargement au début du fetch
      setErrorMessage("");
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage("Erreur : Aucun token d’authentification trouvé.");
          setTimeout(() => setErrorMessage(""), 3000);
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/apartments/${id}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setFormData({
            title: data.title,
            apartment_type: data.apartment_type,
            price_per_night: data.price_per_night,
            capacity: data.capacity,
            description: data.description,
            status: data.status,
            amenities: data.amenities || [],
          });
          setExistingImages(data.images || []);
          setImagePreviews(data.images || []);
        } else {
          const errorData = await response.json();
          setErrorMessage(
            errorData.error ||
              "Erreur lors de la récupération de l’appartement."
          );
          setTimeout(() => setErrorMessage(""), 3000);
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        setErrorMessage("Erreur réseau. Veuillez réessayer plus tard.");
        setTimeout(() => setErrorMessage(""), 3000);
      } finally {
        setIsLoading(false); // ✅ Désactivation du chargement après le fetch (succès ou erreur)
      }
    };

    fetchApartment();
  }, [id]);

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

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
      ...(name === "available"
        ? { status: checked ? "Disponible" : "Occupé" }
        : {}),
    }));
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
    const maxSize = 5 * 1024 * 1024;
    const allowedTypes = [
      "image/png",
      "image/jpg",
      "image/jpeg",
      "image/gif",
      "image/webp",
    ];
    const validFiles: File[] = [];
    const newPreviews: string[] = [];

    files.forEach((file) => {
      if (file.size > maxSize) {
        setErrorMessage(
          "Un fichier est trop volumineux. La taille maximale autorisée est de 5MB."
        );
        return;
      }
      if (!allowedTypes.includes(file.type)) {
        setErrorMessage(
          "Format de fichier non supporté. Veuillez utiliser PNG, JPG, JPEG, GIF ou WEBP."
        );
        return;
      }
      validFiles.push(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === validFiles.length) {
          setImagePreviews((prev) => [...prev, ...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });

    setSelectedImages((prev) => [...prev, ...validFiles]);
    setTimeout(() => setErrorMessage(""), 3000);
  };

  const removeImage = async (index: number) => {
    const preview = imagePreviews[index];
    if (preview.startsWith("data:")) {
      // Image nouvelle (non uploadée) : supprimer localement
      const fileIndex = imagePreviews
        .slice(0, index)
        .filter((img) => img.startsWith("data:")).length;
      setSelectedImages((prev) => prev.filter((_, i) => i !== fileIndex));
    } else {
      // Image existante : appeler l'API pour supprimer
      setErrorMessage("");
      setSuccessMessage("");
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage("Erreur : Aucun token d’authentification trouvé.");
          setTimeout(() => setErrorMessage(""), 3000);
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/apartments/${id}/remove-image`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ image_url: preview }),
          }
        );

        if (response.ok) {
          setExistingImages((prev) => prev.filter((img) => img !== preview));
          setSuccessMessage("Image supprimée avec succès !");
          setTimeout(() => setSuccessMessage(""), 3000);
        } else {
          const errorData = await response.json();
          setErrorMessage(
            errorData.error || "Erreur lors de la suppression de l’image."
          );
          setTimeout(() => setErrorMessage(""), 3000);
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        setErrorMessage("Erreur réseau. Veuillez réessayer plus tard.");
        setTimeout(() => setErrorMessage(""), 3000);
      }
    }
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) newErrors.title = "Le nom est requis";
    if (!formData.apartment_type)
      newErrors.apartment_type = "Le type est requis";
    if (formData.price_per_night <= 0)
      newErrors.price_per_night = "Le prix doit être supérieur à 0";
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

    const formDataToSend = new FormData();
    formDataToSend.append("title", formData.title);
    formDataToSend.append("apartment_type", formData.apartment_type);
    formDataToSend.append("capacity", formData.capacity.toString());
    formDataToSend.append(
      "price_per_night",
      formData.price_per_night.toString()
    );
    formDataToSend.append("status", formData.status);
    formDataToSend.append("description", formData.description);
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

    selectedImages.forEach((image) => {
      formDataToSend.append("images", image);
    });
    // Champs supplémentaires (non utilisés dans l'API actuelle)
    // formDataToSend.append('surface', formData.surface.toString());
    // etc.

    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("Erreur : Aucun token d’authentification trouvé.");
        setTimeout(() => setErrorMessage(""), 3000);
        setIsSubmitting(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/apartments/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage(
          "Appartement mis à jour avec succès ! Redirection en cours..."
        );
        setTimeout(() => {
          setSuccessMessage("");
          navigate("/admin/dashboard/appartement");
        }, 2000);
      } else {
        setErrorMessage(
          data.error || "Erreur lors de la mise à jour de l’appartement."
        );
        setTimeout(() => setErrorMessage(""), 3000);
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      setErrorMessage("Erreur réseau. Veuillez réessayer plus tard.");
      setTimeout(() => setErrorMessage(""), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (
      confirm(
        "Êtes-vous sûr de vouloir annuler ? Toutes les modifications seront perdues."
      )
    ) {
      navigate("/admin/dashboard/appartement");
    }
  };

  return (
    <>
    <div className="p-3">
      <PageTitle>Modifier un Appartement</PageTitle>
      <div className="min-h-screen bg-white  p-6 mt-6">
        {" "}
        {/* ✅ Wrapper nettoyé pour éviter les classes inutiles comme h-screen et font-['Laura'] */}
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
        {isLoading ? (
          // ✅ Section de chargement avec Antd Spin pour le fetch initial des données de l'appartement
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <Spin
              size="large"
              tip="Chargement des détails de l’appartement..."
            />
          </div>
        ) : (
          <div className="w-full mx-auto">
            {/* Header */}
            <div className="bg-white rounded-lg p-6 mb-6">
              <div className="flex items-center gap-4 mb-4">
                <Link
                  to="/admin/dashboard/appartement"
                  className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="font-medium">
                    Retour sur les appartements
                  </span>
                </Link>
                <p className="text-gray-600">
                  Modifiez les informations de l’appartement
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Informations de base
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="title"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Numero de l'appartement *
                    </label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none ${
                        errors.title ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="Ex: Appartement Vue Mer"
                    />
                    {errors.title && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.title}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="apartment_type"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Type d'appartement *
                    </label>
                    <select
                      id="apartment_type"
                      name="apartment_type"
                      value={formData.apartment_type}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none ${
                        errors.apartment_type
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    >
                      <option value="">Sélectionner un type</option>
                      {apartmentTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.apartment_type && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.apartment_type}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="price_per_night"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Prix par nuit (F) *
                    </label>
                    <input
                      type="number"
                      id="price_per_night"
                      name="price_per_night"
                      min="0"
                      step="1"
                      value={formData.price_per_night}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none ${
                        errors.price_per_night
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                      placeholder="200.00"
                    />
                    {errors.price_per_night && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.price_per_night}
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
                      max="15"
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
                    placeholder="Décrivez les caractéristiques de cet appartement..."
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Image Upload */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Photos de l'appartement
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
                      Formats acceptés: PNG, JPG, JPEG, GIF, WEBP (max 5MB par
                      fichier)
                    </p>
                    <input
                      type="file"
                      accept="image/png,image/jpg,image/jpeg,image/gif,image/webp"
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

              {/* Amenities */}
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

              {/* Availability and Options */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Options
                </h2>

                <div className="space-y-4">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="available"
                      checked={formData.status === "Disponible"}
                      onChange={handleCheckboxChange}
                      className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-600"
                    />
                    <span className="text-gray-700">
                      Appartement disponible à la réservation
                    </span>
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-end">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-6 py-3 border border-gray-300 text-gray-700 cursor-pointer rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="flex items-center justify-center gap-2 px-6 cursor-pointer py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium min-w-[200px]"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Mise à jour en cours...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        Mettre à jour l'appartement
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      </div>
    </>
  );
};

export default EditApartmentForm;