import React, { useState, useEffect } from "react";
import { Users, Store } from "lucide-react";
import axios from "axios";
import { Spin } from "antd"; // ✅ Loader Ant Design
import StatCard from "./StatsCard";
import StatsCarousel from "./StatsCarousel";
import type { StatCardProps } from "./StatsCard";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface StatsData {
  hotels: { count: number; change: number };
  admins: { count: number; change: number };
  activeAdmins: { count: number; change: number };
  receptionists: { count: number; change: number };
}

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
  },
});

const DashboardStats: React.FC = () => {
  const [statsData, setStatsData] = useState<StatsData>({
    hotels: { count: 0, change: 12.5 },
    admins: { count: 0, change: -2.1 },
    activeAdmins: { count: 0, change: 8.7 },
    receptionists: { count: 0, change: 23.4 },
  });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearMessages = () => {
    setTimeout(() => {
      setSuccessMessage(null);
      setErrorMessage(null);
    }, 3000);
  };

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setErrorMessage(null);

      let tempStats = { ...statsData };
      let errorMessages: string[] = [];

      try {
        const [hotelRes, adminRes, activeAdminRes, receptionistRes] =
          await Promise.all([
            axios
              .get(`${API_BASE_URL}/api/auth/hotel/count`, getAuthHeaders())
              .catch((err) => ({
                data: { total_hotels: 0 },
                error:
                  err.response?.data?.error ||
                  "Erreur lors du chargement du nombre d'hôtels",
              })),
            axios
              .get(`${API_BASE_URL}/api/auth/admin/count`, getAuthHeaders())
              .catch((err) => ({
                data: { total_admins: 0 },
                error:
                  err.response?.data?.error ||
                  "Erreur lors du chargement du nombre d'admins",
              })),
            axios
              .get(
                `${API_BASE_URL}/api/auth/admin/active/count`,
                getAuthHeaders()
              )
              .catch((err) => ({
                data: { active_admins: 0 },
                error:
                  err.response?.data?.error ||
                  "Erreur lors du chargement du nombre d'admins actifs",
              })),
            axios
              .get(
                `${API_BASE_URL}/api/auth/receptionist/count`,
                getAuthHeaders()
              )
              .catch((err) => ({
                data: { total_receptionists: 0 },
                error:
                  err.response?.data?.error ||
                  "Erreur lors du chargement du nombre de réceptionnistes",
              })),
          ]);

        if ("error" in hotelRes) errorMessages.push(hotelRes.error);
        if ("error" in adminRes) errorMessages.push(adminRes.error);
        if ("error" in activeAdminRes) errorMessages.push(activeAdminRes.error);
        if ("error" in receptionistRes)
          errorMessages.push(receptionistRes.error);

        tempStats = {
          hotels: {
            count: hotelRes.data.total_hotels ?? 0,
            change: statsData.hotels.change,
          },
          admins: {
            count: adminRes.data.total_admins ?? 0,
            change: statsData.admins.change,
          },
          activeAdmins: {
            count: activeAdminRes.data.active_admins ?? 0,
            change: statsData.activeAdmins.change,
          },
          receptionists: {
            count: receptionistRes.data.total_receptionists ?? 0,
            change: statsData.receptionists.change,
          },
        };

        setStatsData(tempStats);

        if (errorMessages.length > 0) {
          setErrorMessage(errorMessages.join("; "));
        } else {
          setSuccessMessage("");
        }
        clearMessages();
      } catch (err: any) {
        setErrorMessage(
          err.response?.data?.error ||
            "Erreur lors du chargement des statistiques"
        );
        clearMessages();
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const stats: StatCardProps[] = [
    {
      title: "Nombre d'hôtels",
      value: statsData.hotels.count.toString(),
      change: statsData.hotels.change,
      icon: (
        <div className="bg-green-100 p-2 rounded-md">
          <Store size={20} className="text-green-500" />
        </div>
      ),
      barColor: "bg-green-500",
      period: "depuis cette année",
    },
    {
      title: "Nombre d'admins",
      value: statsData.admins.count.toString(),
      change: statsData.admins.change,
      icon: (
        <div className="bg-purple-100 p-2 rounded-md">
          <Users size={20} className="text-purple-500" />
        </div>
      ),
      barColor: "bg-purple-500",
      period: "depuis cette année",
    },
    {
      title: "Nombre d'admins actifs",
      value: statsData.activeAdmins.count.toString(),
      change: statsData.activeAdmins.change,
      icon: (
        <div className="bg-blue-100 p-2 rounded-md">
          <Users size={20} className="text-blue-400" />
        </div>
      ),
      barColor: "bg-blue-400",
      period: "depuis cette année",
    },
    {
      title: "Nombre de réceptionnistes",
      value: statsData.receptionists.count.toString(),
      change: statsData.receptionists.change,
      icon: (
        <div className="bg-indigo-100 p-2 rounded-md">
          <Users size={20} className="text-indigo-500" />
        </div>
      ),
      barColor: "bg-indigo-500",
      period: "depuis cette année",
    },
  ];

  return (
    <div className="relative">
      {/* ✅ Messages de succès/erreur */}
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

      {/* ✅ Grilles avec chargement individuel sans changer le style original */}
      <div className="hidden lg:grid lg:grid-cols-4 gap-4">
        {stats.map((stat, index) =>
          loading ? (
            <div
              key={index}
              className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg"
            >
              <Spin size="large" tip="Chargement..." />
            </div>
          ) : (
            <StatCard key={index} {...stat} />
          )
        )}
      </div>

      <div className="hidden sm:grid sm:grid-cols-2 lg:hidden gap-4">
        {stats.map((stat, index) =>
          loading ? (
            <div
              key={index}
              className="flex justify-center items-center h-[150px] bg-gray-50 rounded-lg"
            >
              <Spin size="large" tip="Chargement..." />
            </div>
          ) : (
            <StatCard key={index} {...stat} />
          )
        )}
      </div>

      <div className="block sm:hidden">
        {loading ? (
          <div className="flex justify-center py-8">
            <Spin size="large" tip="Chargement..." />
          </div>
        ) : (
          <StatsCarousel stats={stats} />
        )}
      </div>
    </div>
  );
};

export default DashboardStats;
