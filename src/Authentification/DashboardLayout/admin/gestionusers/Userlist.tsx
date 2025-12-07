import React, { useState, useEffect } from "react";
import {
  Search,
  Download,
  Edit,
  Trash2,
  Users,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  MapPin,
  Mail,
  Phone,
  Save,
  X,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import PageTitle from "./../../../../component/PageTitle";
import { Spin } from "antd";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Receptionist {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  district: string;
  phone_number: string;
  salary: number;
}

interface EditReceptionistForm {
  name: string;
  email: string;
  phone_number: string;
  district: string;
  salary: string;
  is_active: boolean;
}

const ReceptionistsTable: React.FC = () => {
  const navigate = useNavigate();
  const [receptionists, setReceptionists] = useState<Receptionist[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedReceptionist, setSelectedReceptionist] =
    useState<Receptionist | null>(null);
  const [editFormData, setEditFormData] = useState<EditReceptionistForm>({
    name: "",
    email: "",
    phone_number: "",
    district: "",
    salary: "",
    is_active: true,
  });
  const [editErrors, setEditErrors] = useState<Partial<EditReceptionistForm>>(
    {}
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toggleLoading, setToggleLoading] = useState<number | null>(null);
  const itemsPerPage = 10;

  const districts = [
    "Douala",
    "Yaoundé",
    "Bamenda",
    "Buea",
    "Garoua",
    "Ngaoundéré",
    "Maroua",
    "Kribi",
    "Limbe",
    "Ebolowa",
  ];

  // Fetch receptionists on mount
  useEffect(() => {
    const fetchReceptionists = async () => {
      try {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
          setErrorMessage(
            "Token d'authentification manquant. Veuillez vous reconnecter."
          );
          navigate("/login");
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/auth/receptionist`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error ||
              "Erreur lors de la récupération des réceptionnistes"
          );
        }

        const data = await response.json();
        setReceptionists(
          data.map((item: any) => ({
            id: item.id,
            name: item.name || "",
            email: item.email || "",
            is_active: item.is_active || false,
            district: item.district || "",
            phone_number: item.phone_number || "",
            salary: item.salary || 0,
          }))
        );
        setErrorMessage("");
      } catch (error: any) {
        setErrorMessage(
          error.message || "Erreur lors de la récupération des réceptionnistes"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReceptionists();
  }, [navigate]);

  // Auto-hide messages after 5 seconds
  useEffect(() => {
    if (errorMessage || successMessage) {
      const timer = setTimeout(() => {
        setErrorMessage("");
        setSuccessMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage, successMessage]);

  // Filtrage des réceptionnistes
  const filteredReceptionists = receptionists.filter((receptionist) => {
    const search = searchTerm.toLowerCase();
    return (
      receptionist.name.toLowerCase().includes(search) ||
      receptionist.email.toLowerCase().includes(search) ||
      receptionist.district.toLowerCase().includes(search) ||
      receptionist.phone_number.includes(search)
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredReceptionists.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentReceptionists = filteredReceptionists.slice(
    startIndex,
    endIndex
  );

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        Actif
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        Inactif
      </span>
    );
  };

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Handle toggle active status
  const handleToggleActiveStatus = async (receptionist: Receptionist) => {
    setToggleLoading(receptionist.id);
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
        `${API_BASE_URL}/api/auth/receptionist/${receptionist.id}/toggle-active`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la modification du statut"
        );
      }

      const data = await response.json();

      // Update the receptionist in the state
      setReceptionists(
        receptionists.map((r) =>
          r.id === receptionist.id ? { ...r, is_active: data.is_active } : r
        )
      );

      setSuccessMessage(data.message);
    } catch (error: any) {
      setErrorMessage(
        error.message || "Erreur lors de la modification du statut"
      );
    } finally {
      setToggleLoading(null);
    }
  };

  // Handle delete receptionist
  const handleDelete = async () => {
    if (!selectedReceptionist) return;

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
        `${API_BASE_URL}/api/auth/receptionist/${selectedReceptionist.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la suppression du réceptionniste"
        );
      }

      setReceptionists(
        receptionists.filter((r) => r.id !== selectedReceptionist.id)
      );
      setSuccessMessage("Réceptionniste supprimé avec succès");
      setShowDeleteModal(false);
      setSelectedReceptionist(null);
    } catch (error: any) {
      setErrorMessage(
        error.message || "Erreur lors de la suppression du réceptionniste"
      );
    }
  };

  // Handle open edit modal
  const handleOpenEditModal = (receptionist: Receptionist) => {
    setSelectedReceptionist(receptionist);
    setEditFormData({
      name: receptionist.name,
      email: receptionist.email,
      phone_number: receptionist.phone_number,
      district: receptionist.district,
      salary: receptionist.salary.toString(),
      is_active: receptionist.is_active,
    });
    setEditErrors({});
    setShowEditModal(true);
  };

  // Handle edit input change
  const handleEditInputChange = (
    field: keyof EditReceptionistForm,
    value: string | boolean
  ) => {
    setEditFormData((prev) => ({ ...prev, [field]: value }));
    if (editErrors[field]) {
      setEditErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Validate edit form
  const validateEditForm = (): boolean => {
    const newErrors: Partial<EditReceptionistForm> = {};

    if (!editFormData.name.trim()) {
      newErrors.name = "Le nom est requis";
    } else if (editFormData.name.trim().length < 2) {
      newErrors.name = "Le nom doit contenir au moins 2 caractères";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!editFormData.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!emailRegex.test(editFormData.email)) {
      newErrors.email = "Format d'email invalide";
    }

    const phoneRegex = /^\d{9}$/;
    if (!editFormData.phone_number.trim()) {
      newErrors.phone_number = "Le numéro de téléphone est requis";
    } else if (!phoneRegex.test(editFormData.phone_number)) {
      newErrors.phone_number = "Le numéro doit contenir 9 chiffres";
    }

    if (!editFormData.district) {
      newErrors.district = "Le district est requis";
    }

    if (!editFormData.salary.trim()) {
      newErrors.salary = "Le salaire est requis";
    } else if (
      isNaN(Number(editFormData.salary)) ||
      Number(editFormData.salary) <= 0
    ) {
      newErrors.salary = "Le salaire doit être un nombre positif";
    }

    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle edit submission
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedReceptionist || !validateEditForm()) {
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
        `${API_BASE_URL}/api/auth/receptionist/${selectedReceptionist.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: editFormData.name,
            email: editFormData.email,
            phone_number: editFormData.phone_number,
            district: editFormData.district,
            salary: Number(editFormData.salary),
            is_active: editFormData.is_active,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la mise à jour du réceptionniste"
        );
      }

      setReceptionists(
        receptionists.map((r) =>
          r.id === selectedReceptionist.id
            ? {
                ...r,
                name: editFormData.name,
                email: editFormData.email,
                phone_number: editFormData.phone_number,
                district: editFormData.district,
                salary: Number(editFormData.salary),
                is_active: editFormData.is_active,
              }
            : r
        )
      );
      setSuccessMessage("Réceptionniste mis à jour avec succès");
      setShowEditModal(false);
      setSelectedReceptionist(null);
    } catch (error: any) {
      setErrorMessage(
        error.message || "Erreur lors de la mise à jour du réceptionniste"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeReceptionistsCount = receptionists.filter(
    (r) => r.is_active
  ).length;

  if (loading) {
    return (
      <div className="flex justify-center items-center">
        <Spin size="large" tip="Chargement..." />
      </div>
    );
  }

  return (
    <>
    <div className="p-3">
      <PageTitle>Gestion des Réceptionnistes</PageTitle>
      <div className="min-h-screen w-full bg-white p-6 mt-6">
        {(errorMessage || successMessage) && (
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

        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-6 h-6 text-purple-800" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                Gestion des réceptionnistes
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-800">
                  {receptionists.length}
                </div>
                <div className="text-blue-600 text-sm">
                  Total réceptionnistes
                </div>
              </div>
              <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-800">
                  {activeReceptionistsCount}
                </div>
                <div className="text-green-600 text-sm">
                  Réceptionnistes actifs
                </div>
              </div>
              <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-orange-800">
                  {receptionists.length > 0
                    ? Math.round(
                        (activeReceptionistsCount / receptionists.length) * 100
                      )
                    : 0}
                  %
                </div>
                <div className="text-orange-600 text-sm">Taux d'activité</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-800 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Rechercher un réceptionniste..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border-2 border-purple-400 rounded-lg focus:border-purple-600 focus:outline-none"
                />
              </div>

              <div className="flex gap-3">
                <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  <Download className="w-4 h-4" />
                  Export
                </button>
                <Link
                  to="/admin/dashboard/users/new-users"
                  className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Ajouter utilisateur
                </Link>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-purple-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Réceptionniste
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Téléphone
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    District
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Salaire
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentReceptionists.map((receptionist) => (
                  <tr
                    key={receptionist.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-purple-800">
                            {getUserInitials(receptionist.name)}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-800">
                            {receptionist.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            ID: {receptionist.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-800">
                          {receptionist.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-800">
                          {receptionist.phone_number}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-800">
                          {receptionist.district}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-800">
                          {receptionist.salary.toLocaleString()} F
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {getStatusBadge(receptionist.is_active)}
                        <button
                          onClick={() => handleToggleActiveStatus(receptionist)}
                          disabled={toggleLoading === receptionist.id}
                          className={`p-1 rounded transition-colors ${
                            receptionist.is_active
                              ? "text-green-600 hover:text-green-800 hover:bg-green-50"
                              : "text-red-600 hover:text-red-800 hover:bg-red-50"
                          } ${
                            toggleLoading === receptionist.id
                              ? "opacity-50 cursor-not-allowed"
                              : ""
                          }`}
                          title={
                            receptionist.is_active ? "Désactiver" : "Activer"
                          }
                        >
                          {toggleLoading === receptionist.id ? (
                            <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                          ) : receptionist.is_active ? (
                            <ToggleRight className="w-5 h-5" />
                          ) : (
                            <ToggleLeft className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEditModal(receptionist)}
                          className="text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-green-50 transition-colors"
                          title="Modifier"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedReceptionist(receptionist);
                            setShowDeleteModal(true);
                          }}
                          className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {currentReceptionists.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-800 mb-2">
                Aucun réceptionniste trouvé
              </h3>
              <p className="text-gray-600 mb-6">
                {searchTerm
                  ? "Aucun réceptionniste ne correspond à votre recherche."
                  : "Commencez par ajouter votre premier réceptionniste."}
              </p>
              {/* <Link to='/admin/dashboard/users/new-users'
                  className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Ajouter utilisateur
                </Link > */}
            </div>
          )}

          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Affichage de {startIndex + 1} à{" "}
                {Math.min(endIndex, filteredReceptionists.length)} sur{" "}
                {filteredReceptionists.length} résultats
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1 text-sm rounded ${
                          currentPage === page
                            ? "bg-purple-600 text-white"
                            : "text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedReceptionist && (
          <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Confirmer la suppression
              </h2>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer le réceptionniste{" "}
                <strong>{selectedReceptionist.name}</strong> ? Cette action est
                irréversible.
              </p>
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedReceptionist(null);
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showEditModal && selectedReceptionist && (
          <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-lg w-full">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Modifier le réceptionniste
                </h2>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedReceptionist(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="edit-name"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    <Users className="w-4 h-4 inline mr-2" />
                    Nom complet *
                  </label>
                  <input
                    type="text"
                    id="edit-name"
                    value={editFormData.name}
                    onChange={(e) =>
                      handleEditInputChange("name", e.target.value)
                    }
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition-colors ${
                      editErrors.email ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="exemple@email.com"
                  />
                  {editErrors.email && (
                    <p className="mt-1 text-sm text-red-600">
                      {editErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-phone_number"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    <Phone className="w-4 h-4 inline mr-2" />
                    Numéro de téléphone *
                  </label>
                  <input
                    type="text"
                    id="edit-phone_number"
                    value={editFormData.phone_number}
                    onChange={(e) =>
                      handleEditInputChange("phone_number", e.target.value)
                    }
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition-colors ${
                      editErrors.phone_number
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="699123456"
                  />
                  {editErrors.phone_number && (
                    <p className="mt-1 text-sm text-red-600">
                      {editErrors.phone_number}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Format: 9 chiffres (ex: 699123456)
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="edit-district"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    <MapPin className="w-4 h-4 inline mr-2" />
                    District *
                  </label>
                  <select
                    id="edit-district"
                    value={editFormData.district}
                    onChange={(e) =>
                      handleEditInputChange("district", e.target.value)
                    }
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition-colors ${
                      editErrors.district ? "border-red-500" : "border-gray-300"
                    }`}
                  >
                    <option value="">Sélectionnez un district</option>
                    {districts.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                  {editErrors.district && (
                    <p className="mt-1 text-sm text-red-600">
                      {editErrors.district}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-salary"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    <MapPin className="w-4 h-4 inline mr-2" />
                    Salaire (F) *
                  </label>
                  <input
                    type="number"
                    id="edit-salary"
                    value={editFormData.salary}
                    onChange={(e) =>
                      handleEditInputChange("salary", e.target.value)
                    }
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition-colors ${
                      editErrors.salary ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="250000"
                    min="0"
                    step="1000"
                  />
                  {editErrors.salary && (
                    <p className="mt-1 text-sm text-red-600">
                      {editErrors.salary}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Users className="w-4 h-4 inline mr-2" />
                    Statut *
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editFormData.is_active}
                      onChange={(e) =>
                        handleEditInputChange("is_active", e.target.checked)
                      }
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-700">
                      {editFormData.is_active ? "Actif" : "Inactif"}
                    </span>
                  </label>
                </div>

                <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedReceptionist(null);
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors ${
                      isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Mise à jour...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Enregistrer
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
      </div>
    </>
  );
};

export default ReceptionistsTable;
