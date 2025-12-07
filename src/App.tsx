import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import AuthentificationPage from "./Authentification";
import Staffdashboard from "./Authentification/DashboardLayout/Dashboard";
import DashboardLayout from "./Authentification/DashboardLayout/DashboardLoyaout";
import Hotels from "./Authentification/ecran/gestionhotel/gestionhotel";
import Images from "./Authentification/ecran/gestion images/gestionimages";
import CreateHotelForm from "./Authentification/ecran/gestionhotel/Addhotel";
import EdithHotelForm from "./Authentification/ecran/gestionhotel/Edith";
import HotelDetailsPage from "./Authentification/ecran/gestionhotel/view";
import CreateImagePage from "./Authentification/ecran/gestion images/Addimages";
import EdihtImagePage from "./Authentification/ecran/gestion images/Edith";
import UsersTable from "./Authentification/ecran/gestionutilisateurs/gestionutilisateurs";
import UserSettingsPage from "./Authentification/ecran/parametre";
import ForgotPasswordFormpage from "./Authentification/index2";
import ResetPasswordFormpage from "./Authentification/index3";
import RegisterFormpage from "./Authentification/index4";
import DashboardLayoutadmin from "./Authentification/DashboardLayout/DashboardLoyaoutadmin";
import Admindashboard from "./Authentification/DashboardLayout/Dashboard/index1";
import CreateRoomForm from "./Authentification/DashboardLayout/admin/gestionroom/Addroom";
import EdithRoomForm from "./Authentification/DashboardLayout/admin/gestionroom/EdithRoomForm";
import RoomDetailsPage from "./Authentification/DashboardLayout/admin/gestionroom/view";
import CreateApartmentForm from "./Authentification/DashboardLayout/admin/gestionappartement/Addparty";
import EdithApartmentForm from "./Authentification/DashboardLayout/admin/gestionappartement/Edith";
import AppartementDetailsPage from "./Authentification/DashboardLayout/admin/gestionappartement/View";
import CreateEventForm from "./Authentification/DashboardLayout/admin/gestion_des_salle_de_fete/Addeventparty";
import EdithEvenetForm from "./Authentification/DashboardLayout/admin/gestion_des_salle_de_fete/Edth";
import EvntDetailsPage from "./Authentification/DashboardLayout/admin/gestion_des_salle_de_fete/View";
import UsersTables from "./Authentification/DashboardLayout/admin/gestionusers/Userlist";
import CreateUserPage from "./Authentification/DashboardLayout/admin/gestionusers/Addusers";
import HotelReservationAppartementPage from "./Authentification/DashboardLayout/admin/gestionappartement/HotelReservationPage";
import HotelReservationEventpartyPage from "./Authentification/DashboardLayout/admin/gestion_des_salle_de_fete/HotelReservationPage";
import HotelReservationRoomPage from "./Authentification/DashboardLayout/admin/gestionroom/ReservationPage";
import UserSettingsAdminPage from "./Authentification/DashboardLayout/admin/settingpage/settingpageadmin";
import DashboardLayoutreceptionniste from "./Authentification/DashboardLayout/DashboardLayoutreceptionniste";
import Receptionnistedashboard from "./Authentification/DashboardLayout/Dashboard/index3";
import RoomDetailsPagereceptionniste from "./Authentification/DashboardLayout/receptionniste/gestionrooms/view";
import HotelReservationRoomPagereceptionniste from "./Authentification/DashboardLayout/receptionniste/gestionrooms/ReservationPage";
import NotificationsPage from "./Authentification/DashboardLayout/admin/gestion_notification/notification";
import StaticReservationForm from "./Authentification/DashboardLayout/admin/listes_reservation_chambre/Editreservation";
import StaticApartmentReservationForm from "./Authentification/DashboardLayout/admin/listappartemantreservation/StaticApartmentReservationForm";
import StaticPartyHallReservationForm from "./Authentification/DashboardLayout/admin/list-pally-all/StaticPartyHallReservationForm";
import AppartementDetailsPagerecep from "./Authentification/DashboardLayout/receptionniste/gestionappate/View";
import HotelReservationAppartementPagerecep from "./Authentification/DashboardLayout/receptionniste/gestionappate/HotelReservationPage";
import EventPartyDetailsPagerecep from "./Authentification/DashboardLayout/receptionniste/gestionsalle/View";
import HotelReservationEventpartyPagerecep from "./Authentification/DashboardLayout/receptionniste/gestionsalle/HotelReservationPage";
import StaticReservationFormrecep from "./Authentification/DashboardLayout/receptionniste/listes_reservation_chambre/Editreservation";
import StaticApartmentReservationFormrecep from "./Authentification/DashboardLayout/receptionniste/listappartemantreservation/StaticApartmentReservationForm";
import StaticPartyHallReservationFormrecep from "./Authentification/DashboardLayout/receptionniste/list-pally-all/StaticPartyHallReservationForm";
import UserSettingsReceptionistPage from "./Authentification/DashboardLayout/receptionniste/settingpage/settingpageadmin";
import RoomManagementTabs from "./Authentification/DashboardLayout/admin/gestionroom/RoomManagementTabs";
import ApartmentManagementTabs from "./Authentification/DashboardLayout/admin/gestionappartement/ApartmentManagementTabs";
import PartyHallManagementTabs from "./Authentification/DashboardLayout/admin/gestion_des_salle_de_fete/PartyHallManagementTabs";
import RoomManagementTabsRecep from "./Authentification/DashboardLayout/receptionniste/gestionrooms/RoomManagementTabs";
import ApartmentManagementTabsRecep from "./Authentification/DashboardLayout/receptionniste/gestionappate/ApartmentManagementTabs";
import PartyHallManagementTabsRecep from "./Authentification/DashboardLayout/receptionniste/gestionsalle/PartyHallManagementTabs";

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Redirection par défaut vers /login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Page de connexion */}
        <Route path="/login" element={<AuthentificationPage />} />
        <Route path="/forgotpassword" element={<ForgotPasswordFormpage />} />
        <Route path="/reset-password" element={<ResetPasswordFormpage />} />
        <Route path="/register" element={<RegisterFormpage />} />

        {/* Routes protégées après connexion  du staff uniquement */}
        <Route path="/staff/dashboard" element={<DashboardLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<Staffdashboard />} />

          <Route path="hotel">
            <Route index element={<Hotels />} />
            <Route path="new-hotel" element={<CreateHotelForm />} />
            <Route path="edith/:id" element={<EdithHotelForm />} />
            <Route path="details/:id" element={<HotelDetailsPage />} />
            <Route />
          </Route>
          <Route path="images">
            <Route index element={<Images />} />
            <Route path="new-image" element={<CreateImagePage />} />
            <Route
              path="/staff/dashboard/images/edith/:id"
              element={<EdihtImagePage />}
            />
            <Route />
          </Route>
          <Route path="users" element={<UsersTable />} />
          <Route path="settings" element={<UserSettingsPage />} />
        </Route>

        <Route path="/admin/dashboard" element={<DashboardLayoutadmin />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<Admindashboard />} />

          <Route path="room">
            <Route index element={<RoomManagementTabs />} />
            <Route path="new-room" element={<CreateRoomForm />} />
            <Route path="edit/:id" element={<EdithRoomForm />} />
            <Route path="details/:id" element={<RoomDetailsPage />} />
            <Route
              path="new-reservation-room/:id"
              element={<HotelReservationRoomPage />}
            />

            <Route />
          </Route>
          <Route path="appartement">
            <Route index element={<ApartmentManagementTabs />} />
            <Route path="new-appartement" element={<CreateApartmentForm />} />
            <Route path="edith/:id" element={<EdithApartmentForm />} />
            <Route path="details/:id" element={<AppartementDetailsPage />} />
            <Route
              path="new-reservation-appartement/:id"
              element={<HotelReservationAppartementPage />}
            />
            <Route />
          </Route>
          <Route path="eventparty">
            <Route index element={<PartyHallManagementTabs />} />
            <Route path="new-hall" element={<CreateEventForm />} />
            <Route path="edit/:id" element={<EdithEvenetForm />} />
            <Route path="details/:id" element={<EvntDetailsPage />} />
            <Route
              path="new-reservation-hall/:id"
              element={<HotelReservationEventpartyPage />}
            />

            <Route />
          </Route>
          <Route path="users">
            <Route index element={<UsersTables />} />
            <Route path="new-users" element={<CreateUserPage />} />
            <Route />
          </Route>
          <Route path="list-room">
            <Route path="edit/:id" element={<StaticReservationForm />} />
          </Route>
          <Route path="list-apatment">
            <Route
              path="edit/:id"
              element={<StaticApartmentReservationForm />}
            />
          </Route>
          <Route path="list-pally-all">
            <Route
              path="edit/:id"
              element={<StaticPartyHallReservationForm />}
            />
          </Route>
          <Route path="settings" element={<UserSettingsAdminPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        <Route
          path="/receptionniste/dashboard"
          element={<DashboardLayoutreceptionniste />}
        >
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<Receptionnistedashboard />} />

import RoomManagementTabsRecep from "./Authentification/DashboardLayout/receptionniste/gestionrooms/RoomManagementTabs";
import ApartmentManagementTabsRecep from "./Authentification/DashboardLayout/receptionniste/gestionappate/ApartmentManagementTabs";
import PartyHallManagementTabsRecep from "./Authentification/DashboardLayout/receptionniste/gestionsalle/PartyHallManagementTabs";

// ... (inside Routes)

          <Route path="rooms">
            <Route index element={<RoomManagementTabsRecep />} />
            <Route
              path="details/:id"
              element={<RoomDetailsPagereceptionniste />}
            />
            <Route
              path="new-reservation-room/:id"
              element={<HotelReservationRoomPagereceptionniste />}
            />
            <Route />
          </Route>
          <Route path="appartement">
            <Route index element={<ApartmentManagementTabsRecep />} />
            <Route
              path="details/:id"
              element={<AppartementDetailsPagerecep />}
            />
            <Route
              path="new-reservation-appartement/:id"
              element={<HotelReservationAppartementPagerecep />}
            />
            <Route />
          </Route>

          <Route path="eventparty">
            <Route index element={<PartyHallManagementTabsRecep />} />
            <Route
              path="details/:id"
              element={<EventPartyDetailsPagerecep />}
            />
            <Route
              path="new-reservation-hall/:id"
              element={<HotelReservationEventpartyPagerecep />}
            />
            <Route />
          </Route>
          <Route path="list-room">
            <Route path="edit/:id" element={<StaticReservationFormrecep />} />
            <Route />
          </Route>

          <Route path="list-apatment">
            <Route
              path="edit/:id"
              element={<StaticApartmentReservationFormrecep />}
            />
            <Route />
          </Route>
          <Route path="list-pally-all">
            <Route
              path="edit/:id"
              element={<StaticPartyHallReservationFormrecep />}  
            />
            <Route />
          </Route>
                    <Route path="settings" element={<UserSettingsReceptionistPage />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
