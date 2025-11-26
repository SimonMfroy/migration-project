
import React, { useState, useEffect, useCallback } from "react";
import { Establishment, Sector } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Save, Settings, AlertCircle, Loader2, Plus, MoreHorizontal, Edit, Trash2, Layers, Mail } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";

import SectorForm from "../components/establishment/SectorForm";
import UserInvitationForm from "../components/establishment/UserInvitationForm";
import { sendInvitationEmail } from "@/api/functions";

export default function EstablishmentSettings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [establishment, setEstablishment] = useState(null);
  const [sectors, setSectors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // States for invitations
  const [invitations, setInvitations] = useState([]);
  const [isInviting, setIsInviting] = useState(false);

  // States for sector management
  const [isSectorFormOpen, setIsSectorFormOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [selectedSector, setSelectedSector] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      setUser(currentUser);

      const urlParams = new URLSearchParams(window.location.search);
      let establishmentId = urlParams.get('id');

      // Permettre l'accès si l'utilisateur est super-admin OU s'il a le rôle 'admin'.
      if (!currentUser.is_super_admin && currentUser.role !== 'admin') {
        navigate(createPageUrl("Dashboard"));
        return;
      }
      
      if (!establishmentId) {
        if (currentUser.establishment_id) {
          establishmentId = currentUser.establishment_id;
        } else {
          throw new Error("Aucun ID d'établissement trouvé pour cet utilisateur.");
        }
      }

      const [establishmentData, sectorsData] = await Promise.all([
        Establishment.get(establishmentId),
        Sector.filter({ establishment_id: establishmentId })
      ]);
      
      setEstablishment(establishmentData);
      setSectors(sectorsData);
    } catch (err) {
      setError("Impossible de charger les informations de l'établissement.");
      console.error(err);
    }
    setIsLoading(false);
  }, [navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateEstablishmentData = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setEstablishment(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setEstablishment(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!establishment) return;

    setIsSubmitting(true);
    setError(null);

    try {
      // Convert numeric strings to numbers
      const dataToSubmit = {
        ...establishment,
        capacite_accueil: establishment.capacite_accueil ? parseInt(establishment.capacite_accueil) : undefined,
        tarif_hebergement_base: establishment.tarif_hebergement_base ? parseFloat(establishment.tarif_hebergement_base) : undefined
      };
      
      await Establishment.update(establishment.id, dataToSubmit);
      toast.success("Établissement mis à jour avec succès !");
      loadData(); // Re-fetch data to confirm changes
    } catch (error) {
      setError("Erreur lors de la mise à jour. Veuillez réessayer.");
      console.error("Erreur:", error);
    }

    setIsSubmitting(false);
  };

  // Invitation management functions
  const handleAddInvitation = () => {
    setInvitations(prev => [...prev, { prenom: '', nom: '', email: '', role: 'user', sector_id: '', telephone: '' }]);
  };

  const handleUpdateInvitation = (index, field, value) => {
    const newInvitations = [...invitations];
    newInvitations[index][field] = value;
    setInvitations(newInvitations);
  };

  const handleRemoveInvitation = (index) => {
    setInvitations(prev => prev.filter((_, i) => i !== index));
  };
  
  const handleSendInvitations = async () => {
    setIsInviting(true);
    setError(null);

    const validInvitations = invitations.filter(inv => inv.prenom && inv.nom && inv.email && inv.role);

    if (validInvitations.length !== invitations.length) {
      setError("Veuillez remplir tous les champs obligatoires (prénom, nom, email, rôle) pour chaque invitation.");
      setIsInviting(false);
      return;
    }

    try {
      // Envoyer les emails d'invitation via Sweego
      for (const inv of validInvitations) {
        // Créer un token d'invitation basé sur l'email et quelques données
        const invitationData = {
          email: inv.email,
          full_name: `${inv.prenom} ${inv.nom}`,
          role: inv.role,
          establishment_id: establishment.id,
          sector_id: inv.sector_id || null,
          telephone: inv.telephone || '',
        };
        
        // Encoder les données d'invitation dans le lien
        const token = btoa(JSON.stringify(invitationData));
        const invitationUrl = `${window.location.origin}${createPageUrl(`AcceptInvitation?token=${token}`)}`;
        
        const roleLabel = {
          'admin': 'Administrateur',
          'doctor': 'Médecin',
          'nurse': 'Infirmier(ère)',
          'caregiver': 'Aide-soignant(e)',
          'user': 'Utilisateur'
        }[inv.role] || 'Utilisateur';

        const emailBody = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 28px;">Villa Sérénité</h1>
              <p style="color: #e0e7ff; margin: 10px 0 0 0;">Plateforme de gestion des établissements</p>
            </div>
            
            <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <h2 style="color: #1e293b; margin-bottom: 20px;">Bonjour ${inv.prenom},</h2>
              
              <p style="color: #475569; line-height: 1.6; margin-bottom: 20px;">
                Vous avez été invité à rejoindre la plateforme de l'établissement 
                <strong style="color: #2563eb;">"${establishment.nom}"</strong> en tant que <strong>${roleLabel}</strong>.
              </p>
              
              <p style="color: #475569; line-height: 1.6; margin-bottom: 30px;">
                Pour finaliser votre inscription et accéder à votre compte, veuillez cliquer sur le bouton ci-dessous :
              </p>
              
              <div style="text-align: center; margin: 40px 0;">
                <a href="${invitationUrl}" 
                   style="display: inline-block; 
                          padding: 15px 30px; 
                          background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); 
                          color: white; 
                          text-decoration: none; 
                          border-radius: 8px; 
                          font-weight: bold; 
                          font-size: 16px;
                          box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);">
                  Accepter l'invitation
                </a>
              </div>
              
              <div style="background: #f8fafc; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 30px 0;">
                <p style="color: #64748b; margin: 0; font-size: 14px;">
                  <strong>Important :</strong> Ce lien est personnel et ne doit pas être partagé. 
                  Vous devrez vous connecter avec votre compte Google pour finaliser l'inscription.
                </p>
              </div>
              
              <p style="color: #475569; line-height: 1.6; margin-top: 30px;">
                Si vous avez des questions, n'hésitez pas à contacter l'équipe de <strong>${establishment.nom}</strong>.
              </p>
              
              <hr style="border: none; height: 1px; background: #e2e8f0; margin: 30px 0;">
              
              <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">
                Cet e-mail a été envoyé par ${establishment.nom} via Villa Sérénité
              </p>
            </div>
          </div>
        `;

        await sendInvitationEmail({
          to: inv.email,
          subject: `Invitation à rejoindre ${establishment.nom}`,
          body: emailBody,
          recipientName: `${inv.prenom} ${inv.nom}`
        });
      }

      toast.success(`${validInvitations.length} invitation(s) envoyée(s) avec succès !`);
      setInvitations([]);
    } catch (err) {
      setError("Une erreur est survenue lors de l'envoi des invitations. Veuillez réessayer.");
      console.error("Erreur d'envoi d'invitations:", err);
    }

    setIsInviting(false);
  };

  // Sector management functions
  const handleOpenSectorForm = (sector = null) => {
    setSelectedSector(sector);
    setIsSectorFormOpen(true);
  };

  const handleSaveSector = async (formData) => {
    try {
      if (selectedSector) {
        await Sector.update(selectedSector.id, formData);
        toast.success("Secteur modifié avec succès !");
      } else {
        await Sector.create({ ...formData, establishment_id: establishment.id });
        toast.success("Secteur créé avec succès !");
      }
      setIsSectorFormOpen(false);
      setSelectedSector(null);
      await loadData();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde du secteur:", error);
      toast.error("Erreur lors de la sauvegarde du secteur");
    }
  };

  const handleOpenDeleteConfirm = (sector) => {
    setSelectedSector(sector);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteSector = async () => {
    if (!selectedSector) return;
    try {
      await Sector.delete(selectedSector.id);
      toast.success("Secteur supprimé avec succès !");
      setIsDeleteConfirmOpen(false);
      setSelectedSector(null);
      await loadData();
    } catch (error) {
      console.error("Erreur lors de la suppression du secteur:", error);
      toast.error("Erreur lors de la suppression du secteur");
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4 mx-auto" />
          <p className="text-slate-600">Chargement des paramètres...</p>
        </div>
      </div>
    );
  }

  if (error && !establishment) {
    return (
      <div className="p-8">
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(user.is_super_admin ? createPageUrl("SuperAdminDashboard") : createPageUrl("EstablishmentDashboard"))}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Settings className="w-8 h-8 text-blue-600" />
              Mon Établissement
            </h1>
            <p className="text-slate-600 mt-1">Gérer les informations de votre centre</p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Informations de base</CardTitle>
              <CardDescription>Nom, type et capacité de l'établissement.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom de l'établissement <span className="text-red-500">*</span></Label>
                  <Input
                    id="nom"
                    value={establishment.nom || ""}
                    onChange={(e) => updateEstablishmentData('nom', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacite_accueil">Capacité d'accueil</Label>
                  <Input
                    id="capacite_accueil"
                    type="number"
                    value={establishment.capacite_accueil || ""}
                    onChange={(e) => updateEstablishmentData('capacite_accueil', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Contact et Adresse</CardTitle>
              <CardDescription>Coordonnées de l'établissement.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="adresse_rue">Rue et numéro <span className="text-red-500">*</span></Label>
                  <Input
                    id="adresse_rue"
                    value={establishment.adresse?.rue || ""}
                    onChange={(e) => updateEstablishmentData('adresse.rue', e.target.value)}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="adresse_code_postal">Code postal</Label>
                    <Input
                      id="adresse_code_postal"
                      value={establishment.adresse?.code_postal || ""}
                      onChange={(e) => updateEstablishmentData('adresse.code_postal', e.target.value)}
                      maxLength={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adresse_ville">Ville <span className="text-red-500">*</span></Label>
                    <Input
                      id="adresse_ville"
                      value={establishment.adresse?.ville || ""}
                      onChange={(e) => updateEstablishmentData('adresse.ville', e.target.value)}
                    />
                  </div>
                </div>
                 <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="telephone">Téléphone</Label>
                      <Input
                        id="telephone"
                        value={establishment.telephone || ""}
                        onChange={(e) => updateEstablishmentData('telephone', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={establishment.email || ""}
                        onChange={(e) => updateEstablishmentData('email', e.target.value)}
                      />
                    </div>
                </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-600" />
                  Secteurs et Unités
                </CardTitle>
                <CardDescription>Organisez votre établissement en secteurs spécialisés.</CardDescription>
              </div>
              <Button
                type="button"
                onClick={() => handleOpenSectorForm()}
                size="sm"
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nouveau Secteur
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              {sectors.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Spécificité</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sectors.map((sector) => (
                      <TableRow key={sector.id}>
                        <TableCell className="font-medium">{sector.name}</TableCell>
                        <TableCell className="text-slate-600">{sector.specifity || "N/A"}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleOpenSectorForm(sector)}>
                                <Edit className="mr-2 h-4 w-4" /> Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleOpenDeleteConfirm(sector)} className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Layers className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-700">Aucun secteur configuré</h3>
                  <p className="text-slate-500 mt-2">Créez des secteurs pour organiser votre établissement.</p>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* User Invitation Card */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-green-600" />
                Inviter des Utilisateurs
              </CardTitle>
              <CardDescription>Ajoutez de nouveaux membres du personnel à votre établissement.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {invitations.map((inv, index) => (
                <UserInvitationForm 
                  key={index}
                  index={index}
                  invitation={inv}
                  sectors={sectors}
                  onUpdate={handleUpdateInvitation}
                  onRemove={handleRemoveInvitation}
                />
              ))}
              <div className="flex justify-between items-center pt-2">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={handleAddInvitation}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter un utilisateur
                </Button>
                {invitations.length > 0 && (
                   <Button 
                    type="button" 
                    onClick={handleSendInvitations} 
                    disabled={isInviting || !establishment}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isInviting ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <Mail className="w-4 h-4 mr-2" />
                    )}
                    Envoyer {invitations.length} invitation(s)
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Personnalisation</CardTitle>
              <CardDescription>Adaptez l'apparence de l'interface.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid md:grid-cols-2 gap-4 items-center">
                 <div className="space-y-2">
                    <Label htmlFor="logo_url">URL du logo</Label>
                    <Input
                      id="logo_url"
                      value={establishment.logo_url || ""}
                      onChange={(e) => updateEstablishmentData('logo_url', e.target.value)}
                    />
                  </div>
                <div className="space-y-2">
                  <Label htmlFor="couleur_theme">Couleur principale</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="couleur_theme"
                      type="color"
                      value={establishment.couleur_theme || "#2563eb"}
                      onChange={(e) => updateEstablishmentData('couleur_theme', e.target.value)}
                      className="p-1 h-10 w-14"
                    />
                    <span className="text-sm text-slate-600">{establishment.couleur_theme}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 min-w-32"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Sauvegarde...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Enregistrer
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* Sector Form Dialog */}
      <Dialog open={isSectorFormOpen} onOpenChange={setIsSectorFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedSector ? "Modifier le secteur" : "Nouveau secteur"}</DialogTitle>
            <DialogDescription>
              {selectedSector
                ? "Mettez à jour les informations de ce secteur."
                : "Créez un nouveau secteur pour votre établissement."}
            </DialogDescription>
          </DialogHeader>
          <SectorForm
            sector={selectedSector}
            onSave={handleSaveSector}
            onCancel={() => setIsSectorFormOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer le secteur "{selectedSector?.name}" ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteConfirmOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDeleteSector}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
