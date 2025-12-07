import React, { useState, useEffect } from "react";
import {
  Search,
  Download,
  Edit,
  Eye,
  Trash2,
  Users,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  X,
  Mail,
  User,
  Lock,
  Building,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import axios from "axios";
import PageTitle from "../../../component/PageTitle";
import { Spin } from "antd";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // `${API_BASE_URL}/api/auth/hotel/create`

interface UserData {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  hotel_name: string | null;
}

interface UserFormData {
  id?: number;
  name: string;
  email: string;
  password?: string;
  is_active: boolean;
}

const UsersTable: React.FC = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserData | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserFormData>({
    name: "",
    email: "",
    password: "",
    is_active: true,
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const itemsPerPage = 10;

  // Base URL for API

  // Get token from sessionStorage
  const getAuthHeaders = () => ({
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
    },
  });

  // Clear messages after 3 seconds
  const clearMessages = () => {
    setTimeout(() => {
      setSuccessMessage(null);
      setErrorMessage(null);
    }, 3000);
  };

  // Fetch all admins on component mount
  useEffect(() => {
    const fetchAdmins = async () => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/auth/admin`,
          getAuthHeaders()
        );
        // Ensure all users have required fields
        const normalizedUsers = response.data.map((user: any) => ({
          id: user.id,
          name: user.name || "",
          email: user.email || "",
          is_active: user.is_active ?? false,
          hotel_name: user.hotel_name || null,
        }));
        setUsers(normalizedUsers);
        console.log("Fetched users:", normalizedUsers); // Debug log
      } catch (err: any) {
        setErrorMessage(
          err.response?.data?.error ||
            "Erreur lors du chargement des utilisateurs"
        );
        clearMessages();
      } finally {
        setLoading(false);
      }
    };
    fetchAdmins();
  }, []);

  // Filtrage des utilisateurs avec null checks
  const filteredUsers = users.filter((user) => {
    if (!user || typeof user !== "object") return false;
    const search = searchTerm.toLowerCase();
    return (
      (user.name &&
        typeof user.name === "string" &&
        user.name.toLowerCase().includes(search)) ||
      (user.email &&
        typeof user.email === "string" &&
        user.email.toLowerCase().includes(search)) ||
      (user.hotel_name &&
        typeof user.hotel_name === "string" &&
        user.hotel_name.toLowerCase().includes(search))
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  const handleDeleteClick = (user: UserData) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (userToDelete) {
      try {
        const response = await axios.delete(
          `${API_BASE_URL}/api/auth/admin/${userToDelete.id}`,
          getAuthHeaders()
        );
        setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
        setSuccessMessage(
          response.data.message || "Administrateur supprimé avec succès"
        );
        setShowDeleteModal(false);
        setUserToDelete(null);
        clearMessages();
      } catch (err: any) {
        setErrorMessage(
          err.response?.data?.error ||
            "Erreur lors de la suppression de l'utilisateur"
        );
        clearMessages();
      }
    }
  };

  const handleToggleActive = async (user: UserData) => {
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/api/auth/admin/${user.id}/toggle-active`,
        {},
        getAuthHeaders()
      );
      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id ? { ...u, is_active: response.data.is_active } : u
        )
      );
      setSuccessMessage(
        response.data.message ||
          `Administrateur ${
            user.is_active ? "désactivé" : "activé"
          } avec succès`
      );
      clearMessages();
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.error || "Erreur lors du changement de statut"
      );
      clearMessages();
    }
  };

  const handleViewUser = (user: UserData) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleAddUser = () => {
    setIsEditing(false);
    setFormData({
      name: "",
      email: "",
      password: "",
      is_active: true,
    });
    setFormErrors({});
    setShowFormModal(true);
  };

  const handleEditUser = (user: UserData) => {
    setIsEditing(true);
    setFormData({
      id: user.id,
      name: user.name,
      email: user.email,
      password: "",
      is_active: user.is_active,
    });
    setFormErrors({});
    setShowFormModal(true);
  };

  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      errors.name = "Le nom est requis";
    }

    if (!formData.email.trim()) {
      errors.email = "L'email est requis";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Format d'email invalide";
    }

    if (!isEditing && !formData.password) {
      errors.password = "Le mot de passe est requis pour un nouvel utilisateur";
    } else if (formData.password && formData.password.length < 6) {
      errors.password = "Le mot de passe doit contenir au moins 6 caractères";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (isEditing && formData.id) {
        // Update admin
        const updateData = {
          name: formData.name,
          email: formData.email,
          is_active: formData.is_active,
          ...(formData.password && { password: formData.password }),
        };
        const response = await axios.put(
          `${API_BASE_URL}/api/auth/admin/${formData.id}`,
          updateData,
          getAuthHeaders()
        );
        setUsers((prev) =>
          prev.map((user) =>
            user.id === formData.id
              ? {
                  id: response.data.id,
                  name: response.data.name || "",
                  email: response.data.email || "",
                  is_active: response.data.is_active ?? false,
                  hotel_name: response.data.hotel_name || null,
                }
              : user
          )
        );
        setSuccessMessage("Administrateur mis à jour avec succès");
      } else {
        // Create admin
        const response = await axios.post(
          `${API_BASE_URL}/api/auth/admin/create`,
          formData,
          getAuthHeaders()
        );
        const newUser: UserData = {
          id: response.data.id,
          name: response.data.name || "",
          email: response.data.email || "",
          is_active: response.data.is_active ?? false,
          hotel_name: response.data.hotel_name || null,
        };
        setUsers((prev) => [...prev, newUser]);
        setSuccessMessage("Administrateur créé avec succès");
        console.log("New user added:", newUser); // Debug log
      }
      setShowFormModal(false);
      clearMessages();
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.error ||
          "Erreur lors de l'enregistrement de l'utilisateur"
      );
      clearMessages();
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    field: keyof UserFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (formErrors[field]) {
      setFormErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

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

  const activeUsersCount = users.filter((u) => u.is_active).length;
  const uniqueHotelsCount = new Set(
    users.map((u) => u.hotel_name).filter((h) => h !== null)
  ).size;

  return (
    <>
      <PageTitle>Gestion des Utilisateurs</PageTitle>
      {/* Messages de succès/erreur */}
      {(successMessage || errorMessage) && (
        <div className="fixed top-4 right-4 z-50">
          <div
            className={`px-4 py-2 rounded-md shadow-lg animate-fade-in ${
              errorMessage ? "bg-red-500 text-white" : "bg-green-500 text-white"
            }`}
          >
            {errorMessage || successMessage}
          </div>
        </div>
      )}
      <div className="w-full h-screen p-1 overflow-y-auto font-['Laura'] rounded-lg">
        {loading && (
          <div className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg">
            <Spin size="large" tip="Chargement..." />
          </div>
        )}
        <div className="bg-white rounded-lg shadow-lg">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-6 h-6 text-purple-800" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                Gestion des utilisateurs
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-800">
                  {users.length}
                </div>
                <div className="text-blue-600 text-sm">Total utilisateurs</div>
              </div>
              <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-800">
                  {activeUsersCount}
                </div>
                <div className="text-green-600 text-sm">
                  Utilisateurs actifs
                </div>
              </div>
              <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-800">
                  {uniqueHotelsCount}
                </div>
                <div className="text-purple-600 text-sm">Hôtels différents</div>
              </div>
              <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-orange-800">
                  {users.length > 0
                    ? Math.round((activeUsersCount / users.length) * 100)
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
                  placeholder="Rechercher un utilisateur..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border-2 border-purple-400 rounded-lg focus:border-purple-800 focus:outline-none"
                />
              </div>

              <div className="flex gap-3">
                <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  <Download className="w-4 h-4" />
                  Export
                </button>
                <button
                  onClick={handleAddUser}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Ajouter utilisateur
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-purple-800 text-white">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Hôtel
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
                {currentUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-purple-800">
                            {getUserInitials(user.name || "")}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {user.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            ID: {user.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">
                          {user.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">
                          {user.hotel_name || "-"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {getStatusBadge(user.is_active)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewUser(user)}
                          className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                          title="Voir détails"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditUser(user)}
                          className="text-green-600 hover:text-green-900 p-2 rounded-lg hover:bg-green-50 transition-colors"
                          title="Modifier"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleActive(user)}
                          className={`p-2 rounded-lg hover:bg-gray-50 transition-colors ${
                            user.is_active
                              ? "text-yellow-600 hover:text-yellow-900"
                              : "text-green-600 hover:text-green-900"
                          }`}
                          title={user.is_active ? "Désactiver" : "Activer"}
                        >
                          {user.is_active ? (
                            <ToggleLeft className="w-4 h-4" />
                          ) : (
                            <ToggleRight className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteClick(user)}
                          className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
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

          {currentUsers.length === 0 && !loading && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucun utilisateur trouvé
              </h3>
              <p className="text-gray-600 mb-6">
                {searchTerm
                  ? "Aucun utilisateur ne correspond à votre recherche."
                  : "Commencez par ajouter votre premier utilisateur."}
              </p>
              <button
                onClick={handleAddUser}
                className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors mx-auto"
              >
                <UserPlus className="w-4 h-4" />
                Ajouter un utilisateur
              </button>
            </div>
          )}

          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Affichage de {startIndex + 1} à{" "}
                {Math.min(endIndex, filteredUsers.length)} sur{" "}
                {filteredUsers.length} résultats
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
                            ? "bg-purple-800 text-white"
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

          {showUserModal && selectedUser && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                      <span className="text-xl font-bold text-purple-800">
                        {getUserInitials(selectedUser.name || "")}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {selectedUser.name}
                      </h3>
                      <p className="text-gray-600">{selectedUser.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowUserModal(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-5 h-5 text-gray-600" />
                        <div className="text-gray-600 font-medium">
                          Informations personnelles
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <span className="text-sm text-gray-500">
                            Nom complet:
                          </span>
                          <div className="font-medium">{selectedUser.name}</div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">
                            ID utilisateur:
                          </span>
                          <div className="font-medium">#{selectedUser.id}</div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Mail className="w-5 h-5 text-gray-600" />
                        <div className="text-gray-600 font-medium">Contact</div>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <span className="text-sm text-gray-500">Email:</span>
                          <div className="font-medium">
                            {selectedUser.email}
                          </div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">Statut:</span>
                          <div className="mt-1">
                            {getStatusBadge(selectedUser.is_active)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg md:col-span-2">
                      <div className="flex items-center gap-2 mb-2">
                        <Building className="w-5 h-5 text-gray-600" />
                        <div className="text-gray-600 font-medium">
                          Établissement
                        </div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Hôtel:</span>
                        <div className="font-medium">
                          {selectedUser.hotel_name || "-"}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center gap-3 mt-6">
                    <button
                      onClick={() => handleEditUser(selectedUser)}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Modifier
                    </button>
                    <button
                      onClick={() => handleToggleActive(selectedUser)}
                      className={`flex items-center gap-2 px-4 py-2 text-white rounded-lg transition-colors ${
                        selectedUser.is_active
                          ? "bg-yellow-600 hover:bg-yellow-700"
                          : "bg-green-600 hover:bg-green-700"
                      }`}
                    >
                      {selectedUser.is_active ? (
                        <>
                          <ToggleLeft className="w-4 h-4" />
                          Désactiver
                        </>
                      ) : (
                        <>
                          <ToggleRight className="w-4 h-4" />
                          Activer
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleDeleteClick(selectedUser)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showFormModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <h3 className="text-xl font-bold text-gray-900">
                    {isEditing
                      ? "Modifier l'utilisateur"
                      : "Ajouter un utilisateur"}
                  </h3>
                  <button
                    onClick={() => setShowFormModal(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleFormSubmit} className="p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nom complet <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) =>
                            handleInputChange("name", e.target.value)
                          }
                          className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                            formErrors.name
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                          placeholder="Jean Dupont"
                        />
                      </div>
                      {formErrors.name && (
                        <p className="text-red-500 text-xs mt-1">
                          {formErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) =>
                            handleInputChange("email", e.target.value)
                          }
                          className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                            formErrors.email
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                          placeholder="jean.dupont@example.com"
                        />
                      </div>
                      {formErrors.email && (
                        <p className="text-red-500 text-xs mt-1">
                          {formErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {isEditing
                          ? "Nouveau mot de passe (optionnel)"
                          : "Mot de passe"}
                        {!isEditing && <span className="text-red-500">*</span>}
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="password"
                          value={formData.password}
                          onChange={(e) =>
                            handleInputChange("password", e.target.value)
                          }
                          className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                            formErrors.password
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                          placeholder={
                            isEditing
                              ? "Laisser vide pour ne pas changer"
                              : "MotDePasse123"
                          }
                        />
                      </div>
                      {formErrors.password && (
                        <p className="text-red-500 text-xs mt-1">
                          {formErrors.password}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.is_active}
                          onChange={(e) =>
                            handleInputChange("is_active", e.target.checked)
                          }
                          className="rounded border-gray-300 text-purple-600 shadow-sm focus:border-purple-300 focus:ring focus:ring-purple-200 focus:ring-opacity-50 mr-2"
                        />
                        <span className="text-sm text-gray-700">
                          Utilisateur actif
                        </span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setShowFormModal(false)}
                      className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className={`px-6 py-2 text-white rounded-lg transition-colors ${
                        loading
                          ? "bg-purple-400 cursor-not-allowed"
                          : "bg-purple-800 hover:bg-purple-900"
                      }`}
                    >
                      {isEditing ? "Modifier" : "Ajouter"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showDeleteModal && userToDelete && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Trash2 className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Confirmer la suppression
                  </h3>
                  <p className="text-gray-600">
                    Êtes-vous sûr de vouloir supprimer l'utilisateur "
                    <strong>{userToDelete.name}</strong>" ? Cette action est
                    irréversible et supprimera définitivement le compte.
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-purple-800">
                        {getUserInitials(userToDelete.name || "")}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {userToDelete.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {userToDelete.email}
                      </div>
                      <div className="text-sm text-gray-500">
                        {userToDelete.hotel_name || "-"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleDeleteConfirm}
                    className="px-6 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Supprimer définitivement
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default UsersTable;
