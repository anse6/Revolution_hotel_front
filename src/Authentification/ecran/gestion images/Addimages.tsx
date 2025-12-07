import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, ImageIcon, X, Check, AlertCircle, FileImage, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTitle from '../../../component/PageTitle';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface ImageFormData {
  title: string;
  description: string;
  file: File | null;
}

const CreateImagePage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ImageFormData>({
    title: '',
    description: '',
    file: null,
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);



  const handleInputChange = (field: keyof ImageFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleFileSelect = (file: File) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({ ...prev, file: 'Format non supporté. Utilisez JPEG, PNG, WEBP ou GIF.' }));
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      setErrors((prev) => ({ ...prev, file: 'Le fichier est trop volumineux. Taille maximale : 10MB.' }));
      return;
    }

    setFormData((prev) => ({ ...prev, file }));
    setErrors((prev) => ({ ...prev, file: '' }));

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est obligatoire';
    }

    if (!formData.file) {
      newErrors.file = 'Veuillez sélectionner une image';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsUploading(true);
    setErrors({});

    try {
      const accessToken = sessionStorage.getItem('access_token');
      if (!accessToken) {
        setErrors({ submit: 'Vous devez être connecté pour uploader une image.' });
        navigate('/login');
        return;
      }

      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      if (formData.description.trim()) {
        formDataToSend.append('description', formData.description);
      }
      if (formData.file) {
        formDataToSend.append('image', formData.file);
      }

      const response = await fetch(`${API_BASE_URL}/api/images/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formDataToSend,
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          setErrors({ submit: 'Session expirée ou accès refusé. Veuillez vous reconnecter.' });
          navigate('/login');
          return;
        }
        if (response.status === 413) {
          setErrors({ submit: 'Fichier trop volumineux. Taille maximale : 10MB.' });
          return;
        }
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || `Erreur HTTP: ${response.status}`);
      }

      setShowSuccess(true);
      setTimeout(() => {
        setFormData({ title: '', description: '', file: null });
        setPreview(null);
        setShowSuccess(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }, 3000);
    } catch (error) {
      setErrors({ submit: error instanceof Error ? error.message : 'Erreur lors de l\'upload. Veuillez réessayer.' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setFormData((prev) => ({ ...prev, file: null }));
    setPreview(null);
    setErrors((prev) => ({ ...prev, file: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCancel = () => {
    setFormData({ title: '', description: '', file: null });
    setPreview(null);
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getFileInfo = (file: File) => {
    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return {
      size: formatFileSize(file.size),
      format: file.type.split('/')[1].toUpperCase(),
    };
  };

  return (
    <>
      <PageTitle>Création d'images</PageTitle>
      <div className="w-full h-screen p-1 overflow-y-auto font-['Laura'] rounded-lg">
        <div className="bg-white rounded-lg shadow-lg">
          {/* En-tête */}
          <Link to="/staff/dashboard/images" className="flex items-center gap-2 text-purple-800 hover:text-purple-900 mb-4 ml-6 translate-y-4">
            <div className="text-sm text-purple-700 mb-3">
              Images &gt; Nouvelle image
            </div>
          </Link>

          {/* Message de succès */}
          {showSuccess && (
            <div className="m-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-green-800">Image uploadée avec succès !</h3>
                  <p className="text-green-600 text-sm">Votre image a été ajoutée à la galerie.</p>
                </div>
              </div>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Colonne gauche - Informations */}
              <div className="space-y-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Titre de l'image *
                  </label>
                  <input
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Ma belle image"
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
                      errors.title ? 'border-red-400 focus:border-red-500' : 'border-purple-400 focus:border-purple-800'
                    }`}
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.title}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    id="description"
                    rows={4}
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Une description optionnelle"
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors resize-none ${
                      errors.description ? 'border-red-400 focus:border-red-500' : 'border-purple-400 focus:border-purple-800'
                    }`}
                  />
                  {errors.description && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.description}
                    </p>
                  )}
                </div>

                {/* Informations sur les formats supportés */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Formats supportés</h4>
                  <div className="flex flex-wrap gap-2">
                    {['JPEG', 'PNG', 'WEBP', 'GIF'].map((format) => (
                      <span key={format} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {format}
                      </span>
                    ))}
                  </div>
                  <p className="text-blue-700 text-sm mt-2">Taille maximale : 10MB</p>
                </div>
              </div>

              {/* Colonne droite - Upload d'image */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image *
                  </label>

                  {/* Zone de drop */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                      isDragOver
                        ? 'border-purple-600 bg-purple-50'
                        : errors.file
                        ? 'border-red-400 bg-red-50'
                        : 'border-purple-400 bg-purple-50 hover:bg-purple-100'
                    }`}
                    onClick={() => !formData.file && fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      className="hidden"
                    />
                    {!formData.file ? (
                      <>
                        <ImageIcon className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          {isDragOver ? 'Déposez votre image ici' : 'Choisir un fichier image'}
                        </h3>
                        <p className="text-gray-600 mb-4">Glissez-déposez votre image ou cliquez pour parcourir</p>
                        <button
                          type="button"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-purple-800 text-white rounded-lg hover:bg-purple-900 transition-colors"
                        >
                          <Upload className="w-4 h-4" />
                          Parcourir les fichiers
                        </button>
                      </>
                    ) : (
                      <div className="relative">
                        {/* Aperçu de l'image */}
                        {preview && (
                          <div className="mb-4">
                            <img src={preview} alt="Aperçu" className="max-w-full max-h-48 mx-auto rounded-lg shadow-md" />
                          </div>
                        )}
                        {/* Informations du fichier */}
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <div className="flex items-center gap-3 mb-3">
                            <FileImage className="w-8 h-8 text-purple-600" />
                            <div className="flex-1 text-left">
                              <div className="font-medium text-gray-900">{formData.file.name}</div>
                              <div className="text-sm text-gray-600">
                                {getFileInfo(formData.file).format} • {getFileInfo(formData.file).size}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={handleRemoveFile}
                              className="p-1 text-red-500 hover:text-red-700 rounded-full hover:bg-red-50 transition-colors"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                          {/* Actions sur le fichier */}
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="flex-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                            >
                              Changer le fichier
                            </button>
                            {preview && (
                              <button
                                type="button"
                                onClick={() => {
                                  const modal = document.createElement('div');
                                  modal.className = 'fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4';
                                  modal.innerHTML = `
                                    <div class="relative">
                                      <img src="${preview}" alt="Aperçu complet" class="max-w-full max-h-screen rounded-lg" />
                                      <button class="absolute top-4 right-4 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors" onclick="this.closest('.fixed').remove()">
                                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                                        </svg>
                                      </button>
                                    </div>
                                  `;
                                  document.body.appendChild(modal);
                                  modal.addEventListener('click', (e) => {
                                    if (e.target === modal) modal.remove();
                                  });
                                }}
                                className="px-3 py-2 text-sm bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition-colors flex items-center gap-1"
                              >
                                <Eye className="w-4 h-4" />
                                Voir
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  {errors.file && (
                    <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.file}
                    </p>
                  )}
                </div>

                {/* Aperçu de la carte */}
                {formData.title && formData.file && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">Aperçu de la carte</h4>
                    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                      {preview && (
                        <img src={preview} alt={formData.title} className="w-full h-32 object-cover rounded-md mb-3" />
                      )}
                      <h5 className="font-medium text-gray-900 mb-1">{formData.title}</h5>
                      <p className="text-sm text-gray-600 mb-2">{formData.description || 'Aucune description'}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full">
                          {formData.file && getFileInfo(formData.file).format}
                        </span>
                        <span>{formData.file && getFileInfo(formData.file).size}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Erreur générale */}
            {errors.submit && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertCircle className="w-5 h-5" />
                  <span>{errors.submit}</span>
                </div>
              </div>
            )}

            {/* Boutons d'action */}
            <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                disabled={isUploading}
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isUploading}
                className="flex items-center gap-2 px-6 py-3 bg-purple-800 text-white rounded-lg hover:bg-purple-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isUploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Upload en cours...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Créer l'image
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreateImagePage;