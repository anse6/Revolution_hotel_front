import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Download, Edit, Eye, Trash2, ImageIcon, ChevronLeft, ChevronRight, Upload, FileImage, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTitle from '../../../component/PageTitle';

interface ImageData {
  id: number;
  title: string;
  description: string;
  filename: string;
  filepath: string;
  size: number;
  format: string;
  uploaded_at: string;
  uploaded_by: string;
}

const ImagesTable: React.FC = () => {
  const navigate = useNavigate();
  const [images, setImages] = useState<ImageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<ImageData | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<ImageData | null>(null);
  const itemsPerPage = 10;

  const API_BASE_URL = 'http://localhost:5000';

  useEffect(() => {
    const fetchImages = async () => {
      try {
        setLoading(true);
        setError('');

        const accessToken = sessionStorage.getItem('access_token');
        if (!accessToken) {
          setError('Vous devez être connecté pour voir la liste des images.');
          navigate('/login');
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/images/list`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            setError('Session expirée ou accès refusé. Veuillez vous reconnecter.');
            navigate('/login');
            return;
          }
          const errorData = await response.json().catch(() => null);
          throw new Error(errorData?.error || `Erreur HTTP: ${response.status}`);
        }

        const data = await response.json();
        const formattedImages: ImageData[] = data.images.map((img: any) => ({
          id: img.id,
          title: img.title,
          description: img.description || 'Aucune description',
          filename: img.filename,
          filepath: img.filepath,
          size: img.file_size,
          format: img.filename.split('.').pop()?.toUpperCase() || 'Unknown',
          uploaded_at: img.created_at,
          uploaded_by: img.creator_email,
        }));

        setImages(formattedImages);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement des images');
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, [navigate]);

  const handleDeleteClick = (image: ImageData) => {
    setImageToDelete(image);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!imageToDelete) return;

    try {
      setLoading(true);
      const accessToken = localStorage.getItem('access_token');
      if (!accessToken) {
        setError('Vous devez être connecté pour supprimer une image.');
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/images/${imageToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          setError('Session expirée ou accès refusé. Veuillez vous reconnecter.');
          navigate('/login');
          return;
        }
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || `Erreur HTTP: ${response.status}`);
      }

      setImages((prev) => prev.filter((img) => img.id !== imageToDelete.id));
      setShowDeleteModal(false);
      setImageToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression de l’image');
    } finally {
      setLoading(false);
    }
  };

  const handleViewImage = (image: ImageData) => {
    setSelectedImage(image);
    setShowImageModal(true);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getImageUrl = (filepath: string) => {
    return `${API_BASE_URL}${filepath}`;
  };

  const getFormatBadgeColor = (format: string) => {
    switch (format.toUpperCase()) {
      case 'JPEG':
      case 'JPG':
        return 'bg-blue-100 text-blue-800';
      case 'PNG':
        return 'bg-green-100 text-green-800';
      case 'WEBP':
        return 'bg-purple-100 text-purple-800';
      case 'GIF':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Filtrage des images
  const filteredImages = images.filter((image) =>
    image.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    image.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    image.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredImages.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentImages = filteredImages.slice(startIndex, endIndex);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-800 border-t-transparent"></div>
          <span className="text-gray-600">Chargement des images...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="mb-4">Erreur : {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageTitle>Gestion des images</PageTitle>
      <div className="w-full h-screen p-1 overflow-y-auto font-['Laura'] rounded-lg">
        <div className="bg-white rounded-lg shadow-lg">
          {/* En-tête */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <ImageIcon className="w-6 h-6 text-purple-800" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Gestion des images</h1>
            </div>

            {/* Statistiques rapides */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-800">{images.length}</div>
                <div className="text-blue-600 text-sm">Total images</div>
              </div>
              <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-800">
                  {formatFileSize(images.reduce((total, img) => total + (img.size || 0), 0))}
                </div>
                <div className="text-green-600 text-sm">Espace utilisé</div>
              </div>
              <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-800">
                  {new Set(images.map((img) => img.format)).size}
                </div>
                <div className="text-purple-600 text-sm">Formats</div>
              </div>
              <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-orange-800">
                  {images.filter((img) => img.uploaded_at.includes(new Date().toISOString().split('T')[0])).length}
                </div>
                <div className="text-orange-600 text-sm">Aujourd'hui</div>
              </div>
            </div>

            {/* Barre d'outils */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-800 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Rechercher une image..."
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
                <Link
                  to="/staff/dashboard/images/new-image"
                  className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Uploader images
                </Link>
              </div>
            </div>
          </div>

          {/* Tableau */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-purple-800 text-white">
                <tr>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">Aperçu</th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">Titre</th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">Description</th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">Nom du fichier</th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">Format</th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">Taille</th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">Uploadé par</th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">Date upload</th>
                  <th className="px-1 py-1 text-left text-xs font-medium uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentImages.map((image) => (
                  <tr key={image.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-1 py-1 whitespace-nowrap">
                      <div className="relative group">
                        <img
                          src={getImageUrl(image.filepath)}
                          alt={image.title}
                          className="w-16 h-12 rounded-lg object-cover shadow-sm cursor-pointer group-hover:shadow-md transition-shadow"
                          onClick={() => handleViewImage(image)}
                          onError={(e) => {
                            e.currentTarget.src = 'https://via.placeholder.com/300x200?text=Image+Not+Found';
                          }}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-lg transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <Eye className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </td>
                    <td className="px-1 py-1 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{image.title}</div>
                      <div className="text-xs text-gray-500">ID: {image.id}</div>
                    </td>
                    <td className="px-1 py-1">
                      <div className="text-sm text-gray-900 max-w-xs truncate" title={image.description}>
                        {image.description}
                      </div>
                    </td>
                    <td className="px-1 py-1 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <FileImage className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900 font-mono">{image.filename}</span>
                      </div>
                    </td>
                    <td className="px-1 py-1 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getFormatBadgeColor(image.format)}`}>
                        {image.format}
                      </span>
                    </td>
                    <td className="px-1 py-1 whitespace-nowrap text-sm text-gray-900">
                      {formatFileSize(image.size)}
                    </td>
                    <td className="px-1 py-1 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-purple-800">
                            {image.uploaded_by.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="text-sm text-gray-900">{image.uploaded_by}</span>
                      </div>
                    </td>
                    <td className="px-1 py-1 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(image.uploaded_at)}
                    </td>
                    <td className="px-1 py-1 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/staff/dashboard/images/edit/${image.id}`}
                          className="text-green-600 hover:text-green-900 p-2 rounded-lg hover:bg-green-50 transition-colors"
                          title="Modifier"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(image)}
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

          {/* Message si aucune image */}
          {currentImages.length === 0 && (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune image trouvée</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm ? 'Aucune image ne correspond à votre recherche.' : 'Commencez par uploader vos premières images.'}
              </p>
              <Link
                to="/staff/dashboard/images/new-image"
                className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors mx-auto"
              >
                <Upload className="w-4 h-4" />
                Uploader une image
              </Link>
            </div>
          )}

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Affichage de {startIndex + 1} à {Math.min(endIndex, filteredImages.length)} sur {filteredImages.length} résultats
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 text-sm rounded ${
                        currentPage === page ? 'bg-purple-800 text-white' : 'text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Modal de visualisation d'image */}
          {showImageModal && selectedImage && (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedImage.title}</h3>
                    <p className="text-gray-600 mt-1">{selectedImage.description}</p>
                  </div>
                  <button
                    onClick={() => setShowImageModal(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="p-6">
                  <div className="text-center mb-6">
                    <img
                      src={getImageUrl(selectedImage.filepath)}
                      alt={selectedImage.title}
                      className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg"
                      onError={(e) => {
                        e.currentTarget.src = 'https://via.placeholder.com/300x200?text=Image+Not+Found';
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-gray-600 mb-1">Nom du fichier</div>
                      <div className="font-medium font-mono">{selectedImage.filename}</div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-gray-600 mb-1">Format</div>
                      <div className="font-medium">{selectedImage.format}</div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-gray-600 mb-1">Taille</div>
                      <div className="font-medium">{formatFileSize(selectedImage.size)}</div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-gray-600 mb-1">Uploadé par</div>
                      <div className="font-medium">{selectedImage.uploaded_by}</div>
                    </div>
                  </div>
                  <div className="flex justify-center gap-3 mt-6">
                    <a
                      href={getImageUrl(selectedImage.filepath)}
                      download
                      className="flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Télécharger
                    </a>
                    <Link
                      to={`/staff/dashboard/images/edit/${selectedImage.id}`}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Modifier
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modal de suppression */}
          {showDeleteModal && imageToDelete && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Trash2 className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirmer la suppression</h3>
                  <p className="text-gray-600">
                    Êtes-vous sûr de vouloir supprimer l'image "<strong>{imageToDelete.title}</strong>" ? Cette action est irréversible et supprimera définitivement le fichier.
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <img
                      src={getImageUrl(imageToDelete.filepath)}
                      alt={imageToDelete.title}
                      className="w-12 h-12 rounded-lg object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'https://via.placeholder.com/300x200?text=Image+Not+Found';
                      }}
                    />
                    <div>
                      <div className="font-medium text-gray-900">{imageToDelete.filename}</div>
                      <div className="text-sm text-gray-600">{formatFileSize(imageToDelete.size)}</div>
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

export default ImagesTable;