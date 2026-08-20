import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { initAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout/layout";
import { AiChat } from "@/components/ai-chat";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Products from "@/pages/products";
import ProductDetail from "@/pages/product-detail";
import Cart from "@/pages/cart";
import Wishlist from "@/pages/wishlist";
import Orders from "@/pages/orders";
import Login from "@/pages/login";
import Contact from "@/pages/contact";
import MyPreOrders from "@/pages/preorders";
import MessagesPage from "@/pages/messages";

// Seller Pages
import SellerDashboard from "@/pages/seller/dashboard";
import SellerProducts from "@/pages/seller/products";
import SellerProductForm from "@/pages/seller/product-form";
import SellerPreOrders from "@/pages/seller/preorders";
import SellerInventory from "@/pages/seller/inventory";
import SellerRates from "@/pages/seller/rates";

// Admin Pages
import AdminDashboard from "@/pages/admin/dashboard";
import AdminProducts from "@/pages/admin/products";
import AdminCategories from "@/pages/admin/categories";
import AdminPreOrders from "@/pages/admin/preorders";
import AdminRates from "@/pages/admin/rates";
import AdminSellers from "@/pages/admin/sellers";
import AdminUsers from "@/pages/admin/users";
import AdminInventory from "@/pages/admin/inventory";

initAuth();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        {/* Storefront Routes */}
        <Route path="/" component={Home} />
        <Route path="/gold" component={() => <Products metal="gold" />} />
        <Route path="/silver" component={() => <Products metal="silver" />} />
        <Route path="/product/:id" component={ProductDetail} />
        <Route path="/my-pre-orders" component={MyPreOrders} />
        <Route path="/messages" component={MessagesPage} />
        <Route path="/cart" component={Cart} />
        <Route path="/wishlist" component={Wishlist} />
        <Route path="/orders" component={Orders} />
        <Route path="/login" component={Login} />
        <Route path="/contact" component={Contact} />

        {/* Seller Portal Routes */}
        <Route path="/seller" component={SellerDashboard} />
        <Route path="/seller/products" component={SellerProducts} />
        <Route path="/seller/products/new" component={SellerProductForm} />
        <Route path="/seller/products/edit/:id" component={SellerProductForm} />
        <Route path="/seller/pre-orders" component={SellerPreOrders} />
        <Route path="/seller/inventory" component={SellerInventory} />
        <Route path="/seller/rates" component={SellerRates} />

        {/* Admin Portal Routes */}
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/products" component={AdminProducts} />
        <Route path="/admin/categories" component={AdminCategories} />
        <Route path="/admin/pre-orders" component={AdminPreOrders} />
        <Route path="/admin/rates" component={AdminRates} />
        <Route path="/admin/sellers" component={AdminSellers} />
        <Route path="/admin/users" component={AdminUsers} />
        <Route path="/admin/inventory" component={AdminInventory} />

        {/* 404 Fallback */}
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="bj_theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
            <AiChat />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
