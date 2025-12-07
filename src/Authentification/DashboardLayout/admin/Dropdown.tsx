import { LogOut } from "lucide-react";

const Dropdown = () => {
  const handleLogout = () => {
    console.log("Déconnexion en cours...");
    // Ajoutez ici votre logique de déconnexion réelle
  };

  return (
    <div className="relative">
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-full transition-colors"
      >
        <LogOut className="h-5 w-5" />
        <span className="text-sm font-medium">Se déconnecter</span>
      </button>
    </div>
  );
};

export default Dropdown;
