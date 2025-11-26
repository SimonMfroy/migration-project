import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Shield, Users, TrendingUp } from "lucide-react";

export default function ResidentAlerts({ records, residents }) {
  const getCriticalAlerts = () => {
    // Alertes critiques récentes
    const criticalRecords = records.filter(r => 
      r.gravite === 'Critique' || r.gravite === 'Élevée'
    ).slice(0, 5);
    
    // Résidents nécessitant une attention particulière
    const highRiskResidents = residents.filter(p => 
      p.mobilite?.risque_chute === 'Élevé' ||
      p.capacites_cognitives?.gir <= 2
    ).slice(0, 3);
    
    return { criticalRecords, highRiskResidents };
  };

  const { criticalRecords, highRiskResidents } = getCriticalAlerts();
  
  const getGravityColor = (gravite) => {
    switch (gravite) {
      case 'Critique':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Élevée':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Modérée':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Élevé':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Modéré':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  return (
    <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          Alertes Résidents
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-80 overflow-y-auto">
          {/* Incidents critiques */}
          {criticalRecords.length > 0 && (
            <div className="p-4 border-b border-slate-100">
              <h4 className="font-medium text-slate-900 text-sm mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-red-600" />
                Incidents Récents
              </h4>
              <div className="space-y-3">
                {criticalRecords.map((record, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="p-1.5 rounded-full bg-red-100 flex-shrink-0 mt-1">
                      <AlertTriangle className="w-3 h-3 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-medium text-slate-900 text-sm">
                          Résident ID: {record.resident_id?.slice(0, 8)}
                        </p>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getGravityColor(record.gravite)}`}
                        >
                          {record.gravite}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {record.observations}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {record.type_enregistrement} - {record.date_enregistrement}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Résidents à risque */}
          {highRiskResidents.length > 0 && (
            <div className="p-4">
              <h4 className="font-medium text-slate-900 text-sm mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-600" />
                Résidents à Risque
              </h4>
              <div className="space-y-3">
                {highRiskResidents.map((resident, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="p-1.5 rounded-full bg-orange-100 flex-shrink-0 mt-1">
                      <TrendingUp className="w-3 h-3 text-orange-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-medium text-slate-900 text-sm">
                          {resident.prenom} {resident.nom}
                        </p>
                        <div className="flex gap-1">
                          {resident.mobilite?.risque_chute === 'Élevé' && (
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getRiskColor('Élevé')}`}
                            >
                              Risque chute
                            </Badge>
                          )}
                          {resident.capacites_cognitives?.gir <= 2 && (
                            <Badge 
                              variant="outline" 
                              className="text-xs bg-purple-100 text-purple-800 border-purple-200"
                            >
                              GIR {resident.capacites_cognitives.gir}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-500">
                        Admission : {new Date(resident.date_entree).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {criticalRecords.length === 0 && highRiskResidents.length === 0 && (
            <div className="p-6 text-center text-slate-500">
              <Shield className="w-12 h-12 mx-auto mb-4 text-green-300" />
              <p>Aucune alerte critique</p>
              <p className="text-sm">Tous les résidents vont bien</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}