import React, { useState, useEffect } from "react";
import { Establishment, User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Save, Building2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function NewEstablishment() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  
  const [establishmentData, setEstablishmentData] = useState({
    nom: "",
    nom_complet: "",
    type_etablissement: "EHPAD",
    numero_finess: "",
    adresse: {
      rue: "",
      code_postal: "",
      ville: "",
      departement: "",
      region: ""
    },
    telephone: "",
    email: "",
    site_web: "",
    directeur: {
      nom: "",
      prenom: "",
      telephone: "",
      email: ""
    },
    capacite_accueil: "",
    services_proposes: [],
    agrement_alzheimer: false,
    tarif_hebergement_base: "",
    actif: true,
    date_ouverture: "",
    logo_url: "",
    couleur_theme: "#2563eb"
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        
        if (!currentUser.is_super_admin) {
          navigate(createPageUrl("Dashboard"));
        }
      } catch (error) {
        console.error("Erreur lors du chargement de l'utilisateur:", error);
        navigate(createPageUrl("Dashboard"));
      }
    };
    loadUser();
  }, [navigate]);

  const updateEstablishmentData = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setEstablishmentData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setEstablishmentData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!establishmentData.nom || !establishmentData.adresse.ville) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Convert numeric strings to numbers
      const dataToSubmit = {
        ...establishmentData,
        capacite_accueil: establishmentData.capacite_accueil ? parseInt(establishmentData.capacite_accueil) : undefined,
        tarif_hebergement_base: establishmentData.tarif_hebergement_base ? parseFloat(establishmentData.tarif_hebergement_base) : undefined
      };

      await Establishment.create(dataToSubmit);
      navigate(createPageUrl("SuperAdminDashboard"));
    } catch (error) {
      setError("Erreur lors de la création de l'établissement. Veuillez réessayer.");
      console.error("Erreur:", error);
    }

    setIsSubmitting(false);
  };

  if (!user || !user.is_super_admin) {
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
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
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
              Nouvel Établissement
            </h1>
            <p className="text-slate-600 mt-1">Créer un nouveau centre d'hébergement</p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Informations de base</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom de l'établissement <span className="text-red-500">*</span></Label>
                  <Input
                    id="nom"
                    value={establishmentData.nom}
                    onChange={(e) => updateEstablishmentData('nom', e.target.value)}
                    placeholder="Villa Sérénité"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nom_complet">Nom complet officiel</Label>
                  <Input
                    id="nom_complet"
                    value={establishmentData.nom_complet}
                    onChange={(e) => updateEstablishmentData('nom_complet', e.target.value)}
                    placeholder="Villa Sérénité - EHPAD Méditerranée"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type_etablissement">Type d'établissement</Label>
                  <Select 
                    value={establishmentData.type_etablissement} 
                    onValueChange={(value) => updateEstablishmentData('type_etablissement', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EHPAD">EHPAD</SelectItem>
                      <SelectItem value="Résidence Services">Résidence Services</SelectItem>
                      <SelectItem value="Foyer Logement">Foyer Logement</SelectItem>
                      <SelectItem value="USLD">USLD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="numero_finess">Numéro FINESS</Label>
                  <Input
                    id="numero_finess"
                    value={establishmentData.numero_finess}
                    onChange={(e) => updateEstablishmentData('numero_finess', e.target.value)}
                    placeholder="750000000"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="capacite_accueil">Capacité d'accueil</Label>
                  <Input
                    id="capacite_accueil"
                    type="number"
                    value={establishmentData.capacite_accueil}
                    onChange={(e) => updateEstablishmentData('capacite_accueil', e.target.value)}
                    placeholder="80"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date_ouverture">Date d'ouverture</Label>
                  <Input
                    id="date_ouverture"
                    type="date"
                    value={establishmentData.date_ouverture}
                    onChange={(e) => updateEstablishmentData('date_ouverture', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Address */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Adresse</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="adresse_rue">Rue et numéro <span className="text-red-500">*</span></Label>
                <Input
                  id="adresse_rue"
                  value={establishmentData.adresse.rue}
                  onChange={(e) => updateEstablishmentData('adresse.rue', e.target.value)}
                  placeholder="123 Avenue des Oliviers"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adresse_code_postal">Code postal</Label>
                  <Input
                    id="adresse_code_postal"
                    value={establishmentData.adresse.code_postal}
                    onChange={(e) => updateEstablishmentData('adresse.code_postal', e.target.value)}
                    placeholder="06000"
                    maxLength={5}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="adresse_ville">Ville <span className="text-red-500">*</span></Label>
                  <Input
                    id="adresse_ville"
                    value={establishmentData.adresse.ville}
                    onChange={(e) => updateEstablishmentData('adresse.ville', e.target.value)}
                    placeholder="Nice"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="adresse_departement">Département</Label>
                  <Input
                    id="adresse_departement"
                    value={establishmentData.adresse.departement}
                    onChange={(e) => updateEstablishmentData('adresse.departement', e.target.value)}
                    placeholder="Alpes-Maritimes"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adresse_region">Région</Label>
                <Input
                  id="adresse_region"
                  value={establishmentData.adresse.region}
                  onChange={(e) => updateEstablishmentData('adresse.region', e.target.value)}
                  placeholder="Provence-Alpes-Côte d'Azur"
                />
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Informations de contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telephone">Téléphone</Label>
                  <Input
                    id="telephone"
                    value={establishmentData.telephone}
                    onChange={(e) => updateEstablishmentData('telephone', e.target.value)}
                    placeholder="04 93 00 00 00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={establishmentData.email}
                    onChange={(e) => updateEstablishmentData('email', e.target.value)}
                    placeholder="contact@villa-serenite.fr"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="site_web">Site web</Label>
                <Input
                  id="site_web"
                  value={establishmentData.site_web}
                  onChange={(e) => updateEstablishmentData('site_web', e.target.value)}
                  placeholder="https://www.villa-serenite.fr"
                />
              </div>
            </CardContent>
          </Card>

          {/* Director Information */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Directeur</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="directeur_nom">Nom</Label>
                  <Input
                    id="directeur_nom"
                    value={establishmentData.directeur.nom}
                    onChange={(e) => updateEstablishmentData('directeur.nom', e.target.value)}
                    placeholder="Dupont"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="directeur_prenom">Prénom</Label>
                  <Input
                    id="directeur_prenom"
                    value={establishmentData.directeur.prenom}
                    onChange={(e) => updateEstablishmentData('directeur.prenom', e.target.value)}
                    placeholder="Marie"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="directeur_telephone">Téléphone</Label>
                  <Input
                    id="directeur_telephone"
                    value={establishmentData.directeur.telephone}
                    onChange={(e) => updateEstablishmentData('directeur.telephone', e.target.value)}
                    placeholder="06 12 34 56 78"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="directeur_email">Email</Label>
                  <Input
                    id="directeur_email"
                    type="email"
                    value={establishmentData.directeur.email}
                    onChange={(e) => updateEstablishmentData('directeur.email', e.target.value)}
                    placeholder="directeur@villa-serenite.fr"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Paramètres</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tarif_hebergement_base">Tarif de base (€/jour)</Label>
                  <Input
                    id="tarif_hebergement_base"
                    type="number"
                    step="0.01"
                    value={establishmentData.tarif_hebergement_base}
                    onChange={(e) => updateEstablishmentData('tarif_hebergement_base', e.target.value)}
                    placeholder="75.50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="couleur_theme">Couleur thème</Label>
                  <Input
                    id="couleur_theme"
                    type="color"
                    value={establishmentData.couleur_theme}
                    onChange={(e) => updateEstablishmentData('couleur_theme', e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch 
                  id="agrement_alzheimer"
                  checked={establishmentData.agrement_alzheimer}
                  onCheckedChange={(checked) => updateEstablishmentData('agrement_alzheimer', checked)}
                />
                <Label htmlFor="agrement_alzheimer">Unité Alzheimer agréée</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch 
                  id="actif"
                  checked={establishmentData.actif}
                  onCheckedChange={(checked) => updateEstablishmentData('actif', checked)}
                />
                <Label htmlFor="actif">Établissement actif</Label>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(createPageUrl("SuperAdminDashboard"))}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 min-w-32"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Création...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Créer l'Établissement
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}