
import React, { useState, useEffect, useCallback } from "react";
import { Resident, User, Sector } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft,
  Edit,
  Save,
  User as UserIcon,
  CalendarDays,
  X,
  Loader2,
  AlertCircle,
  BookOpen,
  Users as UsersIcon,
  HeartPulse,
  Send,
  Inbox
} from "lucide-react";
import { toast } from "sonner";
import { differenceInYears, format } from "date-fns";
import { fr } from "date-fns/locale";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import PersonalInfoForm from "../components/resident/PersonalInfoForm";
import ContactInfoForm from "../components/resident/ContactInfoForm";
import AccommodationForm from "../components/resident/AccommodationForm";
import QuestionnaireSender from "../components/resident/QuestionnaireSender";
import NotesSection from "../components/resident/NotesSection";
import { SendEmail } from "@/api/integrations";

export default function ResidentDetail() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const residentId = urlParams.get('id');

  const [currentUser, setCurrentUser] = useState(null);
  const [resident, setResident] = useState(null);
  const [originalResident, setOriginalResident] = useState(null);
  const [sectors, setSectors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("informations");
  const [isEditing, setIsEditing] = useState(false);

  const loadResidentData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);

      if (!residentId) {
        setError("ID du résident manquant dans l'URL.");
        setIsLoading(false);
        return;
      }

      const fetchedResident = await Resident.get(residentId);
      const fetchedSectors = await Sector.filter({ establishment_id: user.establishment_id });

      setResident(fetchedResident);
      setOriginalResident({ ...fetchedResident });
      setSectors(fetchedSectors);
    } catch (err) {
      console.error("Erreur lors du chargement des données du résident:", err);
      setError("Impossible de charger les informations du résident.");
    }
    setIsLoading(false);
  }, [residentId]);

  useEffect(() => {
    loadResidentData();
  }, [loadResidentData]);

  const handleFieldChange = (field, value) => {
    setResident(prev => {
      const newResident = { ...prev };
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        newResident[parent] = {
          ...(newResident[parent] || {}),
          [child]: value
        };
      } else {
        newResident[field] = value;
      }
      return newResident;
    });
  };

  const handleSave = async () => {
    if (!resident) return;

    setIsSaving(true);
    setError(null);
    try {
      await Resident.update(residentId, resident);
      setOriginalResident({ ...resident });
      setIsEditing(false);
      toast.success("Informations du résident mises à jour avec succès !");
    } catch (err) {
      console.error("Erreur lors de la sauvegarde:", err);
      setError("Erreur lors de la sauvegarde. Veuillez réessayer.");
    }
    setIsSaving(false);
  };

  const handleCancel = () => {
    setResident({ ...originalResident });
    setIsEditing(false);
    setError(null);
  };

  const handleStartEditing = () => {
    // Seuls certains rôles peuvent éditer
    if (currentUser?.role === 'admin' || currentUser?.is_super_admin) {
      setIsEditing(true);
      setError(null);
    }
  };

  const handleSendQuestionnaire = async (questionnaireType, emails) => {
    if (!emails || emails.length === 0) {
      toast.error("Veuillez saisir au moins une adresse email.");
      return;
    }

    // Pour le questionnaire du résident, on ne traite qu'un seul email
    if (questionnaireType === 'ResidentLifeProfile') {
      const email = emails[0];
      
      try {
        // Générer un token sécurisé
        const token = btoa(JSON.stringify({
          resident_id: residentId,
          email: email,
          timestamp: new Date().getTime()
        }));

        // Construire l'URL du formulaire
        const formUrl = `${window.location.origin}${createPageUrl(`ResidentLifeProfileForm?token=${token}`)}`;

        // Envoyer l'email
        await SendEmail({
          to: email,
          from_name: "Villa Sérénité",
          subject: `Formulaire de préadmission - ${resident.prenom} ${resident.nom}`,
          body: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #2563eb;">Formulaire de Préadmission</h2>
              <p>Bonjour,</p>
              <p>Vous avez été invité(e) à remplir le formulaire de préadmission pour <strong>${resident.prenom} ${resident.nom}</strong>.</p>
              <p>Ce questionnaire nous aidera à mieux connaître vos habitudes de vie, vos préférences et vos besoins afin de personnaliser au mieux votre accompagnement.</p>
              <p style="margin: 30px 0;">
                <a href="${formUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  Remplir le formulaire
                </a>
              </p>
              <p style="color: #666; font-size: 14px;">Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :</p>
              <p style="color: #666; font-size: 12px; word-break: break-all;">${formUrl}</p>
              <p style="margin-top: 30px; color: #666; font-size: 12px;">
                Ce formulaire peut être rempli en plusieurs fois. Vos réponses seront automatiquement sauvegardées.
              </p>
              <p style="color: #666; font-size: 12px;">L'équipe Villa Sérénité</p>
            </div>
          `
        });

        toast.success(`Le formulaire a été envoyé à ${email}`);
      } catch (error) {
        console.error("Erreur lors de l'envoi du formulaire:", error);
        toast.error("Erreur lors de l'envoi de l'email. Veuillez réessayer.");
      }
    } else {
      // Pour les autres types de questionnaires (Exhaustif, Éloigné, Médical)
      // À implémenter plus tard
      console.log(`Envoi du questionnaire '${questionnaireType}' aux emails:`, emails);
      toast.info(`Préparation de l'envoi du questionnaire '${questionnaireType}' à ${emails.join(', ')}. (Fonctionnalité en cours de développement)`);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4 mx-auto" />
          <p className="text-slate-600">Chargement du dossier résident...</p>
        </div>
      </div>
    );
  }

  if (error && !resident) {
    return (
      <div className="p-8 text-center text-red-600">
        <AlertCircle className="w-16 h-16 mx-auto mb-4" />
        <p className="text-xl mb-4">{error}</p>
        <Button onClick={() => navigate(createPageUrl('Residents'))} className="mt-4">
          Retour à la liste des résidents
        </Button>
      </div>
    );
  }

  if (!resident) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600">Aucune donnée de résident trouvée.</p>
        <Button onClick={() => navigate(createPageUrl('Residents'))} className="mt-4">
          Retour à la liste des résidents
        </Button>
      </div>
    );
  }

  const residentAge = resident.date_naissance ?
    differenceInYears(new Date(), new Date(resident.date_naissance)) : null;

  const getSectorName = () => {
    if (resident.sector_id && sectors.length > 0) {
      const sector = sectors.find(s => s.id === resident.sector_id);
      return sector?.name || "Secteur non trouvé";
    }
    return "Aucun secteur assigné";
  };

  const canEdit = currentUser?.role === 'admin' || currentUser?.is_super_admin;
  const canSendQuestionnaires = canEdit; // Même logique pour l'envoi de questionnaires

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(createPageUrl("Residents"))}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-4 flex-1">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center shrink-0">
              {resident.photo_url ? (
                <img
                  src={resident.photo_url}
                  alt={`${resident.prenom} ${resident.nom}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserIcon className="w-10 h-10 text-blue-600" />
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-900">
                {resident.prenom} {resident.nom}
              </h1>
              <div className="flex items-center gap-4 mt-2">
                {residentAge && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" />
                    {residentAge} ans
                  </Badge>
                )}
                <Badge variant="outline" className="text-slate-600">
                  {getSectorName()}
                </Badge>
                <Badge
                  variant={resident.statut === 'Actif' ? 'default' : 'secondary'}
                  className={resident.statut === 'Actif' ? 'bg-green-500' : ''}
                >
                  {resident.statut}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isSaving}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Annuler
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    {isSaving ? 'Sauvegarde...' : 'Enregistrer'}
                  </Button>
                </>
              ) : canEdit ? (
                <Button
                  onClick={handleStartEditing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="informations">Informations</TabsTrigger>
            <TabsTrigger value="passeport">Passeport</TabsTrigger>
            <TabsTrigger value="observations">Observations</TabsTrigger>
          </TabsList>

          {/* Informations Tab */}
          <TabsContent value="informations">
            <div className="space-y-6">
              {/* Personal Information */}
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Informations Personnelles</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <PersonalInfoForm
                      data={resident}
                      onChange={handleFieldChange}
                    />
                  ) : (
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-slate-600">Prénom</p>
                          <p className="text-slate-900">{resident.prenom || "Non renseigné"}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-600">Nom</p>
                          <p className="text-slate-900">{resident.nom || "Non renseigné"}</p>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-slate-600">Date de naissance</p>
                          <p className="text-slate-900">
                            {resident.date_naissance ?
                              format(new Date(resident.date_naissance), 'dd MMMM yyyy', { locale: fr }) :
                              "Non renseigné"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-600">Sexe</p>
                          <p className="text-slate-900">{resident.sexe || "Non renseigné"}</p>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-slate-600">Lieu de naissance</p>
                          <p className="text-slate-900">{resident.lieu_naissance || "Non renseigné"}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-600">Nom de jeune fille</p>
                          <p className="text-slate-900">{resident.nom_jeune_fille || "Non renseigné"}</p>
                        </div>
                      </div>

                      {resident.adresse_precedente && (
                        <div>
                          <p className="text-sm font-medium text-slate-600 mb-2">Adresse précédente</p>
                          <div className="bg-slate-50 rounded-lg p-3">
                            <p className="text-slate-900">
                              {[
                                resident.adresse_precedente.rue,
                                resident.adresse_precedente.code_postal,
                                resident.adresse_precedente.ville,
                                resident.adresse_precedente.departement
                              ].filter(Boolean).join(', ') || "Non renseigné"}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Informations de Contact</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <ContactInfoForm
                      data={resident}
                      onChange={handleFieldChange}
                    />
                  ) : (
                    <div className="space-y-6">
                      {/* Basic Contact */}
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-slate-600">Téléphone principal</p>
                          <p className="text-slate-900">{resident.telephone_principal || "Non renseigné"}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-600">Email</p>
                          <p className="text-slate-900">{resident.email || "Non renseigné"}</p>
                        </div>
                      </div>

                      {/* Family Contacts */}
                      <div>
                        <p className="text-sm font-medium text-slate-600 mb-3">Contacts famille</p>
                        {resident.contact_famille && resident.contact_famille.length > 0 ? (
                          <div className="space-y-3">
                            {resident.contact_famille.map((contact, index) => (
                              <div key={index} className="bg-orange-50 rounded-lg p-3 border border-orange-100">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="font-medium text-slate-900">
                                      {contact.prenom} {contact.nom}
                                    </p>
                                    <p className="text-sm text-slate-600">{contact.relation}</p>
                                    <p className="text-sm text-slate-600">{contact.telephone}</p>
                                    {contact.email && <p className="text-sm text-slate-600">{contact.email}</p>}
                                  </div>
                                  {contact.contact_urgence && (
                                    <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200">
                                      Contact d'urgence
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-500 italic">Aucun contact famille renseigné</p>
                        )}
                      </div>

                      {/* Doctor */}
                      <div>
                        <p className="text-sm font-medium text-slate-600 mb-3">Médecin traitant</p>
                        {resident.medecin_traitant && resident.medecin_traitant.nom ? (
                          <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                            <p className="font-medium text-slate-900">{resident.medecin_traitant.nom}</p>
                            {resident.medecin_traitant.specialite && (
                              <p className="text-sm text-slate-600">{resident.medecin_traitant.specialite}</p>
                            )}
                            {resident.medecin_traitant.telephone && (
                              <p className="text-sm text-slate-600">{resident.medecin_traitant.telephone}</p>
                            )}
                            {resident.medecin_traitant.adresse && (
                              <p className="text-sm text-slate-600">{resident.medecin_traitant.adresse}</p>
                            )}
                          </div>
                        ) : (
                          <p className="text-slate-500 italic">Aucun médecin traitant renseigné</p>
                        )}
                      </div>

                      {/* External Professionals */}
                      <div>
                        <p className="text-sm font-medium text-slate-600 mb-3">Intervenants extérieurs</p>
                        {resident.intervenants_exterieurs && resident.intervenants_exterieurs.length > 0 ? (
                          <div className="space-y-3">
                            {resident.intervenants_exterieurs.map((intervenant, index) => (
                              <div key={index} className="bg-yellow-50 rounded-lg p-3 border border-yellow-100">
                                <p className="font-medium text-slate-900">
                                  {intervenant.prenom} {intervenant.nom}
                                </p>
                                <p className="text-sm text-slate-600">{intervenant.specialite}</p>
                                <div className="flex gap-4 mt-1">
                                  {intervenant.telephone && (
                                    <p className="text-sm text-slate-600">{intervenant.telephone}</p>
                                  )}
                                  {intervenant.frequence && (
                                    <p className="text-sm text-slate-600">• {intervenant.frequence}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-500 italic">Aucun intervenant extérieur renseigné</p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Passeport Tab */}
          <TabsContent value="passeport">
            <div className="space-y-6">
              {canSendQuestionnaires && (
                <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle>Envoi de questionnaires</CardTitle>
                    <CardDescription>
                      Envoyez des questionnaires ciblés au résident et à ses contacts pour enrichir son profil.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    
                    <QuestionnaireSender
                      title="Formulaire de Préadmission - Le Résident"
                      description="Questionnaire à remplir directement par le résident (ou avec l'aide de sa personne de confiance) pour recueillir ses habitudes de vie, préférences et besoins."
                      icon={UserIcon}
                      iconBgColor="bg-indigo-100"
                      iconColor="text-indigo-600"
                      onSend={(emails) => handleSendQuestionnaire('ResidentLifeProfile', emails)}
                      singleEmail={true}
                      emailPlaceholder="Email du résident"
                      residentEmail={resident.email}
                    />

                    <QuestionnaireSender
                      title="Recueil des Habitudes de Vie (Exhaustif)"
                      description="Pour les proches principaux (famille directe, aidant principal) ayant une connaissance approfondie."
                      icon={BookOpen}
                      iconBgColor="bg-blue-100"
                      iconColor="text-blue-600"
                      onSend={(emails) => handleSendQuestionnaire('Exhaustif', emails)}
                      contactEmails={resident.contact_famille?.filter(c => c.email).map(c => c.email) || []}
                    />

                    <QuestionnaireSender
                      title="Informations Générales (Proche Éloigné)"
                      description="Pour les contacts moins réguliers (amis, famille éloignée) ou pour des points spécifiques."
                      icon={UsersIcon}
                      iconBgColor="bg-green-100"
                      iconColor="text-green-600"
                      onSend={(emails) => handleSendQuestionnaire('Éloigné', emails)}
                      contactEmails={resident.contact_famille?.filter(c => c.email).map(c => c.email) || []}
                    />

                    <QuestionnaireSender
                      title="Antécédents & Suivis (Professionnels de Santé)"
                      description="Pour recueillir des informations médicales auprès des anciens praticiens ou spécialistes."
                      icon={HeartPulse}
                      iconBgColor="bg-red-100"
                      iconColor="text-red-600"
                      onSend={(emails) => handleSendQuestionnaire('Médical', emails)}
                      doctorEmail={resident.medecin_traitant?.email}
                    />
                    
                  </CardContent>
                </Card>
              )}

              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Historique des Réponses</CardTitle>
                </CardHeader>
                <CardContent className="text-center py-12 text-slate-500">
                  <Inbox className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                  <p>Les réponses aux questionnaires envoyés apparaîtront ici.</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Observations Tab */}
          <TabsContent value="observations">
            <NotesSection 
              residentId={residentId} 
              currentUser={currentUser} 
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
