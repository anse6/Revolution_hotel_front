import React, { useState } from "react";
import { Upload, X, Camera, ArrowLeft, Plus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import PageTitle from "../../../../component/PageTitle";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface ApartmentFormData {
  title: string;
  apartment_type: string;
  price_per_night: number;
  capacity: number;
  description: string;
  images: File[];
  status: string;
  amenities: string[];
}

interface FormErrors {
  title?: string;
  apartment_type?: string;
  price_per_night?: string;
  capacity?: string;
  description?: string;
  surface?: string;
  bedrooms?: string;
  bathrooms?: string;
  apartmentNumber?: string;
}

const CreateApartmentForm: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ApartmentFormData>({
    title: "",
    apartment_type: "",
    price_per_night: 0,
    capacity: 1,
    description: "",
    images: [],
    status: "Disponible",
    amenities: [],
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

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

    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
      // Mettre à jour status en fonction de available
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
    const files = e.target.files;
    if (files) {
      const maxSize = 5 * 1024 * 1024; // 5MB
      const allowedTypes = [
        "image/png",
        "image/jpg",
        "image/jpeg",
        "image/gif",
        "image/webp",
      ];
      const validFiles: File[] = [];
      const newPreviews: string[] = [];

      Array.from(files).forEach((file) => {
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
          if (newPreviews.length === files.length) {
            setImagePreviews((prev) => [...prev, ...newPreviews]);
          }
        };
        reader.onerror = () => {
          setErrorMessage(
            "Erreur lors de la lecture d’un fichier. Veuillez réessayer."
          );
        };
        reader.readAsDataURL(file);
      });

      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...validFiles],
      }));
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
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
    // Ajouter les images
    formData.images.forEach((image) => {
      formDataToSend.append("images", image);
    });
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage("Erreur : Aucun token d’authentification trouvé.");
        setIsSubmitting(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/apartments/create`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Appartement créé avec succès !");
        setTimeout(() => {
          setSuccessMessage("");
          navigate("/admin/dashboard/appartement");
        }, 2000);
        // Réinitialiser le formulaire
        setFormData({
          title: "",
          apartment_type: "",
          price_per_night: 0,
          capacity: 1,
          description: "",
          images: [],
          status: "Disponible",
          amenities: [],
        });
        setImagePreviews([]);
      } else {
        setErrorMessage(
          data.error || "Erreur lors de la création de l’appartement."
        );
      }
    } catch (error) {
      setErrorMessage("Erreur réseau. Veuillez réessayer plus tard.");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  const handleCancel = () => {
    navigate("/admin/dashboard/appartement");
  };

  return (
    <>
      <div className="p-3">
        <PageTitle>Gestion des Appartements</PageTitle>
        <div className="w-full h-screen bg-white  overflow-y-auto font-['Laura'] p-6 mt-6">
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

          <div className="bg-white rounded-lg p-6 mb-6">
            <div className="flex items-center gap-4 mb-4">
              <Link
                to="/admin/dashboard/appartement"
                className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Retour sur les appartements</span>
              </Link>
              <p className="text-gray-600">
                Remplissez les informations pour ajouter un appartement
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
                    placeholder="Ex: A103"
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title}</p>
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
                    placeholder="150.00"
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

              <div className="relative">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors cursor-pointer">
                  {imagePreviews.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative">
                          <img
                            src={preview}
                            alt={`Aperçu ${index + 1}`}
                            className="max-w-full h-64 object-cover rounded-lg shadow-md"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors shadow-md"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div>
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
                        Formats acceptés: PNG, JPG, JPEG, GIF, WEBP (max 5MB)
                      </p>
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/png,image/jpg,image/jpeg,image/gif,image/webp"
                    multiple
                    onChange={handleImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>

                {imagePreviews.length > 0 && (
                  <div className="mt-4 flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-green-700">
                        {imagePreviews.length} image(s) sélectionnée(s)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const fileInput = document.querySelector(
                          'input[type="file"]'
                        ) as HTMLInputElement;
                        fileInput?.click();
                      }}
                      className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                    >
                      Ajouter plus d'images
                    </button>
                  </div>
                )}
              </div>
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
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex flex-col sm:flex-row gap-4 justify-end">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium min-w-[200px]"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Création en cours...
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      Créer l'appartement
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

export default CreateApartmentForm;
