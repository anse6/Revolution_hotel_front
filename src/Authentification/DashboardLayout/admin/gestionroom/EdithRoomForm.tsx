import React, { useState, useEffect } from "react";
import { Upload, X, Save, Camera, ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Spin } from "antd"; // ✅ Import ajouté pour le composant Spin d'Ant Design
import PageTitle from "../../../../component/PageTitle";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface RoomFormData {
  room_number: string;
  room_type: string;
  capacity: number;
  price_per_night: number;
  description: string;
  status: string;
  amenities: string[];
  available: boolean;
}

interface FormErrors {
  room_number?: string;
  room_type?: string;
  price_per_night?: string;
  capacity?: string;
  description?: string;
}

const EditRoomForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<RoomFormData>({
    room_number: "",
    room_type: "",
    capacity: 1,
    price_per_night: 0,
    description: "",
    status: "Disponible",
    amenities: [],
    available: true,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true); // ✅ État de chargement ajouté pour le fetch initial des données de la chambre
  const [selectedImages, setSelectedImages] = useState<File[]>([]); // Nouvelles images (fichiers)
  const [existingImages, setExistingImages] = useState<string[]>([]); // Images existantes (URLs)
  const [imagePreviews, setImagePreviews] = useState<string[]>([]); // Prévisualisation (URLs + Data URLs)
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

  // Fetch room data on mount
  useEffect(() => {
    const fetchRoom = async () => {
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

        const response = await fetch(`${API_BASE_URL}/api/rooms/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || "Erreur lors de la récupération de la chambre"
          );
        }

        const room = await response.json();
        setFormData({
          room_number: room.room_number || "",
          room_type: room.room_type || "",
          capacity: room.capacity || 1,
          price_per_night: room.price_per_night || 0,
          description: room.description || "",
          status: room.status || "Disponible",
          amenities: room.amenities || [],
          available: room.status === "Disponible",
        });
        setExistingImages(room.images || []);
        setImagePreviews(room.images || []);
      } catch (error: any) {
        setErrorMessage(
          error.message || "Erreur lors de la récupération de la chambre"
        );
      } finally {
        setLoading(false); 
      }
    };

    fetchRoom();
  }, [id, navigate]);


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

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
      status: checked ? "Disponible" : formData.status, 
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
      // Nouvelle image (non encore uploadée)
      const fileIndex = imagePreviews
        .slice(0, index)
        .filter((img) => img.startsWith("data:")).length;
      setSelectedImages((prev) => prev.filter((_, i) => i !== fileIndex));
    } else {
      // Image existante (URL)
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
          `${API_BASE_URL}/api/rooms/${id}/remove-image`,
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
      formDataToSend.append("room_number", formData.room_number);
      formDataToSend.append("room_type", formData.room_type);
      formDataToSend.append("capacity", formData.capacity.toString());
      formDataToSend.append(
        "price_per_night",
        formData.price_per_night.toString()
      );
      formDataToSend.append("status", formData.status);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("amenities", JSON.stringify(formData.amenities));
      
      // Strip API_BASE_URL from existing images to ensure backend matches them correctly
    // Nettoyage correct des URLs existantes pour matcher le format backend (static/uploads/... sans / initial)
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

      const response = await fetch(`${API_BASE_URL}/api/rooms/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      const result = await response.json();
      if (response.ok) {
        setSuccessMessage(
          "Chambre mise à jour avec succès ! Redirection en cours..."
        );
        setTimeout(() => navigate("/admin/dashboard/room"), 2000);
      } else {
        throw new Error(
          result.error || "Erreur lors de la mise à jour de la chambre"
        );
      }
    } catch (error: any) {
      setErrorMessage(`Erreur: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    {
      navigate("/admin/dashboard/room");
    }
  };

  if (loading) {
    // ✅ Affichage du chargement pendant le fetch initial des données de la chambre
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Spin size="large" tip="Chargement des données de la chambre..." />
      </div>
    );
  }

  return (
    <>
    <div className="p-3">
      <PageTitle>Modifier une Chambre</PageTitle>
      <div className="min-h-screen bg-white  p-6 mt-6">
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
                className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Retour aux chambres</span>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Modifier la chambre
                </h1>
                <p className="text-gray-600">
                  Mettez à jour les informations de la chambre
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
                      errors.room_number ? "border-red-500" : "border-gray-300"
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
                      errors.room_type ? "border-red-500" : "border-gray-300"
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
                    errors.description ? "border-red-500" : "border-gray-300"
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
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Disponibilité
              </h2>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="available"
                  checked={formData.available}
                  onChange={handleCheckboxChange}
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-600"
                />
                <span className="text-gray-700">
                  Chambre disponible à la réservation
                </span>
              </label>
            </div>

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
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg cursor-pointer hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium min-w-[180px]"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Mise à jour en cours...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Mettre à jour la chambre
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

export default EditRoomForm;
