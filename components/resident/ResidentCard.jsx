
import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, CalendarDays, ShieldAlert, Layers } from 'lucide-react';
import { differenceInYears } from 'date-fns';

const getStatusColor = (status) => {
  switch (status) {
    case 'Actif':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'Temporaire':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Sortie':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'Décédé':
      return 'bg-slate-200 text-slate-800 border-slate-300';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function ResidentCard({ resident, sectorsMap }) {
  const age = resident.date_naissance ? differenceInYears(new Date(), new Date(resident.date_naissance)) : 'N/A';
  const sectorName = resident.sector_id && sectorsMap ? sectorsMap[resident.sector_id] : null;

  return (
    <Link to={createPageUrl(`ResidentDetail?id=${resident.id}`)} className="group">
      <Card className="h-full bg-white/80 backdrop-blur-sm border-0 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
        <CardContent className="p-4 flex flex-col h-full">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center shrink-0">
              {resident.photo_url ? (
                <img
                  src={resident.photo_url}
                  alt={`${resident.prenom} ${resident.nom}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-blue-600" />
              )}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg leading-tight group-hover:text-blue-700 transition-colors">
                {resident.prenom} {resident.nom}
              </h3>
              <p className="text-sm text-slate-600">{age} ans</p>
            </div>
          </div>
          
          <div className="space-y-2 text-sm text-slate-700 flex-grow">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-slate-500 shrink-0" />
              <span>Entrée: <strong>{resident.date_entree ? new Date(resident.date_entree).toLocaleDateString('fr-FR') : 'N/A'}</strong></span>
            </div>
            {sectorName && (
               <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-500 shrink-0" />
                <span className="font-medium text-purple-700">{sectorName}</span>
              </div>
            )}
             {resident.mobilite?.risque_chute === 'Élevé' && (
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-500 shrink-0" />
                <span className="text-red-600 font-medium">Risque de chute élevé</span>
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-3 border-t border-slate-100">
            <Badge variant="outline" className={`w-full justify-center ${getStatusColor(resident.statut)}`}>
              {resident.statut}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
