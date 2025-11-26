import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { 
  Calendar, 
  AlertCircle, 
  Clock, 
  CheckCircle2
} from "lucide-react";

export default function PendingTasks({ records, userRole, userName }) {
  const getPendingTasks = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let filteredRecords = records;
    
    if (userRole === 'doctor' || userRole === 'nurse') {
      filteredRecords = records.filter(r => 
        r.professionnel_sante?.includes(userName) ||
        userRole === 'nurse'
      );
    } else if (userRole === 'caregiver') {
      return []; // Les aides-soignants n'ont pas de tâches médicales
    }
    
    const pendingTasks = filteredRecords.filter(record => {
      if (!record.suivi_requis || !record.date_suivi) return false;
      
      const followUpDate = new Date(record.date_suivi);
      followUpDate.setHours(0, 0, 0, 0);
      
      return followUpDate <= today;
    });
    
    return pendingTasks.sort((a, b) => new Date(a.date_suivi) - new Date(b.date_suivi));
  };

  const tasks = getPendingTasks();

  const getUrgencyColor = (date) => {
    const today = new Date();
    const taskDate = new Date(date);
    const diffDays = Math.ceil((taskDate - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'bg-red-100 text-red-800 border-red-200';
    if (diffDays === 0) return 'bg-orange-100 text-orange-800 border-orange-200';
    if (diffDays <= 2) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-green-100 text-green-800 border-green-200';
  };

  const getUrgencyLabel = (date) => {
    const today = new Date();
    const taskDate = new Date(date);
    const diffDays = Math.ceil((taskDate - taskDate) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'En retard';
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return 'Demain';
    return `Dans ${diffDays} jours`;
  };

  return (
    <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Calendar className="w-5 h-5 text-orange-600" />
          Tâches en Attente
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {userRole === 'caregiver' ? (
          <div className="p-6 text-center text-slate-500">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>Les tâches médicales ne sont pas visibles pour votre rôle</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-6 text-center text-slate-500">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-300" />
            <p>Aucune tâche en attente</p>
            <p className="text-sm">Excellent travail !</p>
          </div>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            <div className="divide-y divide-slate-100">
              {tasks.map((task, index) => (
                <div key={index} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-orange-50 flex-shrink-0 mt-1">
                      <AlertCircle className="w-4 h-4 text-orange-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-medium text-slate-900 text-sm">
                          Suivi Résident ID: {task.resident_id?.slice(0, 8)}
                        </h4>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getUrgencyColor(task.date_suivi)}`}
                        >
                          {getUrgencyLabel(task.date_suivi)}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-slate-600 mb-2 line-clamp-2">
                        {task.observations}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {format(new Date(task.date_suivi), "d MMM yyyy", { locale: fr })}
                        </span>
                        <span>{task.type_enregistrement}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}