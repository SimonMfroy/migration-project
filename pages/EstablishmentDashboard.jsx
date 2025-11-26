import React, { useState, useEffect, useCallback } from "react";
import { Establishment, Resident, User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, 
  Building2, 
  Users, 
  Activity,
  TrendingUp,
  UserPlus,
  Layers,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Shield,
  Heart,
  Eye
} from "lucide-react"; 
import { format } from "date-fns";
import { fr } from "date-fns/locale";

import StatsOverview from "../components/dashboard/StatsOverview";

export default function EstablishmentDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [establishment, setEstablishment] = useState(null);
  const [residents, setResidents] = useState([]);
  const [staff, setStaff] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const establishmentId = urlParams.get('id');

      if (!establishmentId) {
        navigate(createPageUrl("SuperAdminDashboard"));
        return;
      }

      const currentUser = await User.me();
      setUser(currentUser);

      if (!currentUser.is_super_admin) {
        navigate(createPageUrl("Dashboard"));
        return;
      }

      const establishmentData = await Establishment.get(establishmentId);
      setEstablishment(establishmentData);

      const [residentsData, staffData] = await Promise.all([
        Resident.filter({establishment_id: establishmentId}),
        User.filter({establishment_id: establishmentId}),
      ]);

      setResidents(residentsData);
      setStaff(staffData);
    } catch (error) {
      console.error("Erreur lors du chargement des données:", error);
      setEstablishment(null);
      setUser(null);
      navigate(createPageUrl("SuperAdminDashboard"));
    }
    setIsLoading(false);
  }, [navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getEstablishmentStats = () => {
    return [
      {
        title: "Total Résidents",
        value: residents.length,
        icon: Users,
        color: "blue",
        subtitle: "résidents hébergés"
      },
      {
        title: "Personnel Actif",
        value: staff.filter(s => s.actif).length,
        icon: Activity,
        color: "green",
        subtitle: "employés actifs"
      },
      {
        title: "Taux d'Occupation",
        value: establishment?.capacite_accueil ? 
          Math.round((residents.filter(r => r.statut === 'Actif').length / establishment.capacite_accueil) * 100) :
          0,
        icon: Building2,
        color: "orange",
        subtitle: "% d'occupation"
      }
    ];
  };

  if (isLoading || !user || !establishment) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-slate-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  if (!establishment) {
     return (
       <div className="p-8 text-center">
         <p className="text-red-600">Établissement introuvable ou erreur de chargement.</p>
         <Button onClick={() => navigate(createPageUrl("SuperAdminDashboard"))} className="mt-4">
           Retour aux établissements
         </Button>
       </div>
     );
  }

  const stats = getEstablishmentStats();
  const establishmentId = establishment.id;

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate(createPageUrl("SuperAdminDashboard"))}
              className="shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                <Building2 className="w-8 h-8 text-blue-600" />
                {establishment.nom}
              </h1>
              <p className="text-slate-600 mt-1">
                Tableau de bord de l'établissement - {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
              </p>
            </div>
          </div>
        </div>
        
        <StatsOverview stats={stats} />

        {/* Management Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm hover:shadow-lg transition-all duration-200">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle>Gestion des Résidents</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 mb-4">
                Ajoutez de nouveaux résidents ou consultez la liste existante.
              </p>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-2">
              <Button 
                onClick={() => navigate(createPageUrl(`NewResident?establishment=${establishmentId}`))}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                Nouveau Résident
              </Button>
              <Button 
                onClick={() => navigate(createPageUrl(`Residents?establishment=${establishmentId}`))}
                className="w-full"
                variant="outline"
              >
                Voir les Résidents
              </Button>
            </CardFooter>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm hover:shadow-lg transition-all duration-200">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 rounded-xl">
                  <Activity className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle>Gestion du Personnel</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 mb-4">
                Accédez à la liste du personnel et gérez leurs informations.
              </p>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={() => navigate(createPageUrl(`Staff?establishment=${establishmentId}`))}
                className="w-full"
                variant="outline"
              >
                Gérer le Personnel
              </Button>
            </CardFooter>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm hover:shadow-lg transition-all duration-200">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-100 rounded-xl">
                  <UserPlus className="w-6 h-6 text-indigo-600" />
                </div>
                <CardTitle>Gestion des Accès</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 mb-4">
                Assignez des utilisateurs existants ou invitez de nouveaux administrateurs.
              </p>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-2">
              <Button 
                onClick={() => navigate(createPageUrl(`EstablishmentUserList?id=${establishmentId}`))}
                className="w-full"
                variant="outline"
              >
                Assigner Utilisateurs
              </Button>
              <Button 
                onClick={() => navigate(createPageUrl(`InviteAdmin?establishment=${establishmentId}`))}
                className="w-full"
                variant="outline"
              >
                Inviter Admin
              </Button>
            </CardFooter>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm hover:shadow-lg transition-all duration-200">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-100 rounded-xl">
                  <Layers className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle>Secteurs</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 mb-4">
                Organisez l'établissement en créant des unités ou des secteurs (ex: Unité Alzheimer).
              </p>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={() => navigate(createPageUrl(`Sectors?id=${establishmentId}`))}
                className="w-full"
                variant="outline"
              >
                Gérer les Secteurs
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6"> 
          <div className="space-y-6">
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Résumé de l'Établissement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-slate-600">
                  <p><strong>Capacité:</strong> {establishment.capacite_accueil || 'N/A'} résidents</p>
                  <p><strong>Ouverture:</strong> {establishment.date_ouverture ? format(new Date(establishment.date_ouverture), 'dd MMMM yyyy', { locale: fr }) : 'N/A'}</p>
                  <p><strong>FINESS:</strong> {establishment.numero_finess || 'N/A'}</p>
                  {establishment.agrement_alzheimer && (
                    <Badge className="mt-2 bg-purple-100 text-purple-800 border-purple-200">
                      Unité Alzheimer Agréée
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}