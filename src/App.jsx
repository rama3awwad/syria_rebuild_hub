import { Navigate, Route, Routes } from "react-router-dom";
import DemoWalkthroughBar from "./components/demo/DemoWalkthroughBar.jsx";
import RoleSelection from "./pages/RoleSelection.jsx";
import BeneficiaryHome from "./pages/beneficiary/Home.jsx";
import BeneficiaryPersonalInfo from "./pages/beneficiary/PersonalInfo.jsx";
import BeneficiaryPropertyInfo from "./pages/beneficiary/PropertyInfo.jsx";
import BeneficiaryServices from "./pages/beneficiary/Services.jsx";
import ProviderProfile from "./pages/provider/ProviderProfile.jsx";
import ProviderHome from "./pages/provider/ProviderHome.jsx";
import ProviderOrders from "./pages/provider/ProviderOrders.jsx";
import GovernmentGisMap from "./pages/government/GisMap.jsx";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<RoleSelection />} />
        <Route path="/beneficiary/home" element={<BeneficiaryHome />} />
        <Route path="/beneficiary/personal-info" element={<BeneficiaryPersonalInfo />} />
        <Route path="/beneficiary/property-info" element={<BeneficiaryPropertyInfo />} />
        <Route path="/beneficiary/services" element={<BeneficiaryServices />} />
        <Route path="/provider/profile" element={<ProviderProfile />} />
        <Route path="/provider/home" element={<ProviderHome />} />
        <Route path="/provider/orders" element={<ProviderOrders />} />
        <Route path="/government/gis" element={<GovernmentGisMap />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <DemoWalkthroughBar />
    </>
  );
}
