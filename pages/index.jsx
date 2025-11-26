import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Staff from "./Staff";

import SuperAdminDashboard from "./SuperAdminDashboard";

import NewEstablishment from "./NewEstablishment";

import EstablishmentDashboard from "./EstablishmentDashboard";

import InviteAdmin from "./InviteAdmin";

import AcceptInvitation from "./AcceptInvitation";

import Home from "./Home";

import EstablishmentUserList from "./EstablishmentUserList";

import ResidentDetail from "./ResidentDetail";

import Residents from "./Residents";

import NewResident from "./NewResident";

import EstablishmentSettings from "./EstablishmentSettings";

import ResidentLifeProfileForm from "./ResidentLifeProfileForm";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Staff: Staff,
    
    SuperAdminDashboard: SuperAdminDashboard,
    
    NewEstablishment: NewEstablishment,
    
    EstablishmentDashboard: EstablishmentDashboard,
    
    InviteAdmin: InviteAdmin,
    
    AcceptInvitation: AcceptInvitation,
    
    Home: Home,
    
    EstablishmentUserList: EstablishmentUserList,
    
    ResidentDetail: ResidentDetail,
    
    Residents: Residents,
    
    NewResident: NewResident,
    
    EstablishmentSettings: EstablishmentSettings,
    
    ResidentLifeProfileForm: ResidentLifeProfileForm,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Staff" element={<Staff />} />
                
                <Route path="/SuperAdminDashboard" element={<SuperAdminDashboard />} />
                
                <Route path="/NewEstablishment" element={<NewEstablishment />} />
                
                <Route path="/EstablishmentDashboard" element={<EstablishmentDashboard />} />
                
                <Route path="/InviteAdmin" element={<InviteAdmin />} />
                
                <Route path="/AcceptInvitation" element={<AcceptInvitation />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/EstablishmentUserList" element={<EstablishmentUserList />} />
                
                <Route path="/ResidentDetail" element={<ResidentDetail />} />
                
                <Route path="/Residents" element={<Residents />} />
                
                <Route path="/NewResident" element={<NewResident />} />
                
                <Route path="/EstablishmentSettings" element={<EstablishmentSettings />} />
                
                <Route path="/ResidentLifeProfileForm" element={<ResidentLifeProfileForm />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}