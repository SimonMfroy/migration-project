import React, { useState, useEffect, useMemo } from 'react';
import { Resident, User, Sector } from '@/api/entities';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, UserPlus, Search, Frown } from 'lucide-react';

import ResidentCard from '../components/resident/ResidentCard';

export default function ResidentsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [residents, setResidents] = useState([]);
  const [sectors, setSectors] = useState([]); // New state for sectors
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Actif');

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        
        const urlParams = new URLSearchParams(window.location.search);
        const establishmentIdFromUrl = urlParams.get('establishment');
        
        let establishmentId = currentUser.is_super_admin && establishmentIdFromUrl 
          ? establishmentIdFromUrl 
          : currentUser.establishment_id;
        
        if (establishmentId) {
          const [allResidents, allSectors] = await Promise.all([
            Resident.filter({ establishment_id: establishmentId }, '-created_date', 100),
            Sector.filter({ establishment_id: establishmentId })
          ]);
          setResidents(allResidents);
          setSectors(allSectors);
        } else {
          const allResidents = await Resident.list('-created_date', 200);
          setResidents(allResidents);
          setSectors([]);
        }

      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        navigate(createPageUrl('Dashboard'));
      }
      setIsLoading(false);
    };
    loadData();
  }, [navigate]);

  const sectorsMap = useMemo(() => 
    sectors.reduce((acc, sector) => {
      acc[sector.id] = sector.name;
      return acc;
    }, {}), [sectors]);

  const filteredResidents = useMemo(() => {
    if (!user) return [];
    
    let userResidents = [];
    if (user.role === 'admin' || user.role === 'nurse' || user.role === 'caregiver' || user.role === 'super_admin') {
      userResidents = residents;
    } else if (user.role === 'doctor') {
      userResidents = residents.filter(p => p.medecin_traitant?.nom?.toLowerCase().includes(user.full_name.toLowerCase()));
    }

    return userResidents.filter(resident => {
      const nameMatch = `${resident.prenom} ${resident.nom}`.toLowerCase().includes(searchTerm.toLowerCase());
      const statusMatch = statusFilter === 'Tous' || resident.statut === statusFilter;
      return nameMatch && statusMatch;
    });
  }, [residents, user, searchTerm, statusFilter]);

  const pageTitle = user?.role === 'admin' || user?.role === 'super_admin' ? "Gestion des Résidents" : "Mes Résidents";

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-600" />
              {pageTitle}
            </h1>
            <p className="text-slate-600 mt-1">Consultez et gérez les dossiers des résidents.</p>
          </div>
          {(user?.role === 'admin' || user?.role === 'super_admin') && (
            <Button
              onClick={() => navigate(createPageUrl('NewResident'))}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Nouveau Résident
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              type="text"
              placeholder="Rechercher par nom..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11"
            />
          </div>
          <div className="md:w-48">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Tous les statuts</SelectItem>
                <SelectItem value="Actif">Actif</SelectItem>
                <SelectItem value="Temporaire">Temporaire</SelectItem>
                <SelectItem value="Sortie">Sortie</SelectItem>
                <SelectItem value="Décédé">Décédé</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Resident Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white/50 rounded-xl p-4 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-200"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredResidents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredResidents.map(resident => (
              <ResidentCard key={resident.id} resident={resident} sectorsMap={sectorsMap} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white/50 rounded-xl">
            <Frown className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-800">Aucun résident trouvé</h3>
            <p className="text-slate-500 mt-2">Essayez d'ajuster vos filtres de recherche.</p>
          </div>
        )}
      </div>
    </div>
  );
}