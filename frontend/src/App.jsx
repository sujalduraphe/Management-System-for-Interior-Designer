import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute, { homePathFor } from "./components/layout/ProtectedRoute";
import { Loading } from "./components/ui";


const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const ClientList = lazy(() => import("./pages/clients/ClientList"));
const ClientForm = lazy(() => import("./pages/clients/ClientForm"));
const ClientDetail = lazy(() => import("./pages/clients/ClientDetail"));
const ProjectList = lazy(() => import("./pages/projects/ProjectList"));
const ProjectForm = lazy(() => import("./pages/projects/ProjectForm"));
const ProjectLayout = lazy(() => import("./pages/projects/ProjectLayout"));
const ProjectOverview = lazy(() => import("./pages/projects/ProjectOverview"));
const ProjectTasks = lazy(() => import("./pages/projects/ProjectTasks"));
const ProjectGallery = lazy(() => import("./pages/projects/ProjectGallery"));
const ProjectBilling = lazy(() => import("./pages/projects/ProjectBilling"));
const TaskList = lazy(() => import("./pages/tasks/TaskList"));
const QuotationList = lazy(() => import("./pages/quotations/QuotationList"));
const QuotationDetail = lazy(() => import("./pages/quotations/QuotationDetail"));
const QuotationForm = lazy(() => import("./pages/quotations/QuotationForm"));
const UserList = lazy(() => import("./pages/users/UserList"));
const Profile = lazy(() => import("./pages/profile/Profile"));
const PortalHome = lazy(() => import("./pages/portal/PortalHome"));
const PortalProject = lazy(() => import("./pages/portal/PortalProject"));
const PortalQuotations = lazy(() => import("./pages/portal/PortalQuotations"));
const PortalQuotationDetail = lazy(() => import("./pages/portal/PortalQuotationDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));

export default function App() {
  const { user } = useAuth();

  return (
    <Suspense fallback={<Loading />}>
    <Routes>
      <Route path="/" element={<Navigate to={user ? homePathFor(user) : "/login"} replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Studio staff (admin + designer) */}
      <Route element={<ProtectedRoute roles={["admin", "designer"]} />}>
        <Route path="/dashboard" element={<AppLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="clients" element={<ClientList />} />
          <Route path="clients/new" element={<ClientForm />} />
          <Route path="clients/:id" element={<ClientDetail />} />
          <Route path="clients/:id/edit" element={<ClientForm />} />

          <Route path="projects" element={<ProjectList />} />
          <Route path="projects/new" element={<ProjectForm />} />
          <Route path="projects/:id/edit" element={<ProjectForm />} />
          <Route path="projects/:id" element={<ProjectLayout />}>
            <Route index element={<ProjectOverview />} />
            <Route path="tasks" element={<ProjectTasks />} />
            <Route path="gallery" element={<ProjectGallery />} />
            <Route path="billing" element={<ProjectBilling />} />
          </Route>

          <Route path="tasks" element={<TaskList />} />

          <Route path="quotations" element={<QuotationList />} />
          <Route path="quotations/new" element={<QuotationForm />} />
          <Route path="quotations/:id" element={<QuotationDetail />} />
          <Route path="quotations/:id/edit" element={<QuotationForm />} />



          <Route path="users" element={<UserList />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Client portal */}
      <Route element={<ProtectedRoute roles={["client"]} />}>
        <Route path="/portal" element={<AppLayout portal />}>
          <Route index element={<PortalHome />} />
          <Route path="projects/:id" element={<PortalProject />} />
          <Route path="quotations" element={<PortalQuotations />} />
          <Route path="quotations/:id" element={<PortalQuotationDetail />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  );
}
