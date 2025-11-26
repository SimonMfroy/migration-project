

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User, Establishment } from "@/api/entities";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  FileText,
  Settings,
  Heart,
  ClipboardList,
  Phone,
  LogOut,
  Menu,
  X,
  Shield,
  Stethoscope,
  HandHeart,
  Building2,
  Layers, // Added Layers icon
  Smile, // Added for animateur role
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const getRoleIcon = (role) => {
  switch (role) {
    case "admin":
      return Shield;
    case "doctor":
    case "nurse":
      return Stethoscope;
    case "caregiver":
      return HandHeart;
    case "animateur":
      return Smile;
    default:
      return Users;
  }
};

const getRoleColor = (role) => {
  switch (role) {
    case "admin":
      return "bg-red-100 text-red-800 border-red-200";
    case "doctor":
    case "nurse":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "caregiver":
      return "bg-green-100 text-green-800 border-green-200";
    case "animateur":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const getRoleLabel = (role) => {
  switch (role) {
    case "admin":
      return "Administrateur";
    case "doctor":
      return "Médecin";
    case "nurse":
      return "Infirmier(ère)";
    case "caregiver":
      return "Aide-soignant(e)";
    case "animateur":
      return "Animateur";
    default:
      return "Utilisateur";
  }
};

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [establishment, setEstablishment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    loadUserAndEstablishment();
  }, []);

  const loadUserAndEstablishment = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);

      // Any user (including super admin) with an establishment_id should attempt to load their establishment
      if (currentUser.establishment_id) {
        try {
          const userEstablishment = await Establishment.get(
            currentUser.establishment_id
          );
          setEstablishment(userEstablishment);
        } catch (e) {
          console.warn(
            `Établissement ID ${currentUser.establishment_id} non trouvé.`,
            e
          );
          setEstablishment(null); // L'établissement n'existe pas ou plus
        }
      } else {
        // User has no establishment_id linked (e.g., a super admin managing multiple establishments, not tied to one)
        setEstablishment(null);
      }
    } catch (error) {
      console.error(
        "Erreur lors du chargement des données utilisateur:",
        error
      );
    }
    setIsLoading(false);
  };

  const handleLogout = async () => {
    await User.logout();
    // After logout, you might want to redirect or clear states
    setUser(null);
    setEstablishment(null);
    setIsLoading(true); // Trigger re-render to initial state
    window.location.href = createPageUrl("Home"); // Redirect to home or login page
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-600">Chargement...</p>
        </div>
      </div>
    );
  }

  // Si l'utilisateur n'est pas connecté
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6 mx-auto">
              <Heart className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              Accès Requis
            </h1>
            <p className="text-slate-600 mb-8">
              Veuillez vous connecter pour accéder au système.
            </p>
            <Button
              onClick={() => User.login()}
              className="w-full bg-blue-600 hover:bg-blue-700 h-12"
            >
              Se Connecter
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // If super admin and no establishment linked to their user account, show super admin interface
  if (user.is_super_admin && !user.establishment_id) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-gradient-to-br from-slate-50 to-blue-50">
          <Sidebar className="border-r border-slate-200 bg-white shadow-sm">
            <SidebarHeader className="border-b border-slate-100 p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-sm">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-lg">
                    Administration
                  </h2>
                  <p className="text-xs text-slate-500">
                    Plateforme Multi-Établissements
                  </p>
                </div>
              </div>
            </SidebarHeader>

            <SidebarContent className="p-4">
              <div className="mb-6">
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center">
                      <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-900 text-sm">
                        {user.full_name}
                      </p>
                      <Badge
                        variant="outline"
                        className="text-xs bg-red-100 text-red-800 border-red-200"
                      >
                        Super Administrateur
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <nav className="space-y-2">
                <Link
                  to={createPageUrl("SuperAdminDashboard")}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                    location.pathname === createPageUrl("SuperAdminDashboard")
                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                      : "hover:bg-slate-50 text-slate-700 hover:text-slate-900"
                  }`}
                >
                  <Building2 className="w-5 h-5" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Établissements</p>
                    <p className="text-xs opacity-70">Gérer tous les centres</p>
                  </div>
                </Link>
              </nav>
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-100 p-4">
              <Button
                variant="ghost"
                onClick={handleLogout}
                className="w-full justify-start text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              >
                <LogOut className="w-4 h-4 mr-3" />
                Se Déconnecter
              </Button>
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 flex flex-col">
            <header className="bg-white border-b border-slate-200 px-6 py-4 md:hidden">
              <div className="flex items-center justify-between">
                <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors duration-200" />
                <div className="flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-blue-600" />
                  <h1 className="text-lg font-bold text-slate-900">
                    Administration
                  </h1>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-auto">{children}</div>
          </main>
        </div>
      </SidebarProvider>
    );
  }

  // Si l'utilisateur est connecté mais n'a pas d'établissement (et n'est pas super admin ayant une vue globale)
  // This implies user.establishment_id was either null or the fetch failed.
  if (!establishment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6 mx-auto">
              <Building2 className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              Aucun Établissement
            </h1>
            <p className="text-slate-600 mb-8">
              Votre compte doit être associé à un établissement pour continuer.
              Veuillez contacter votre administrateur.
            </p>
            <Button variant="outline" onClick={handleLogout} className="w-full">
              <LogOut className="w-4 h-4 mr-3" />
              Se Déconnecter
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getNavigationItems = () => {
    const commonItems = [
      {
        title: "Tableau de Bord",
        url: createPageUrl("EstablishmentDashboard"), // Changed from "Dashboard"
        icon: LayoutDashboard,
        description: "Vue d'overview",
      },
    ];

    const roleBasedItems = {
      admin: [
        {
          title: "Gestion Résidents",
          url: createPageUrl("Residents"),
          icon: Users,
          description: "Tous les résidents",
        },
        // Removed "Nouveau Résident"
        // Removed "Secteurs"
        {
          title: "Personnel",
          url: createPageUrl("Staff"),
          icon: Shield,
          description: "Gestion du personnel",
        },
        {
          title: "Mon établissement", // Changed from "Paramètres"
          url: createPageUrl("EstablishmentSettings"), // Changed from "Settings"
          icon: Settings,
          description: "Gérer les informations", // Changed from "Configuration"
        },
      ],
      doctor: [
        {
          title: "Mes Résidents",
          url: createPageUrl("Residents"),
          icon: Users,
          description: "Suivi médical",
        },
        {
          title: "Dossiers Médicaux",
          url: createPageUrl("MedicalRecords"),
          icon: FileText,
          description: "Consultations et traitements",
        },
        {
          title: "Communication",
          url: createPageUrl("FamilyCommunication"),
          icon: Phone,
          description: "Contact familles",
        },
      ],
      nurse: [
        {
          title: "Mes Résidents",
          url: createPageUrl("Residents"),
          icon: Users,
          description: "Suivi médical",
        },
        {
          title: "Dossiers Médicaux",
          url: createPageUrl("MedicalRecords"),
          icon: FileText,
          description: "Consultations et traitements",
        },
        {
          title: "Communication",
          url: createPageUrl("FamilyCommunication"),
          icon: Phone,
          description: "Contact familles",
        },
      ],
      caregiver: [
        {
          title: "Mes Résidents",
          url: createPageUrl("Residents"),
          icon: Users,
          description: "Résidents assignés",
        },
        {
          title: "Journal de Soins",
          url: createPageUrl("CareLog"),
          icon: ClipboardList,
          description: "Activités quotidiennes",
        },
      ],
      animateur: [
        {
          title: "Mes Résidents",
          url: createPageUrl("Residents"),
          icon: Users,
          description: "Consultez les profils",
        },
      ],
    };

    // Only use role-specific items if user has that exact role, no fallback to admin
    let items = [
      ...commonItems,
      ...(roleBasedItems[user.role] || []), // Empty array if role not found, no fallback
    ];

    // Add super admin dashboard link only if user is super admin with establishment
    if (user.is_super_admin && establishment) {
      items.push({
        title: "Administration Globale",
        url: createPageUrl("SuperAdminDashboard"),
        icon: Building2,
        description: "Tous les établissements",
      });
    }

    return items;
  };

  const navigationItems = getNavigationItems();
  const RoleIcon = getRoleIcon(user.role);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-slate-50 to-blue-50">
        <Sidebar className="border-r border-slate-200 bg-white shadow-sm">
          <SidebarHeader className="border-b border-slate-100 p-6">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
                style={{
                  backgroundColor: establishment?.couleur_theme || "#2563eb",
                }}
              >
                {establishment?.logo_url ? (
                  <img
                    src={establishment.logo_url}
                    alt={establishment.nom}
                    className="w-8 h-8 rounded-lg"
                  />
                ) : (
                  <Building2 className="w-6 h-6 text-white" />
                )}
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-lg">
                  {establishment?.nom || "Établissement"}
                </h2>
                <p className="text-xs text-slate-500">
                  {establishment?.type_etablissement || "Maison de Retraite"}
                </p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="p-4">
            <div className="mb-6">
              <div className="bg-slate-50 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center">
                    <RoleIcon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 text-sm">
                      {user.full_name}
                    </p>
                    <div className="flex gap-1 flex-wrap">
                      <Badge
                        variant="outline"
                        className={`text-xs ${getRoleColor(user.role)}`}
                      >
                        {getRoleLabel(user.role)}
                      </Badge>
                      {user.is_super_admin && (
                        <Badge
                          variant="outline"
                          className="text-xs bg-red-100 text-red-800 border-red-200"
                        >
                          Super Admin
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <nav className="space-y-2">
              {navigationItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <Link
                    key={item.title}
                    to={item.url}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                      isActive
                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                        : "hover:bg-slate-50 text-slate-700 hover:text-slate-900"
                    }`}
                  >
                    <item.icon
                      className={`w-5 h-5 ${
                        isActive
                          ? "text-blue-600"
                          : "text-slate-500 group-hover:text-slate-700"
                      }`}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.title}</p>
                      <p className="text-xs opacity-70">{item.description}</p>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </SidebarContent>

          <SidebarFooter className="border-t border-slate-100 p-4">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full justify-start text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            >
              <LogOut className="w-4 h-4 mr-3" />
              Se Déconnecter
            </Button>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white border-b border-slate-200 px-6 py-4 md:hidden">
            <div className="flex items-center justify-between">
              <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors duration-200" />
              <div className="flex items-center gap-2">
                <Building2 className="w-6 h-6 text-blue-600" />
                <h1 className="text-lg font-bold text-slate-900">
                  {establishment?.nom || "Mon Établissement"}
                </h1>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-auto">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
}

