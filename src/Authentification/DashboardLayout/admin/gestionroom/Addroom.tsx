import React, { useState, useEffect } from "react";
import { Upload, X, Camera, ArrowLeft, Plus } from "lucide-react";
import PageTitle from "../../../../component/PageTitle";
import { useNavigate } from "react-router-dom";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface RoomFormData {
  room_number: string;
  room_type: string;
  capacity: number;
  price_per_night: number;
  description: string;
  status: string;
  amenities: string[];
}

interface FormErrors {
  room_number?: string;
  room_type?: string;
  price_per_night?: string;
  capacity?: string;
  description?: string;
}

const CreateRoomForm: React.FC = () => {
  const [formData, setFormData] = useState<RoomFormData>({
    room_number: "",
    room_type: "",
    capacity: 1,
    price_per_night: 0,
    description: "",
    status: "Disponible",
    amenities: [],
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const roomTypes = ["Simple", "Double", "Suite", "Deluxe", "Familiale"];

  const roomStatuses = [
    "Disponible",
    "Occupée",
    "En nettoyage",
    "En maintenance",
  ];

  const availableAmenities = [
    "WiFi gratuit",
    "Climatisation",
    "Mini-bar",
    "Coffre-fort",
    "Balcon",
    "Vue mer",
    "Vue montagne",
    "Jacuzzi",
    "Service en chambre",
    "Television",
    "Parking privé",
  ];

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

    // Clear error when user starts typing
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
      // Vérifier la taille du fichier (5MB max)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        setErrorMessage(
          `Le fichier ${file.name} est trop volumineux. La taille maximale autorisée est de 5MB.`
        );
        return;
      }

      // Vérifier le type de fichier
      const allowedTypes = [
        "image/png",
        "image/jpg",
        "image/jpeg",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(file.type)) {
        setErrorMessage(
          `Format de fichier non supporté pour ${file.name}. Veuillez utiliser PNG, JPG, JPEG, GIF ou WEBP.`
        );
        return;
      }

      validFiles.push(file);

      // Créer la prévisualisation
      const reader = new FileReader();
      reader.onloadend = () => {
        validPreviews.push(reader.result as string);
        if (validPreviews.length === validFiles.length) {
          setImagePreviews((prev) => [...prev, ...validPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });

    setSelectedImages((prev) => [...prev, ...validFiles]);
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.room_number.trim())
      newErrors.room_number = "Le numéro de chambre est requis";
    if (!formData.room_type)
      newErrors.room_type = "Le type de chambre est requis";
    if (formData.price_per_night <= 0)
      newErrors.price_per_night = "Le prix doit être supérieur à 0";
    if (formData.capacity <= 0)
      newErrors.capacity = "La capacité doit être supérieure à 0";
    if (!formData.description.trim())
      newErrors.description = "La description est requise";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const redirectToRoomsList = () => {
    // Attendre 2 secondes pour que l'utilisateur puisse voir le message de succès
    setTimeout(() => {
      window.location.href = "/admin/dashboard/room";
    }, 2000);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // Récupérer le token depuis sessionStorage
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        setErrorMessage(
          "Token d'authentification manquant. Veuillez vous reconnecter."
        );
        setIsSubmitting(false);
        return;
      }

      // Créer le FormData
      const formDataToSend = new FormData();

      // Ajouter les champs de base
      formDataToSend.append("room_number", formData.room_number);
      formDataToSend.append("room_type", formData.room_type);
      formDataToSend.append("capacity", formData.capacity.toString());
      formDataToSend.append(
        "price_per_night",
        formData.price_per_night.toString()
      );
      formDataToSend.append("description", formData.description);
      formDataToSend.append("status", formData.status);

      // Ajouter les amenities en JSON
      formDataToSend.append("amenities", JSON.stringify(formData.amenities));

      // Ajouter les images
      selectedImages.forEach((image) => {
        formDataToSend.append("images", image);
      });

      // Faire l'appel API
      const response = await fetch(`${API_BASE_URL}/api/rooms/create`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      const result = await response.json();

      if (response.ok) {
        setSuccessMessage(
          "Chambre créée avec succès ! Redirection en cours..."
        );
        console.log("Chambre créée:", result);

        // Reset form
        setFormData({
          room_number: "",
          room_type: "",
          capacity: 1,
          price_per_night: 0,
          description: "",
          status: "Disponible",
          amenities: [],
        });
        setSelectedImages([]);
        setImagePreviews([]);

        // Rediriger vers la liste des chambres après 2 secondes
        redirectToRoomsList();
      } else {
        throw new Error(
          result.error || "Erreur lors de la création de la chambre"
        );
      }
    } catch (error) {
      console.error("Erreur :", error);

      if (error instanceof Error) {
        setErrorMessage(`Erreur lors de la création: ${error.message}`);
      } else {
        setErrorMessage(
          "Erreur lors de la création: Une erreur inconnue s'est produite."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const navigate = useNavigate();

  const handleCancel = () => {
    navigate("/admin/dashboard/room");
  };

  return (
    <>
      <div className="p-3">
        <PageTitle>Gestion des Chambres</PageTitle>
        <div className="w-full h-screen bg-white overflow-y-auto font-['Laura']  p-6 mt-6">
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

          <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="w-full mx-auto">
              {/* Header */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <div>
                    <button
                      onClick={() =>
                        (window.location.href = "/admin/dashboard/room")
                      }
                      className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors mb-2"
                    >
                      <ArrowLeft className="w-5 h-5" />
                      <span className="font-medium">Retour aux chambres</span>
                    </button>
                    <h1 className="text-2xl font-bold text-gray-800">
                      Créer une nouvelle chambre
                    </h1>
                    <p className="text-gray-600">
                      Remplissez les informations pour ajouter une chambre
                    </p>
                  </div>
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
                        htmlFor="room_number"
                        className="block text-sm font-medium text-gray-700 mb-2"
                      >
                        Numéro de chambre *
                      </label>
                      <input
                        type="text"
                        id="room_number"
                        name="room_number"
                        value={formData.room_number}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none ${
                          errors.room_number
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                        placeholder="ex: 101"
                      />
                      {errors.room_number && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.room_number}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="room_type"
                        className="block text-sm font-medium text-gray-700 mb-2"
                      >
                        Type de chambre *
                      </label>
                      <select
                        id="room_type"
                        name="room_type"
                        value={formData.room_type}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none ${
                          errors.room_type
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      >
                        <option value="">Sélectionner un type</option>
                        {roomTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      {errors.room_type && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.room_type}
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
                        max="10"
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
                        {roomStatuses.map((status) => (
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
                        errors.description
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                      placeholder="Décrivez les caractéristiques de cette chambre..."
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
                    Photos de la chambre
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

                  {/* Image Previews */}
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
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium min-w-[180px]"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Création en cours...
                        </>
                      ) : (
                        <>
                          <Plus className="w-5 h-5" />
                          Créer la chambre
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateRoomForm;
