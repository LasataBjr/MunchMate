import { createBrowserRouter } from "react-router-dom";

import PublicLayout from "../components/layout/PublicLayout";
import CustomerLayout from "../components/layout/CustomerLayout";
import AdminLayout from "../components/layout/AdminLayout";

//Public Pages
import HomePage from "../features/public/home/HomePage";
import AboutPage from '../features/public/about/AboutPage';
import MachineCatalogPage from "../features/public/machine-catalog/MachineCatalogPage";
import MachineDetailsPage from "../features/public/machine-details/MachineDetailsPage";
import ContactPage from "../features/public/contact/ContactPage";
import EnquiryPage from "../features/public/enquiries/EnquiryPage";
import NotFoundPage from "../features/public/not-found/NotFoundPage";
import PrivacyPage from "../features/public/privacy/PrivacyPage";
import TermsPage from "../features/public/terms-conditions/TermsPage";

//Authentication
import ProtectedRoute from "../features/auth/components/ProtectedRoute";
import LoginPage from "../features/auth/login/LoginPage";
import RegisterPage from "../features/auth/register/RegisterPage";

//Customer Portal
import DashboardPage from '../features/customer/dashboard/DashboardPage'
import MyEnquiriesPage from "../features/customer/enquiries/MyEnquiryPage";
import MyEnquiryDetailsPage from "../features/customer/enquiries/MyEnquiryDetailsPage";
import MyQuotationsPage from '../features/customer/quotations/MyQuotationsPage';
import MyQuotationDetailsPage from '../features/customer/quotations/MyQuotationDetailsPage';
import MyOrdersPage from '../features/customer/orders/MyOrdersPage'
import OrderDetailsPage from '../features/customer/orders/OrderDetailsPage'
import MyProfilePage from "../features/customer/profile/MyProfilePage";
import MyPaymentsPage from '../features/customer/payments/MyPaymentPage';
import MyDeliveriesPage from '../features/customer/deliveries/MyDeliveriesPage';
import DeliveryDetailsPage from '../features/customer/deliveries/DeliveryDetailsPage'

//Admin Portal
import AdminDashboardPage from "../features/admin/dashboard/AdminDashboardPage";
import MachineModelsPage from "../features/admin/machine-models/MachineModelsPage";
import CreateMachineModelPage from "../features/admin/machine-models/CreateMachineModelPage";
import EditMachineModelPage from "../features/admin/machine-models/EditMachineModelPage";
import MachineCategoriesPage from "../features/admin/machine-categories/MachineCategoriesPage";
import CustomersPage from "../features/admin/customers/CustomersPage";
import CustomerDetailsPage from "../features/admin/customers/CustomerDetailsPage";
import EnquiriesPage from "../features/admin/enquiries/EnquiriesPage";
import EnquiryDetailsPage from "../features/admin/enquiries/EnquiryDetailsPage";
import QuotationListPage from "../features/admin/quotations/QuotationListPage";
import QuotationDetailsPage from "../features/admin/quotations/QuotationDetailsPage";
import CreateQuotationPage from "../features/admin/quotations/CreateQuotationPage";
import EditQuotationPage from "../features/admin/quotations/EditQuotationPage";
import AdminOrdersPage from "../features/admin/orders/AdminOrdersPage";
import AdminCreateOrderPage from "../features/admin/orders/AdminCreateOrderPage";
import AdminOrderDetailsPage from "../features/admin/orders/AdminOrderDetailsPage";
import AdminPaymentsPage from "../features/admin/payments/AdminPaymentsPage";
import AdminInventoryPage from "../features/admin/machine-inventory/AdminInventoryPage";
import AdminDeliveriesPage from "../features/admin/deliveries/AdminDeliveriesPage";
import AdminCreateDeliveryPage from "../features/admin/deliveries/AdminCreateDeliveryPage";
import AdminDeliveryDetailsPage from "../features/admin/deliveries/AdminDeliveryDetailsPage";
import InstallationsPage from "../features/admin/installations/InstallationsPage";
import CreateInstallationPage from "../features/admin/installations/CreateInstallationPage";
import InstallationDetailsPage from "../features/admin/installations/InstallationDetailsPage";
import StaffPage from "../features/admin/staff/StaffPage";
import CreateStaffPage from "../features/admin/staff/CreateStaffPage";
import EditStaffPage from "../features/admin/staff/EditStaffPage";
import StaffDetailsPage from "../features/admin/staff/StaffDetailsPage";
import SettingsPage from "../features/admin/settings/SettingsPage";
import ContactMessagesPage from "../features/admin/contact/ContactMessagePage";

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/machines", element: <MachineCatalogPage /> },
      {
        path: "/machines/:machineId",
        element: <MachineDetailsPage />,
      },
      { path: "/contact", element: <ContactPage /> },
      { path: "/enquiries/new", element: <EnquiryPage />,},
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/privacy", element: <PrivacyPage /> },
      { path: "/terms", element: <TermsPage /> },
    ],
  },
  {
    element: <ProtectedRoute requiredRole="Customer"/>,
    children: [
      {
        path: "/customer",
        element: <CustomerLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          
          { path: "enquiries", element: <MyEnquiriesPage /> },
          { path: "enquiries/:id", element: <MyEnquiryDetailsPage /> },

          {path: "quotations", element: <MyQuotationsPage /> },
          { path: "quotations/:id", element: <MyQuotationDetailsPage  /> },
          
          { path: 'orders', element: <MyOrdersPage /> },
          { path: 'orders/:id', element: <OrderDetailsPage /> },

          { path: "payments", element: <MyPaymentsPage /> },
          
          { path: "deliveries", element: <MyDeliveriesPage /> },
          { path: "deliveries/:id", element: <DeliveryDetailsPage  /> },

          
          { path: "profile", element: <MyProfilePage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute requiredRole="Admin"/>,
    children: [
    {
      path: "/admin",
      element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          
          { path: "machines", element: <MachineModelsPage /> },
          { path: "machines/new", element: <CreateMachineModelPage /> },
          { path: "machines/:id/edit", element: <EditMachineModelPage /> },
          { path: "machine-categories", element: <MachineCategoriesPage />},
          
          { path: "inventory", element: <AdminInventoryPage/>},

          { path: "customers", element: <CustomersPage /> },
          { path: "customers/:id", element: <CustomerDetailsPage /> },

          { path: "enquiries", element: <EnquiriesPage /> },
          { path: "enquiries/:id", element: <EnquiryDetailsPage /> },
          
          { path: "quotations", element: <QuotationListPage /> },
          { path: "quotations/create", element: <CreateQuotationPage /> },
          { path: "quotations/:id/edit", element: <EditQuotationPage /> },
          { path: "quotations/:id", element: <QuotationDetailsPage /> },

          { path: "orders", element: <AdminOrdersPage /> },
          { path: "orders/create", element: <AdminCreateOrderPage /> },
          { path: "orders/:id", element: <AdminOrderDetailsPage /> },

          { path: "payments", element: <AdminPaymentsPage /> },

          { path: "contact-messages", element: <ContactMessagesPage /> },


          { path: "deliveries", element: <AdminDeliveriesPage /> },
          { path: "deliveries/create", element: <AdminCreateDeliveryPage /> },
          { path: "deliveries/:id", element: <AdminDeliveryDetailsPage /> },
          
          { path: "installations", element: <InstallationsPage /> },
          { path: "installations/create", element: <CreateInstallationPage /> },
          { path: "installations/:id", element: <InstallationDetailsPage /> },
          
          { path: "staff", element: <StaffPage /> },
          { path: "staff/new", element: <CreateStaffPage /> },
          { path: "staff/:id/edit", element: <EditStaffPage /> },
          { path: "staff/:id", element: <StaffDetailsPage /> },

          { path: "settings", element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage />  },
]);