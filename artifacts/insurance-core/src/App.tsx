import { Switch, Route, Redirect } from "wouter";
import { useAuth } from "./hooks/use-auth.js";
import { Layout } from "./components/layout.js";
import { HomePage } from "./pages/home.js";
import { LoginPage } from "./pages/login.js";
import { RegisterPage } from "./pages/register.js";
import { DashboardPage } from "./pages/dashboard.js";
import { BlogPage } from "./pages/blog.js";
import { BlogPostPage } from "./pages/blog-post.js";
import { PodcastsPage } from "./pages/podcasts.js";
import { ForumsPage } from "./pages/forums.js";
import { ForumDetailPage } from "./pages/forum-detail.js";
import { ChatPage } from "./pages/chat.js";
import { NewslettersPage } from "./pages/newsletters.js";
import { PromotionsPage } from "./pages/promotions.js";
import { NotificationsPage } from "./pages/notifications.js";
import { InsurancePage } from "./pages/insurance.js";
import { SubscribePage } from "./pages/subscribe.js";
import { FormationsPage } from "./pages/formations.js";
import { CompaniesPage } from "./pages/companies.js";
import { ProfilePage } from "./pages/profile.js";
import { DocumentsPage } from "./pages/documents.js";

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin w-8 h-8 border-4 border-t-transparent rounded-full" style={{ borderColor: "#0E3A6E", borderTopColor: "transparent" }} />
    </div>
  );
  if (!user) return <Redirect to="/connexion" />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/connexion" component={LoginPage} />
        <Route path="/inscription" component={RegisterPage} />

        {/* Public content */}
        <Route path="/blog" component={BlogPage} />
        <Route path="/blog/:id" component={BlogPostPage} />
        <Route path="/podcasts" component={PodcastsPage} />
        <Route path="/forums" component={ForumsPage} />
        <Route path="/forums/:id" component={ForumDetailPage} />
        <Route path="/assurances" component={InsurancePage} />
        <Route path="/promotions" component={PromotionsPage} />
        <Route path="/newsletters" component={NewslettersPage} />
        <Route path="/formations" component={FormationsPage} />
        <Route path="/acteurs" component={CompaniesPage} />

        {/* Protected routes */}
        <Route path="/tableau-de-bord">
          <PrivateRoute><DashboardPage /></PrivateRoute>
        </Route>
        <Route path="/souscrire">
          <PrivateRoute><SubscribePage /></PrivateRoute>
        </Route>
        <Route path="/chat">
          <PrivateRoute><ChatPage /></PrivateRoute>
        </Route>
        <Route path="/notifications">
          <PrivateRoute><NotificationsPage /></PrivateRoute>
        </Route>
        <Route path="/profil">
          <PrivateRoute><ProfilePage /></PrivateRoute>
        </Route>
        <Route path="/documents">
          <PrivateRoute><DocumentsPage /></PrivateRoute>
        </Route>

        {/* 404 */}
        <Route>
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h1 className="text-6xl font-bold mb-4" style={{ color: "#0E3A6E" }}>404</h1>
              <p className="text-gray-500 mb-6">Page introuvable</p>
              <a href="/" className="inline-block px-6 py-3 rounded-lg font-semibold text-white" style={{ background: "#0E3A6E" }}>
                Retour à l'accueil
              </a>
            </div>
          </div>
        </Route>
      </Switch>
    </Layout>
  );
}
