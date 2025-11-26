import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { 
  FileText, 
  Heart, 
  AlertTriangle, 
  CheckCircle,
  Clock
} from "lucide-react";

const getActivityIcon = (type) => {
  switch (type) {
    case 'Consultation':
    case 'Prescription':
      return FileText;
    case 'Incident':
      return AlertTriangle;
    case 'Traitement':
      return CheckCircle;
    default:
      return Heart;
  }
};

const getActivityColor = (type, gravite) => {
  if (gravite === 'Critique') return 'bg-red-100 text-red-800 border-red-200';
  if (gravite === 'Élevée') return 'bg-orange-100 text-orange-800 border-orange-200';
  
  switch (type) {
    case 'Consultation':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Traitement':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'Incident':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'Prescription':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};

export default function RecentActivities({ records, careLogs, userRole, userName }) {
  const getFilteredActivities = () => {
    let filteredRecords = records;
    let filteredCare = careLogs;

    if (userRole === 'doctor' || userRole === 'nurse') {
      filteredRecords = records.filter(r => 
        r.professionnel_sante?.includes(userName) ||
        userRole === 'nurse'
      );
    } else if (userRole === 'caregiver') {
      filteredCare = careLogs.filter(c => c.caregiver?.includes(userName));
      filteredRecords = []; // Les aides-soignants ne voient pas les dossiers médicaux
    }

    const combined = [
      ...filteredRecords.map(r => ({ ...r, type: 'medical' })),
      ...filteredCare.map(c => ({ ...c, type: 'care' }))
    ].sort((a, b) => {
      const dateA = new Date(a.date_enregistrement || a.date_soin);
      const dateB = new Date(b.date_enregistrement || b.date_soin);
      return dateB - dateA;
    });

    return combined.slice(0, 10);
  };

  const activities = getFilteredActivities();

  return (
    <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Clock className="w-5 h-5 text-blue-600" />
          Activités Récentes
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-96 overflow-y-auto">
          {activities.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <Heart className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p>Aucune activité récente</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {activities.map((activity, index) => {
                const isRecord = activity.type === 'medical';
                const Icon = isRecord 
                  ? getActivityIcon(activity.type_enregistrement) 
                  : Heart;
                const date = isRecord 
                  ? activity.date_enregistrement 
                  : activity.date_soin;
                const time = activity.heure || '';
                
                return (
                  <div key={index} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-slate-50 flex-shrink-0 mt-1">
                        <Icon className="w-4 h-4 text-slate-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="font-medium text-slate-900 text-sm">
                            {isRecord 
                              ? `${activity.type_enregistrement} - Résident ID: ${activity.resident_id?.slice(0, 8)}`
                              : `${activity.type_activite} - Résident ID: ${activity.resident_id?.slice(0, 8)}`
                            }
                          </h4>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              isRecord 
                                ? getActivityColor(activity.type_enregistrement, activity.gravite)
                                : 'bg-blue-100 text-blue-800 border-blue-200'
                            }`}
                          >
                            {isRecord ? activity.type_enregistrement : activity.type_activite}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-slate-600 mb-2 line-clamp-2">
                          {isRecord ? activity.observations : activity.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span>
                            {format(new Date(date), "d MMM yyyy", { locale: fr })}
                            {time && ` à ${time}`}
                          </span>
                          <span>
                            Par {isRecord ? activity.professionnel_sante : activity.caregiver}
                          </span>
                          {isRecord && activity.gravite && (
                            <Badge variant="outline" className={`${getActivityColor('', activity.gravite)} text-xs`}>
                              {activity.gravite}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}