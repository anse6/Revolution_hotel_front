import { useRef } from "react";
import PageTitle from "./../../../component/PageTitle";
import { ChevronDown } from "lucide-react";
import DashboardStats from "./../receptionniste/diagramme/DashboardStats";
import QuickStats from "../receptionniste/diagramme/QuickStats";

import RevenueChart from "../admin/diagramme/RevenueChart";
import PaymentStatsChart from "../admin/diagramme/PaymentStatsChart";
import RecentReservationsTablerecep from "../receptionniste/diagramme/RecentReservationsTable";


const Receptionnistedashboard = () => {
  const fullDashboardRef = useRef<HTMLDivElement>(null);

  const scrollToFullDashboard = () => {
    if (fullDashboardRef.current) {
      const offsetTop = fullDashboardRef.current.offsetTop;
      window.scrollTo({
        top: offsetTop + 850,
        behavior: "smooth",
      });
    }
  };

  return (
    <>
      <PageTitle>Tableau de bord</PageTitle>

      <div className="fixed top-5 right-5 z-50 md:hidden ">
        <button
          onClick={scrollToFullDashboard}
          className="bg-white shadow-lg p-2 rounded-full hover:bg-gray-100 transition translate-y-148"
          aria-label="Aller en bas"
        >
          <ChevronDown size={24} className="text-purple-700 animate-bounce" />
        </button>
      </div>

      <div className="mt-6 w-full px-2 sm:px-4 md:px-6">
        <div className="w-full">
          <DashboardStats />
        </div>

        <div className="w-full translate-y-3"></div>

        <div className="grid grid-cols-3 gap-4 lg:gap-6 mb-4 translate-y-5">
          <div className="col-span-2 w-full min-w-0">
            <RevenueChart />
          </div>
          <div className="col-span-1 w-full min-w-0">
            <PaymentStatsChart />
          </div>
        </div>
        <div
          ref={fullDashboardRef}
          className="w-full mt-10 sm:mt-16 md:mt-8 tralnslate-y-100"
        >
          <QuickStats />
        </div>
        <div
          ref={fullDashboardRef}
          className="w-full mt-10 sm:mt-16 md:mt-8 tralnslate-y-100"
        >
          <RecentReservationsTablerecep />
        </div>
      </div>
    </>
  );
};
export default Receptionnistedashboard;
