import { Menu } from "lucide-react";
import Profile from "./Profile";
import Notification from "./Notification"
import SearchComponent from "./SearchComponent"
import { Link } from "react-router-dom";

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  return (
    <div className="w-full flex items-center justify-between bg-pink-100 px-4 py-3 border-b border-gray-200 shadow-md">
      <div className="flex items-center gap-4">
        <button 
          className="text-white lg:hidden"
          onClick={toggleSidebar}
        >
          <Menu size={24} />
        </button>
        <SearchComponent /> 
      </div>
      
      <div className="flex items-center space-x-4  ">   
        <Link to="/admin/dashboard/notifications">
        <Notification />
        </Link> 
        <Profile />
      </div>
    </div>
  );
};

export default Header;               
         
        
