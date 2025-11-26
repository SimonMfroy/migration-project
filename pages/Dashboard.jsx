
import React, { useState, useEffect } from "react";
import { Resident, MedicalRecord, CareLog, User, Establishment } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Calendar,
  AlertCircle,
  TrendingUp,
  Heart,
  ClipboardList,
  Stethoscope,
  Bell
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

import StatsOverview from "../components/dashboard/StatsOverview";
import RecentActivities from "../components/dashboard/RecentActivities";
import PendingTasks from "../components/dashboard/PendingTasks";
import ResidentAlerts from "../components/dashboard/ResidentAlerts";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [establishment, setEstablishment] = useState(null);
  const [residents, setResidents] = useState([]);
  const [recentRecords, setRecentRecords] = useState([]);
  const [careLogs, setCareLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);

      if (currentUser.establishment_id) {
        const userEstablishment = await Establishment.get(currentUser.establishment_id);
        setEstablishment(userEstablishment);
      }

      const [residentsData, recordsData, careData] = await Promise.all([
        Resident.filter({establishment_id: currentUser.establishment_id}, "-date_entree", 50),
        MedicalRecord.filter({establishment_id: currentUser.establishment_id}, "-date_enregistrement", 20),
        CareLog.filter({establishment_id: currentUser.establishment_id}, "-date_soin", 30)
      ]);

      setResidents(residentsData);
      setRecentRecords(recordsData);
      setCareLogs(careData);
    } catch (error) {
      console.error("Erreur lors du chargement des données:", error);
    }
    setIsLoading(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bonjour";
    if (hour < 18) return "Bon après-midi";
    return "Bonsoir";
  };

  const getRoleSpecificStats = () => {
    const today = new Date().toISOString().split('T')[0];

    switch(user?.role) {
      case 'admin':
        return [
          {
            title: "Total Résidents",
            value: residents.length,
            icon: Users,
            color: "blue",
            subtitle: "résidents actifs"
          },
          {
            title: "Activités Aujourd'hui",
            value: careLogs.filter(log => log.date_soin === today).length,
            icon: ClipboardList,
            color: "green",
            subtitle: "soins effectués"
          },
          {
            title: "Consultations",
            value: recentRecords.filter(r => r.date_enregistrement === today && r.type_enregistrement === 'Consultation').length,
            icon: Stethoscope,
            color: "purple",
            subtitle: "consultations aujourd'hui"
          },
          {
            title: "Alertes",
            value: recentRecords.filter(r => r.gravite === 'Élevée' || r.gravite === 'Critique').length,
            icon: AlertCircle,
            color: "red",
            subtitle: "situations à surveiller"
          }
        ];

      case 'doctor':
      case 'nurse':
        return [
          {
            title: "Mes Résidents",
            value: residents.filter(p => p.medecin_traitant?.nom?.includes(user.full_name) || user.role === 'nurse').length,
            icon: Users,
            color: "blue",
            subtitle: "sous ma responsabilité"
          },
          {
            title: "Consultations Aujourd'hui",
            value: recentRecords.filter(r => r.date_enregistrement === today && r.professionnel_sante.includes(user.full_name)).length,
            icon: Stethoscope,
            color: "green",
            subtitle: "consultations effectuées"
          },
          {
            title: "Suivis Requis",
            value: recentRecords.filter(r => r.suivi_requis && r.professionnel_sante.includes(user.full_name)).length,
            icon: Calendar,
            color: "orange",
            subtitle: "résidents à revoir"
          }
        ];

      default:
        return [
          {
            title: "Soins Aujourd'hui",
            value: careLogs.filter(log => log.date_soin === today && log.caregiver.includes(user?.full_name || '')).length,
            icon: ClipboardList,
            color: "green",
            subtitle: "activités effectuées"
          },
          {
            title: "Mes Résidents",
            value: residents.filter(p => p.statut === 'Actif').length,
            icon: Heart,
            color: "blue",
            subtitle: "résidents assignés"
          }
        ];
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-slate-200 rounded mb-4"></div>
                  <div className="h-8 bg-slate-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const stats = getRoleSpecificStats();

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                {getGreeting()}, {user?.full_name}
              </h1>
              <p className="text-slate-600">
                {establishment?.nom} - {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
              </p>
            </div>
          </div>
        </div>

        <StatsOverview stats={stats} />

        <div className="grid lg:grid-cols-3 gap-6 mt-8">
          <div className="lg:col-span-2 space-y-6">
            <RecentActivities
              records={recentRecords}
              careLogs={careLogs}
              userRole={user?.role}
              userName={user?.full_name}
            />
          </div>

          <div className="space-y-6">
            <PendingTasks
              records={recentRecords}
              userRole={user?.role}
              userName={user?.full_name}
            />

            <ResidentAlerts
              records={recentRecords}
              residents={residents}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
