import type { ReactNode } from "react";
import { Carousel } from "antd";
import image1 from "../assets/ant.png";
import image2 from "../assets/ant.png";
import image3 from "../assets/ant.png";
import image4 from "../assets/ant.png";
import logo from "../assets/logo.png";
interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-2/5  bg-purple-900 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="z-10 relative ">
              {/* Carousel */}
              <div className=" rounded-full flex items-center justify-start ">
                <img
                  src={logo}
                  alt="Hotel Management"
                  className="w-24 h-24 object-cover rounded-full "
            />
          </div>
           <div className="mt-20 max-w-lg">
             <Carousel autoplay autoplaySpeed={5000} effect="fade" className="pb-10">
              <div>
                <h2 className="text-4xl font-bold mb-4 leading-tight">Gestion Hôtelière Simplifiée</h2>
                <p className="text-lg text-purple-200 leading-relaxed mb-8">Gérez vos réservations, chambres et clients en toute simplicité avec notre plateforme intuitive.</p>
                <div className="flex justify-center transform hover:scale-105 transition-transform duration-500">
                  <img src={image1} alt="Hotel Management" className="rounded-2xl shadow-2xl max-h-64 w-full object-cover border-4 border-white/20" />
                </div>
              </div>
              <div>
                <h2 className="text-4xl font-bold mb-4 leading-tight">Expérience Client Améliorée</h2>
                <p className="text-lg text-purple-200 leading-relaxed mb-8">Offrez à vos clients un service de qualité supérieure grâce à nos outils performants.</p>
                <div className="flex justify-center transform hover:scale-105 transition-transform duration-500">
                  <img src={image2} alt="Customer Service" className="rounded-2xl shadow-2xl max-h-64 w-full object-cover border-4 border-white/20" />
                </div>
              </div>
              <div>
                <h2 className="text-4xl font-bold mb-4 leading-tight">Analyses et Rapports</h2>
                <p className="text-lg text-purple-200 leading-relaxed mb-8">Suivez les performances de votre établissement avec des tableaux de bord détaillés.</p>
                <div className="flex justify-center transform hover:scale-105 transition-transform duration-500">
                  <img src={image3} alt="Analytics" className="rounded-2xl shadow-2xl max-h-64 w-full object-cover border-4 border-white/20" />
                </div>
              </div>
              <div>
                <h2 className="text-4xl font-bold mb-4 leading-tight">Sécurité Garantie</h2>
                <p className="text-lg text-purple-200 leading-relaxed mb-8">Vos données et celles de vos clients sont protégées par les meilleurs standards de sécurité.</p>
                <div className="flex justify-center transform hover:scale-105 transition-transform duration-500">
                  <img src={image4} alt="Security" className="rounded-2xl shadow-2xl max-h-64 w-full object-cover border-4 border-white/20" />
                </div>
              </div>
            </Carousel>
           </div>
        </div>
        
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-purple-800 to-indigo-900 mix-blend-multiply" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
        
        <div className="z-10 text-sm text-purple-300">
          © {new Date().getFullYear()} MyHotel Platform. Tous droits réservés.
        </div>
      </div>

      {/* Content Section */}
      <div className="w-full lg:w-3/5 flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
