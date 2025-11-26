import React, { useState, useEffect, useCallback, useMemo } from "react";
import { User, Sector } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Shield, Plus, Info, UserCheck, UserX, MailPlus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

import StaffTable from "../components/staff/StaffTable";
import StaffForm from "../components/staff/StaffForm";

export default function StaffPage() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [staff, setStaff] = useState([]);
  const [sectors, setSectors] = useState([]); // New state for sectors
  const [isLoading, setIsLoading] = useState(true);
  const [establishmentId, setEstablishmentId] = useState(null);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);

      if (user.role !== 'admin' && !user.is_super_admin) {
        navigate(createPageUrl("Dashboard"));
        return;
      }

      const urlParams = new URLSearchParams(window.location.search);
      const estId = urlParams.get('establishment');
      setEstablishmentId(estId);

      let establishmentIdForFilter = user.is_super_admin && estId ? estId : user.establishment_id;
      
      let staffList = [];
      let sectorsData = [];

      if (establishmentIdForFilter) {
          [staffList, sectorsData] = await Promise.all([
            User.filter({ establishment_id: establishmentIdForFilter }),
            Sector.filter({ establishment_id: establishmentIdForFilter })
          ]);
      }
      
      setStaff(staffList);
      setSectors(sectorsData);
    } catch (error) {
      console.error("Erreur lors du chargement des données:", error);
      navigate(createPageUrl("Dashboard"));
    }
    setIsLoading(false);
  }, [navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);
  
  const sectorsMap = useMemo(() => 
    sectors.reduce((acc, sector) => {
      acc[sector.id] = sector.name;
      return acc;
    }, {}), [sectors]);

  const handleEdit = (staffMember) => {
    setSelectedStaff(staffMember);
    setIsFormOpen(true);
  };

  const handleToggleActive = async (staffMember) => {
    try {
      await User.update(staffMember.id, { actif: !staffMember.actif });
      await loadData(); // Reload data to reflect changes
    } catch (error) {
      console.error("Erreur lors de la modification du statut:", error);
    }
  };

  const handleSave = async (updatedData) => {
    if (!selectedStaff) return;
    try {
      await User.update(selectedStaff.id, updatedData);
      setIsFormOpen(false);
      setSelectedStaff(null);
      await loadData();
    } catch (error) {
      console.error("Erreur lors de la mise à jour du membre du personnel:", error);
    }
  };

  if (isLoading || !currentUser || (currentUser.role !== 'admin' && !currentUser.is_super_admin)) {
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
              <Shield className="w-8 h-8 text-blue-600" />
              Gestion du Personnel
            </h1>
            <p className="text-slate-600 mt-1">Gérer les comptes et les rôles des employés</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={() => setIsInfoOpen(true)}
              variant="outline"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter via Dashboard
            </Button>
            {establishmentId && currentUser.is_super_admin && (
               <Button 
                onClick={() => navigate(createPageUrl(`InviteAdmin?establishment=${establishmentId}`))}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <MailPlus className="w-4 h-4 mr-2" />
                Inviter un Admin
              </Button>
            )}
          </div>
        </div>

        {/* Staff Table */}
        <StaffTable 
          staff={staff} 
          onEdit={handleEdit} 
          onToggleActive={handleToggleActive} 
          sectorsMap={sectorsMap}
        />
      </div>
      
      {/* Edit Staff Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Modifier le profil de {selectedStaff?.full_name}</DialogTitle>
            <DialogDescription>
              Mettez à jour les informations et les autorisations du membre du personnel.
            </DialogDescription>
          </DialogHeader>
          {selectedStaff && (
            <StaffForm 
              staffMember={selectedStaff}
              onSave={handleSave}
              onCancel={() => setIsFormOpen(false)}
              sectors={sectors}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Add Staff Info Dialog */}
      <Dialog open={isInfoOpen} onOpenChange={setIsInfoOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-600" />
              Comment ajouter un membre du personnel ?
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="py-4 space-y-4 text-slate-700">
            <p>
              Pour des raisons de sécurité, l'ajout de nouveaux utilisateurs se fait via le système d'invitation de la plateforme.
            </p>
            <p>
              Les <strong>super-admins</strong> peuvent envoyer un lien d'invitation pour créer un administrateur d'établissement.
            </p>
            <p>
              Les <strong>administrateurs d'établissement</strong> peuvent inviter de nouveaux employés depuis le panneau de gestion des utilisateurs de l'application (en haut à droite de l'écran).
            </p>
            <p>
              Une fois l'invitation acceptée, le nouvel utilisateur apparaîtra dans cette liste.
            </p>
          </DialogDescription>
          <DialogFooter>
            <Button onClick={() => setIsInfoOpen(false)}>Compris</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}