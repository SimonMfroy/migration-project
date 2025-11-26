
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Shield, Building2 } from "lucide-react";
import { createPageUrl } from "@/utils";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        
        // Redirect logic updated for super admins with establishments
        if (currentUser.is_super_admin && !currentUser.establishment_id) {
          // Super admin without establishment -> global dashboard
          navigate(createPageUrl("SuperAdminDashboard"));
        } else {
          // Regular admin or super admin with establishment -> establishment dashboard
          navigate(createPageUrl("Dashboard"));
        }
      } catch (error) {
        // User not logged in, show login page
        console.log("Utilisateur non connecté");
      }
      setIsLoading(false);
    };

    loadUser();
  }, [navigate]);

  const handleLogin = async () => {
    try {
      await User.login();
    } catch (error) {
      console.error("Erreur lors de la connexion:", error);
    }
  };

  const handleMakeSuperAdmin = async () => {
    try {
      const currentUser = await User.me();
      await User.update(currentUser.id, { 
        is_super_admin: true,
        role: 'admin'
      });
      
      // Refresh page to update permissions
      window.location.reload();
    } catch (error) {
      console.error("Erreur lors de la mise à jour des permissions:", error);
    }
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full space-y-6">
        <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center pb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mb-4 mx-auto shadow-lg">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-slate-900">Villa Sérénité</CardTitle>
            <p className="text-slate-600">Plateforme de gestion des établissements</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {!user ? (
              <>
                <p className="text-center text-slate-600 mb-6">
                  Connectez-vous pour accéder à votre espace personnel
                </p>
                <Button 
                  onClick={handleLogin}
                  className="w-full bg-blue-600 hover:bg-blue-700 h-12"
                  size="lg"
                >
                  Se Connecter avec Google
                </Button>
              </>
            ) : (
              <>
                <div className="text-center mb-6">
                  <p className="text-slate-800 font-medium">Bonjour {user.full_name} !</p>
                  <p className="text-slate-600 text-sm">
                    {user.is_super_admin ? (
                      "Vous êtes super administrateur"
                    ) : user.establishment_id ? (
                      "Vous êtes rattaché à un établissement"
                    ) : (
                      "Configuration de votre compte requise"
                    )}
                  </p>
                </div>
                
                {user.is_super_admin && !user.establishment_id ? (
                  <Button 
                    onClick={() => navigate(createPageUrl("SuperAdminDashboard"))}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    Accéder au tableau de bord Super Admin
                  </Button>
                ) : !user.establishment_id ? (
                  <div className="space-y-4">
                    <Button 
                      onClick={handleMakeSuperAdmin}
                      className="w-full bg-red-600 hover:bg-red-700"
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Devenir Super Administrateur
                    </Button>
                    <p className="text-xs text-slate-500 text-center">
                      Cliquez ici pour obtenir les droits d'administration de la plateforme
                    </p>
                  </div>
                ) : (
                  <Button 
                    onClick={() => navigate(createPageUrl("Dashboard"))}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Accéder au tableau de bord
                  </Button>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
