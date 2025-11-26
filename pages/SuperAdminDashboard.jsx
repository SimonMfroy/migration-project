
import React, { useState, useEffect, useCallback } from "react";
import { Establishment, User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Building2, 
  Plus, 
  Users, 
  TrendingUp, 
  MapPin,
  Phone,
  Mail,
  Eye,
  Settings
} from "lucide-react";

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [establishments, setEstablishments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);

      if (!currentUser.is_super_admin) {
        navigate(createPageUrl("Dashboard"));
        return;
      }

      const allEstablishments = await Establishment.list('-created_date');
      setEstablishments(allEstablishments);
    } catch (error) {
      console.error("Erreur lors du chargement des données:", error);
      navigate(createPageUrl("Dashboard"));
    }
    setIsLoading(false);
  }, [navigate]); // navigate is stable but good practice to include if used within useCallback

  useEffect(() => {
    loadData();
  }, [loadData]); // loadData is now a stable function reference due to useCallback

  const handleViewEstablishment = (establishmentId) => {
    // Navigate to establishment dashboard with establishment context
    navigate(createPageUrl(`EstablishmentDashboard?id=${establishmentId}`));
  };

  const getEstablishmentTypeColor = (type) => {
    switch (type) {
      case 'EHPAD':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Résidence Services':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Foyer Logement':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'USLD':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (isLoading || !user || !user.is_super_admin) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-slate-600">Vérification des autorisations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Building2 className="w-8 h-8 text-blue-600" />
              Gestion des Établissements
            </h1>
            <p className="text-slate-600 mt-1">Administration de tous les établissements de la plateforme</p>
          </div>
          <Button
            onClick={() => navigate(createPageUrl('NewEstablishment'))}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvel Établissement
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Établissements</p>
                  <p className="text-3xl font-bold text-slate-900">{establishments.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-xl">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Établissements Actifs</p>
                  <p className="text-3xl font-bold text-slate-900">
                    {establishments.filter(e => e.actif).length}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Capacité Totale</p>
                  <p className="text-3xl font-bold text-slate-900">
                    {establishments.reduce((sum, e) => sum + (e.capacite_accueil || 0), 0)}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-xl">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Establishments Grid */}
        {establishments.length === 0 ? (
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
            <CardContent className="p-12 text-center">
              <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-800 mb-2">Aucun établissement</h3>
              <p className="text-slate-500 mb-6">Créez votre premier établissement pour commencer</p>
              <Button
                onClick={() => navigate(createPageUrl('NewEstablishment'))}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Créer un établissement
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {establishments.map((establishment) => (
              <Card key={establishment.id} className="bg-white/80 backdrop-blur-sm border-0 shadow-sm hover:shadow-lg transition-all duration-200">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-bold text-slate-900 mb-2">
                        {establishment.nom}
                      </CardTitle>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getEstablishmentTypeColor(establishment.type_etablissement)}`}
                      >
                        {establishment.type_etablissement}
                      </Badge>
                    </div>
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{backgroundColor: establishment.couleur_theme || '#2563eb'}}
                    >
                      {establishment.logo_url ? (
                        <img 
                          src={establishment.logo_url} 
                          alt={establishment.nom} 
                          className="w-8 h-8 rounded-lg" 
                        />
                      ) : (
                        <Building2 className="w-6 h-6 text-white" />
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>
                      {establishment.adresse?.ville}, {establishment.adresse?.departement}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Users className="w-4 h-4 shrink-0" />
                    <span>Capacité: {establishment.capacite_accueil || 'N/A'} résidents</span>
                  </div>
                  
                  {establishment.telephone && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Phone className="w-4 h-4 shrink-0" />
                      <span>{establishment.telephone}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <Badge variant={establishment.actif ? "default" : "secondary"}>
                      {establishment.actif ? 'Actif' : 'Inactif'}
                    </Badge>
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={() => handleViewEstablishment(establishment.id)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      size="sm"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Voir
                    </Button>
                    <Button
                      onClick={() => navigate(createPageUrl(`EstablishmentSettings?id=${establishment.id}`))}
                      variant="outline"
                      size="sm"
                    >
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
