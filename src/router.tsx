import { createBrowserRouter } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Accounts from "./pages/Accounts";
import CreateAccount from "./pages/CreateAccount";
import EditAccount from "./pages/EditAccount";
import Categories from "./pages/Categories";
import CreateCategory from "./pages/CreateCategory";
import EditCategory from "./pages/EditCategory";
import Transactions from "./pages/Transactions";
import CreateTransaction from "./pages/CreateTransaction";
import EditTransaction from "./pages/EditTransaction";
import Layout from "./components/Layout";
import More from "./pages/More";
import Landing from "./pages/Landing";
import Budgets from "./pages/Budgets";
import CreateBudget from "./pages/CreateBudget";
import EditBudget from "./pages/EditBudget";
import DailySpend from "./pages/DailySpend";
import Recurring from "./pages/Recurring";
import EditRecurring from "./pages/EditRecurring";
import CreateRecurring from "./pages/createRecurring";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Insights from "./pages/Insights";
import CreateTransfer from "./pages/CreateTransfer";
import EditTransfer from "./pages/EditTransfer";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import TermsAcceptedRoute from "./components/TermsAcceptedRoute";
import AcceptTerms from "./pages/AcceptTerms";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Landing />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "/reset-password", element: <ResetPassword /> },
  { path: "/privacy-policy", element: <PrivacyPolicy /> },
  { path: "/terms", element: <TermsOfService /> },
  {
    path: "/accept-terms",
    element: (
      <ProtectedRoute>
        <AcceptTerms />
      </ProtectedRoute>
    ),
  },
  {
    element: (
      <ProtectedRoute>
        <TermsAcceptedRoute>
          <Layout />
        </TermsAcceptedRoute>
      </ProtectedRoute>
    ),
    children: [
      { path: "/", element: <Dashboard /> },
      { path: "/dashboard", element: <Dashboard /> },
      { path: "/accounts", element: <Accounts /> },
      { path: "/accounts/create", element: <CreateAccount /> },
      { path: "/accounts/:id/edit", element: <EditAccount /> },
      { path: "/categories", element: <Categories /> },
      { path: "/categories/create", element: <CreateCategory /> },
      { path: "/categories/:id/edit", element: <EditCategory /> },
      { path: "/transactions", element: <Transactions /> },
      { path: "/transactions/create", element: <CreateTransaction /> },
      { path: "/transactions/:id/edit", element: <EditTransaction /> },
      { path: "/more", element: <More /> },
      { path: "/budgets", element: <Budgets /> },
      { path: "/budgets/create", element: <CreateBudget /> },
      { path: "/budgets/:id/edit", element: <EditBudget /> },
      { path: "/daily-spend", element: <DailySpend /> },
      { path: "/recurrings", element: <Recurring /> },
      { path: "/recurring/create", element: <CreateRecurring /> },
      { path: "/recurring/:id/edit", element: <EditRecurring /> },
      { path: "/reports", element: <Reports /> },
      { path: "/profile", element: <Profile /> },
      { path: "/insights", element: <Insights /> },
      { path: "/transfers/create", element: <CreateTransfer /> },
      { path: "/transfers/:id/edit", element: <EditTransfer /> },
    ],
  },
]);
export default router;
