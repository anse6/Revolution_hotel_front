import React from 'react';
import { ResponsiveContainer, Cell, PieChart, Pie, Tooltip } from 'recharts';
import { Sparkles } from 'lucide-react';

// Données des revenus hôteliers
const hotelRevenueData = [
  { name: 'Chambre', revenus: 450000, color: '#22c55e' },
  { name: 'Salle de fete', revenus: 380000, color: '#3b82f6' },
  { name: 'Appartement', revenus: 520000, color: '#a855f7' },  
];

// Données pour le graphique circulaire
const pieData = hotelRevenueData.map((hotel) => ({
  name: hotel.name,
  value: hotel.revenus,
}));

// Tooltip personnalisé
const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-black/80 backdrop-blur-xl p-4 rounded-2xl shadow-xl border border-purple-400/30">
        <p className="font-bold text-white">{payload[0].name}</p>
        <p className="text-purple-300">
          Revenus: <span className="font-bold text-white">
            {new Intl.NumberFormat('fr-FR', { 
              style: 'currency', 
              currency: 'EUR' 
            }).format(payload[0].value)}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

const HotelRevenueDashboard: React.FC = () => {
  return (
      <div className="bg-white rounded-2xl p-6 shadow-lg w-full  ">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <Sparkles className="mr-3 text-purple-800" />
          Répartition des Revenus
        </h2>

        {/* Graphique circulaire */}
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              outerRadius={140}
              innerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {hotelRevenueData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomPieTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    
  );
};

export default HotelRevenueDashboard;
