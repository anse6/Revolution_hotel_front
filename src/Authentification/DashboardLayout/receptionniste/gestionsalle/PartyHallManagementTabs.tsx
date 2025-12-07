import React from 'react';
import { Tabs, ConfigProvider } from 'antd';
import { PartyPopper, ClipboardList } from 'lucide-react';
import EventHallsPagerecep from './Party-list';
import PartyHallReservationsTablerecep from '../list-pally-all/PartyHallReservationsTable';
import PageTitle from '../../../../component/PageTitle';

const PartyHallManagementTabs: React.FC = () => {
  const items = [
    {
      key: '1',
      label: (
        <span className="flex items-center gap-2 px-2 text-base">
          <PartyPopper size={20} />
          Gestion des Salles de Fête
        </span>
      ),
      children: <EventHallsPagerecep />,
    },
    {
      key: '2',
      label: (
        <span className="flex items-center gap-2 px-2 text-base">
          <ClipboardList size={20} />
          Liste des Réservations
        </span>
      ),
      children: <PartyHallReservationsTablerecep />,
    },
  ];

  return (
    <div className="p-3">
      <PageTitle>Gestion des Salles de Fête</PageTitle>
      <div className="bg-white p-6 mt-6">
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#9333ea', // purple-600
            },
            components: {
              Tabs: {
                itemSelectedColor: '#ffffff',
                itemColor: '#4b5563', // gray-600
                titleFontSize: 16,
              },
            },
          }}
        >
          <Tabs 
            defaultActiveKey="1" 
            items={items} 
            type="card"
            size="large"
            className="custom-tabs-purple"
          />
        </ConfigProvider>
      </div>
      <style>{`
        .custom-tabs-purple .ant-tabs-tab {
          background: #f3f4f6;
          border: 1px solid #e5e7eb;
          border-radius: 8px 8px 0 0;
          margin-right: 6px;
          transition: all 0.3s;
        }
        .custom-tabs-purple .ant-tabs-tab-active {
          background: #9333ea !important;
          border-color: #9333ea !important;
        }
        .custom-tabs-purple .ant-tabs-tab-active .ant-tabs-tab-btn {
          color: white !important;
        }
        .custom-tabs-purple .ant-tabs-nav::before {
          border-bottom: 1px solid #e5e7eb;
        }
      `}</style>
    </div>
  );
};

export default PartyHallManagementTabs;
