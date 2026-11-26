import { Navigate, Route, Routes } from "react-router-dom";
import { getToken, getUser, homeFor } from "./api";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import ClientDetail from "./pages/ClientDetail";
import ClientForm from "./pages/ClientForm";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import ProjectForm from "./pages/ProjectForm";
import Tasks from "./pages/Tasks";
import Quotations from "./pages/Quotations";
import QuotationDetail from "./pages/QuotationDetail";
import QuotationForm from "./pages/QuotationForm";
import Users from "./pages/Users";
import Profile from "./pages/Profile";
import Portal from "./pages/Portal";
import PortalProject from "./pages/PortalProject";
import PortalQuotations from "./pages/PortalQuotations";
import PortalQuotation from "./pages/PortalQuotation";
import NotFound from "./pages/NotFound";

const STAFF = ["admin", "designer"];

export default function App() {
  const user = getUser();
  const home = getToken() && user ? homeFor(user) : "/login";

  return (
    <Routes>
      <Route path="/" element={<Navigate to={home} />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Studio staff pages (admin + designer). Layout = sidebar menu + login check */}
      <Route element={<Layout roles={STAFF} />}>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/clients" element={<Clients />} />
        <Route path="/clients/new" element={<ClientForm />} />
        <Route path="/clients/:id" element={<ClientDetail />} />
        <Route path="/clients/:id/edit" element={<ClientForm />} />

        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/new" element={<ProjectForm />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/projects/:id/edit" element={<ProjectForm />} />

        <Route path="/tasks" element={<Tasks />} />

        <Route path="/quotations" element={<Quotations />} />
        <Route path="/quotations/new" element={<QuotationForm />} />
        <Route path="/quotations/:id" element={<QuotationDetail />} />
        <Route path="/quotations/:id/edit" element={<QuotationForm />} />

        <Route path="/users" element={<Users />} />
      </Route>

      {/* Client portal pages */}
      <Route element={<Layout roles={["client"]} />}>
        <Route path="/portal" element={<Portal />} />
        <Route path="/portal/projects/:id" element={<PortalProject />} />
        <Route path="/portal/quotations" element={<PortalQuotations />} />
        <Route path="/portal/quotations/:id" element={<PortalQuotation />} />
      </Route>

      {/* Profile is shared by everyone */}
      <Route element={<Layout />}>
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
