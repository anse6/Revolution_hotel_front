// src/Components/Sidebar/Sidebar.tsx
import { useEffect } from "react";
import {
  LayoutDashboard,
  Settings,
  Star,
  Heart,
  TrendingUp,
  BedDouble,
  Building2,
  PartyPopper,
} from "lucide-react";
import logo from "./../../../assets/logo.png";
import { NavLink, useLocation } from "react-router-dom";

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  path: string;
  onClick?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  label,
  path,
  onClick,
}) => {
  return (
    <NavLink to={path}>
      {({ isActive }) => (
        <button
          className={`flex items-center cursor-pointer gap-3 px-4 py-3 w-full rounded-lg transition-all duration-300 ${
            isActive
              ? "bg-gradient-to-r from-purple-400 to-pink-400 text-white shadow-lg transform scale-105"
              : "text-purple-200 hover:bg-purple-700 hover:text-white hover:transform hover:scale-102"
          }`}
          onClick={onClick}
        >
          <div className={`p-1 rounded-lg ${isActive ? "bg-white/20" : ""}`}>
            {icon}
          </div>
          <span className={`${isActive ? "font-semibold" : "font-medium"}`}>
            {label}
          </span>
        </button>
      )}
    </NavLink>
  );
};

const Sidebar: React.FC<{
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}> = ({ isOpen, setIsOpen }) => {
  const location = useLocation();

  // Ferme le menu quand l'URL change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname, setIsOpen]);

  const menuItems = [
    {
      id: "home",
      label: "Tableau de bord",
      icon: <LayoutDashboard size={20} />,
    },
    {
      id: "rooms",
      label: "Gestion chambre",
      icon: <BedDouble size={20} />, // gestion des chambres
    },
    {
      id: "appartement",
      label: "Gestion apartment",
      icon: <Building2 size={20} />, // gestion des appartements
    },
    {
      id: "eventparty",
      label: "Gestion salle fête",
      icon: <PartyPopper size={20} />, // gestion des salles de fête
    },
    {
      id: "settings",
      label: "Paramètres",
      icon: <Settings size={20} />,
    },
  ];

  const dashboardStats = [
    { icon: TrendingUp, value: "24", label: "Hôtels" },
    { icon: Star, value: "4.9", label: "Rating" },
    { icon: Heart, value: "98%", label: "Satisfaction" },
  ];

  // Ferme le menu en cliquant sur l'overlay
  const handleOverlayClick = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Overlay pour mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 bg-opacity-30 z-40"
          onClick={handleOverlayClick}
        />
      )}

      {/* Sidebar */}
      <div
        className={`${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } fixed lg:sticky top-0 left-0 h-screen w-64 bg-purple-800 border-r border-purple-700 z-40 transition-transform duration-300 flex flex-col shadow-2xl`}
      >
        {/* Logo et titre avec effet holographique similaire */}
        <div className="flex flex-col gap-4 p-6 border-b border-purple-700 relative">
          {/* Effet de brillance animé (comme dans votre sidebar de connexion) */}
          <div className="absolute -top-2 -right-2 w-16 h-16 bg-white opacity-5 rounded-full animate-pulse" />

          <div className="flex items-center gap-4 relative z-10">
            <img src={logo} alt="Logo" className="w-14 h-14" />
            <h1 className="text-2xl font-bold text-white drop-shadow-lg">
              ANSE DEV
            </h1>
          </div>

          {/* Sous-titre (similaire à votre sidebar de connexion) */}
          <div className="text-center">
            <p className="text-purple-200 text-sm font-medium">
              Dashboard Receptionniste
            </p>
            <p className="text-purple-300 text-xs">Gestion hôtelière moderne</p>
          </div>
        </div>

        {/* Menu Items */}
        <div className="flex flex-col gap-2 p-4 flex-1 overflow-y-auto">
          {menuItems.map((item) => (
            <SidebarItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              path={`/receptionniste/dashboard/${item.id}`}
              onClick={() => setIsOpen(false)}
            />
          ))}
        </div>

        {/* Section stats en bas (similaire à votre sidebar de connexion) */}
        <div className="p-4 border-t border-purple-700">
          <div className="grid grid-cols-3 gap-2">
            {dashboardStats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="w-10 h-10 mx-auto mb-1 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <stat.icon size={16} className="text-white" />
                </div>
                <div className="text-sm font-bold text-white">{stat.value}</div>
                <div className="text-xs text-purple-200">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Effet de lueur en bas (comme dans votre sidebar de connexion) */}
          <div className="mt-4 w-full h-1 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-40 animate-pulse" />
        </div>
      </div>

      <style>{`
        @keyframes bounce-slow {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
      `}</style>
    </>
  );
};

export default Sidebar;
