import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // `${API_BASE_URL}/api/auth/hotel/create`
import {
  Star,
  MapPin,
  Wifi,
  Car,
  Coffee,
  Waves,
  Dumbbell,
  Utensils,
  Shield,
  Users,
  Share2,
  Heart,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Bed,
  Maximize,
} from 'lucide-react';

interface Hotel {
  id: number;
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  website: string | null;
  description: string | null;
  number_of_stars: number;
  logo: string;
  admin_name: string | null;
  created_at: string;
}

const HotelDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');

  // Données simulées pour les champs manquants
  const fallbackImages = [
    hotel?.logo || 'https://via.placeholder.com/1400x800?text=Hotel+Image',
    'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80',
  ];

  const roomTypes = [
    {
      name: 'Chambre Deluxe',
      size: '35m²',
      beds: '1 lit king-size',
      amenities: ['Vue ville', 'Balcon privé', 'WiFi gratuit', 'Minibar'],
      price: '185,000 FCFA',
      image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Suite Junior',
      size: '55m²',
      beds: '1 lit king-size',
      amenities: ['Vue panoramique', 'Salon séparé', 'Baignoire', 'Service étage'],
      price: '285,000 FCFA',
      image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Suite Présidentielle',
      size: '85m²',
      beds: '1 lit king-size + salon',
      amenities: ['Terrasse privée', 'Jacuzzi', 'Butler service', 'Cuisine équipée'],
      price: '450,000 FCFA',
      image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
    },
  ];

  const services = [
    { icon: Wifi, name: 'WiFi Premium', description: 'Internet très haut débit gratuit', category: 'tech' },
    { icon: Car, name: 'Valet Parking', description: 'Service voiturier gratuit', category: 'transport' },
    { icon: Coffee, name: 'Restaurant Gourmet', description: 'Cuisine internationale primée', category: 'dining' },
    { icon: Waves, name: 'Piscine Infinity', description: 'Piscine à débordement avec vue', category: 'leisure' },
    { icon: Dumbbell, name: 'Spa & Fitness', description: 'Centre wellness complet', category: 'wellness' },
    { icon: Shield, name: 'Sécurité 24/7', description: 'Surveillance et sécurité renforcée', category: 'security' },
    { icon: Users, name: 'Concierge VIP', description: 'Service personnalisé premium', category: 'service' },
    { icon: Utensils, name: 'Room Service', description: 'Service en chambre gastronomique', category: 'dining' },
  ];

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        setLoading(true);
        setError('');

        const accessToken = sessionStorage.getItem('access_token');
        if (!accessToken) {
          setError('Vous devez être connecté pour voir les détails de l’hôtel.');
          navigate('/login'); // Rediriger vers la page de connexion
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/auth/hotel/${id}`, {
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

        const hotelData = await response.json();
        setHotel(hotelData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement des détails de l’hôtel');
      } finally {
        setLoading(false);
      }
    };

    fetchHotel();
  }, [id, navigate]);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % fallbackImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + fallbackImages.length) % fallbackImages.length);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-800 border-t-transparent"></div>
          <span className="text-gray-600">Chargement des détails de l’hôtel...</span>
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

  if (!hotel) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center text-gray-600">Aucun hôtel trouvé.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header premium avec gradient */}
      <div className="bg-gradient-to-r from-purple-800 to-purple-900 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/staff/dashboard/hotel" className="flex items-center gap-2 text-white hover:text-white mb-4">
              <div className="text-sm text-white mb-3">
                Hôtels &gt; Afficher les détails
              </div>
            </Link>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className={`p-3 rounded-full transition-all duration-300 ${
                  isFavorite ? 'bg-red-500 text-white shadow-lg scale-110' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
              <button className="p-3 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors">
                <Share2 className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section avec galerie */}
        <div className="relative mb-12 rounded-3xl overflow-hidden shadow-2xl">
          <div className="relative h-[60vh] bg-gray-900">
            <img
              src={fallbackImages[currentImageIndex]}
              alt={`${hotel.name} - Image ${currentImageIndex + 1}`}
              className="w-full h-full object-cover"
            />
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            {/* Informations sur l'image */}
            <div className="absolute bottom-8 left-8 text-white">
              <h1 className="text-4xl sm:text-5xl font-bold mb-4">{hotel.name}</h1>
              <div className="flex items-center gap-6 text-lg">
                <div className="flex items-center gap-2">
                  {renderStars(hotel.number_of_stars)}
                  <span className="font-medium">{hotel.number_of_stars} étoiles</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  <span>
                    {hotel.city}, {hotel.country}
                  </span>
                </div>
              </div>
            </div>
          </div>
          {/* Navigation des images */}
          <button
            onClick={prevImage}
            className="absolute left-6 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-300 hover:scale-110"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextImage}
            className="absolute right-6 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-300 hover:scale-110"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          {/* Miniatures */}
          <div className="absolute bottom-6 right-6 flex gap-2">
            {fallbackImages.slice(0, 4).map((image, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`w-16 h-12 rounded-lg overflow-hidden transition-all duration-300 ${
                  index === currentImageIndex ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <img src={image} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
            {fallbackImages.length > 4 && (
              <div className="w-16 h-12 bg-black/50 backdrop-blur-sm rounded-lg flex items-center justify-center text-white text-xs font-medium">
                +{fallbackImages.length - 4}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contenu principal */}
          <div className="lg:col-span-2 space-y-8">
            {/* Navigation par onglets */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="flex border-b border-gray-200">
                {[
                  { id: 'overview', label: 'Aperçu', icon: Star },
                  { id: 'rooms', label: 'Chambres', icon: Bed },
                  { id: 'services', label: 'Services', icon: Coffee },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 font-medium transition-all duration-300 ${
                      selectedTab === tab.id ? 'bg-purple-800 text-white' : 'text-gray-600 hover:text-purple-800 hover:bg-purple-50'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="p-8">
                {/* Onglet Aperçu */}
                {selectedTab === 'overview' && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">À propos de l'hôtel</h2>
                      <p className="text-gray-700 leading-relaxed text-lg">{hotel.description || 'Aucune description disponible.'}</p>
                      <div className="mt-4">
                        <h3 className="text-xl font-semibold text-gray-900">Administrateur</h3>
                        <p className="text-gray-600">{hotel.admin_name || 'Non spécifié'}</p>
                      </div>
                      <div className="mt-4">
                        <h3 className="text-xl font-semibold text-gray-900">Contact</h3>
                        <p className="text-gray-600">Téléphone: {hotel.phone}</p>
                        {hotel.website && (
                          <p className="text-gray-600">
                            Site web: <a href={hotel.website} target="_blank" rel="noopener noreferrer" className="text-purple-800 hover:underline">{hotel.website}</a>
                          </p>
                        )}
                        <p className="text-gray-600">Adresse: {hotel.address}, {hotel.city}, {hotel.country}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Onglet Chambres */}
                {selectedTab === 'rooms' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Types de chambres</h2>
                    {roomTypes.map((room, index) => (
                      <div key={index} className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow duration-300">
                        <div className="flex flex-col sm:flex-row">
                          <div className="sm:w-1/3">
                            <img src={room.image} alt={room.name} className="w-full h-48 sm:h-full object-cover" />
                          </div>
                          <div className="sm:w-2/3 p-6">
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{room.name}</h3>
                                <div className="flex items-center gap-4 text-gray-600 mb-3">
                                  <div className="flex items-center gap-1">
                                    <Maximize className="w-4 h-4" />
                                    <span>{room.size}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Bed className="w-4 h-4" />
                                    <span>{room.beds}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-bold text-purple-800">{room.price}</div>
                                <div className="text-gray-600 text-sm">par nuit</div>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 mb-4">
                              {room.amenities.map((amenity, i) => (
                                <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                                  <CheckCircle className="w-4 h-4 text-green-500" />
                                  <span>{amenity}</span>
                                </div>
                              ))}
                            </div>
                            <button className="w-full sm:w-auto bg-purple-800 text-white px-6 py-2 rounded-lg hover:bg-purple-900 transition-colors">
                              Réserver cette chambre
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Onglet Services */}
                {selectedTab === 'services' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Services et équipements</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {services.map((service, index) => (
                        <div
                          key={index}
                          className="group p-6 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 hover:from-purple-50 hover:to-purple-100 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                        >
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-white rounded-xl shadow-sm group-hover:bg-purple-800 group-hover:text-white transition-all duration-300">
                              <service.icon className="w-6 h-6 text-purple-800 group-hover:text-white transition-colors" />
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-900 mb-2 group-hover:text-purple-900 transition-colors">{service.name}</h3>
                              <p className="text-gray-600 group-hover:text-gray-700 transition-colors">{service.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Sidebar supprimée car non utilisée */}
        </div>
      </div>
    </div>
  );
};

export default HotelDetailsPage;