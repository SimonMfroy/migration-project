import React, { useState, useEffect } from "react";
import { QuestionnaireResponse, Resident } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Heart, 
  CheckCircle, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight,
  Loader2,
  Home as HomeIcon
} from "lucide-react";
import { toast } from "sonner";

export default function ResidentLifeProfileForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [resident, setResident] = useState(null);
  const [token, setToken] = useState(null);

  const [formData, setFormData] = useState({
    identite: {
      nom: "",
      prenom: "",
      appellation_preferee: "",
      objets_importants: "",
      rituel_important: ""
    },
    famille: {
      nombre_freres_soeurs: "",
      nombre_enfants: "",
      nombre_petits_enfants: "",
      nombre_arriere_petits_enfants: "",
      situation_couple: "",
      details_couple: "",
      contact_prioritaire_nom: "",
      contact_prioritaire_relation: ""
    },
    vie_sociale: {
      apprecie_visites: null,
      personnes_vues_regulierement: [],
      croyant: null,
      pratiquant: null,
      religion: "",
      habitudes_religieuses: "",
      souhaite_voter: null,
      vote_par_procuration: null
    },
    vie_professionnelle: {
      profession_principale: "",
      autres_metiers: "",
      metier_reve: "",
      profession_conjoint: "",
      niveau_scolaire: ""
    },
    histoire_de_vie: {
      evenements_marquants: ""
    },
    habitudes_quotidiennes: {
      heure_lever: "",
      heure_petit_dejeuner: "",
      occupations_matin: "",
      heure_repas_midi: "",
      fait_sieste: null,
      heure_sieste: "",
      occupations_apres_midi: "",
      heure_diner: "",
      occupations_apres_diner: "",
      heure_coucher: "",
      emissions_preferees: [],
      dort_bien: null,
      problemes_sommeil: "",
      habitude_avant_dormir: null,
      details_habitude_sommeil: ""
    },
    sorties_habitudes: {
      frequence_sorties: "",
      frequence_details: "",
      accompagne_sorties: null,
      accompagne_par: "",
      tendance_temperature: "",
      fumeur: null,
      type_tabac: []
    },
    taches_quotidiennes: {
      realise_taches: null,
      taches_realisees: [],
      taches_a_conserver: []
    },
    activites_centres_interet: {
      centres_interet_souhaites: [],
      centres_interet_actuels: "",
      cinema: "",
      genre_films: "",
      musique: "",
      genre_musique: "",
      lecture: "",
      genre_lecture: "",
      a_voyage: null,
      pays_visites: "",
      chant: "",
      danse: "",
      types_danse: "",
      theatre: "",
      jeux: "",
      types_jeux: ""
    },
    repas: {
      petit_dejeuner_aliments: [],
      petit_dejeuner_boissons: [],
      plats_preferes: "",
      plats_detestes: "",
      aliments_interdits: "",
      texture_repas: "",
      bon_appetit: null,
      details_appetit: ""
    },
    deplacements: {
      marche_seul: "",
      details_marche: "",
      fauteuil_roulant: null,
      type_fauteuil: "",
      se_leve_seul: "",
      monte_escaliers: ""
    },
    capacites_sensorielles: {
      vue: "",
      porte_lunettes: null,
      audition: "",
      porte_appareil_auditif: null,
      communication: "",
      details_communication: ""
    },
    hygiene_habillage: {
      toilette: "",
      preference_toilette: "",
      frequence_toilette: "",
      habillage: "",
      preferences_vestimentaires: ""
    },
    sante: {
      allergies: null,
      liste_allergies: "",
      douleurs_chroniques: null,
      localisation_douleurs: "",
      troubles_memoire: null,
      details_troubles_memoire: "",
      protheses: null,
      types_protheses: ""
    }
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const urlToken = urlParams.get('token');
        
        if (!urlToken) {
          setError("Lien invalide. Aucun token trouvé.");
          setIsLoading(false);
          return;
        }

        setToken(urlToken);

        // Décoder le token pour obtenir l'ID du résident
        const decodedToken = JSON.parse(atob(urlToken));
        const residentId = decodedToken.resident_id;

        if (!residentId) {
          setError("Token invalide.");
          setIsLoading(false);
          return;
        }

        // Charger les informations du résident
        const residentData = await Resident.get(residentId);
        setResident(residentData);

        // Pré-remplir nom et prénom
        setFormData(prev => ({
          ...prev,
          identite: {
            ...prev.identite,
            nom: residentData.nom || "",
            prenom: residentData.prenom || ""
          }
        }));

      } catch (err) {
        console.error("Erreur lors du chargement:", err);
        setError("Impossible de charger les informations. Veuillez vérifier le lien.");
      }
      setIsLoading(false);
    };

    loadData();
  }, []);

  const steps = [
    { title: "Identité et repères", section: "identite" },
    { title: "Famille et entourage", section: "famille" },
    { title: "Vie sociale et citoyenne", section: "vie_sociale" },
    { title: "Vie professionnelle", section: "vie_professionnelle" },
    { title: "Histoire de vie", section: "histoire_de_vie" },
    { title: "Habitudes quotidiennes", section: "habitudes_quotidiennes" },
    { title: "Sorties et habitudes", section: "sorties_habitudes" },
    { title: "Tâches quotidiennes", section: "taches_quotidiennes" },
    { title: "Activités et centres d'intérêt", section: "activites_centres_interet" },
    { title: "Repas", section: "repas" },
    { title: "Déplacements", section: "deplacements" },
    { title: "Capacités sensorielles", section: "capacites_sensorielles" },
    { title: "Hygiène et habillage", section: "hygiene_habillage" },
    { title: "Santé", section: "sante" }
  ];

  const updateField = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const decodedToken = JSON.parse(atob(token));
      
      await QuestionnaireResponse.create({
        establishment_id: resident.establishment_id,
        resident_id: resident.id,
        questionnaire_type: "ResidentLifeProfile",
        submitted_by_email: decodedToken.email || "non-renseigné",
        submitted_by_name: `${formData.identite.prenom} ${formData.identite.nom}`,
        submitted_by_relation: "Résident",
        submission_date: new Date().toISOString(),
        status: "completed",
        data: formData
      });

      setSuccess(true);
      toast.success("Formulaire envoyé avec succès !");
      
    } catch (err) {
      console.error("Erreur lors de la soumission:", err);
      setError("Une erreur est survenue lors de l'envoi. Veuillez réessayer.");
    }

    setIsSubmitting(false);
  };

  const renderStepContent = () => {
    const step = steps[currentStep];
    
    switch(step.section) {
      case "identite":
        return <IdentiteSection data={formData.identite} updateField={(field, value) => updateField('identite', field, value)} />;
      case "famille":
        return <FamilleSection data={formData.famille} updateField={(field, value) => updateField('famille', field, value)} />;
      case "vie_sociale":
        return <VieSocialeSection data={formData.vie_sociale} updateField={(field, value) => updateField('vie_sociale', field, value)} />;
      case "vie_professionnelle":
        return <VieProfessionnelleSection data={formData.vie_professionnelle} updateField={(field, value) => updateField('vie_professionnelle', field, value)} />;
      case "histoire_de_vie":
        return <HistoireDeVieSection data={formData.histoire_de_vie} updateField={(field, value) => updateField('histoire_de_vie', field, value)} />;
      case "habitudes_quotidiennes":
        return <HabitudesQuotidiennesSection data={formData.habitudes_quotidiennes} updateField={(field, value) => updateField('habitudes_quotidiennes', field, value)} />;
      case "sorties_habitudes":
        return <SortiesHabitudesSection data={formData.sorties_habitudes} updateField={(field, value) => updateField('sorties_habitudes', field, value)} />;
      case "taches_quotidiennes":
        return <TachesQuotidiennesSection data={formData.taches_quotidiennes} updateField={(field, value) => updateField('taches_quotidiennes', field, value)} />;
      case "activites_centres_interet":
        return <ActivitesCentresInteretSection data={formData.activites_centres_interet} updateField={(field, value) => updateField('activites_centres_interet', field, value)} />;
      case "repas":
        return <RepasSection data={formData.repas} updateField={(field, value) => updateField('repas', field, value)} />;
      case "deplacements":
        return <DeplacementsSection data={formData.deplacements} updateField={(field, value) => updateField('deplacements', field, value)} />;
      case "capacites_sensorielles":
        return <CapacitesSensoriellesSection data={formData.capacites_sensorielles} updateField={(field, value) => updateField('capacites_sensorielles', field, value)} />;
      case "hygiene_habillage":
        return <HygieneHabillageSection data={formData.hygiene_habillage} updateField={(field, value) => updateField('hygiene_habillage', field, value)} />;
      case "sante":
        return <SanteSection data={formData.sante} updateField={(field, value) => updateField('sante', field, value)} />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4 mx-auto" />
          <p className="text-slate-600">Chargement du formulaire...</p>
        </div>
      </div>
    );
  }

  if (error && !resident) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 mx-auto">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle>Erreur</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 mx-auto">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle>Formulaire envoyé !</CardTitle>
            <CardDescription>
              Merci d'avoir pris le temps de remplir ce questionnaire. Vos réponses nous aideront à mieux personnaliser l'accompagnement.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-slate-600 mb-4">Vous pouvez maintenant fermer cette page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mb-4 mx-auto shadow-lg">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Formulaire de Préadmission
          </h1>
          <p className="text-slate-600">
            {resident?.prenom} {resident?.nom}
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Ce questionnaire nous aidera à mieux vous connaître et à personnaliser votre accompagnement.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-slate-600 mb-2">
            <span>Étape {currentStep + 1} sur {steps.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-sm text-slate-500 mt-2">{steps[currentStep].title}</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Form Content */}
        <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle>{steps[currentStep].title}</CardTitle>
          </CardHeader>
          <CardContent>
            {renderStepContent()}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Précédent
          </Button>

          {currentStep < steps.length - 1 ? (
            <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
              Suivant
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Envoi...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Envoyer le formulaire
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// Section Components
function IdentiteSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="nom">Nom</Label>
          <Input
            id="nom"
            value={data.nom}
            onChange={(e) => updateField('nom', e.target.value)}
            disabled
            className="bg-slate-50"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="prenom">Prénom</Label>
          <Input
            id="prenom"
            value={data.prenom}
            onChange={(e) => updateField('prenom', e.target.value)}
            disabled
            className="bg-slate-50"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="appellation_preferee">Comment aimeriez-vous être appelé(e) dans l'établissement ?</Label>
        <Input
          id="appellation_preferee"
          placeholder="Madame/Monsieur ou utilisation du prénom"
          value={data.appellation_preferee}
          onChange={(e) => updateField('appellation_preferee', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="objets_importants">Objets importants qui m'accompagneront en établissement</Label>
        <Textarea
          id="objets_importants"
          placeholder="Objets, photos..."
          value={data.objets_importants}
          onChange={(e) => updateField('objets_importants', e.target.value)}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="rituel_important">Rituel important pour moi</Label>
        <Textarea
          id="rituel_important"
          placeholder="Décrivez un rituel ou une habitude importante..."
          value={data.rituel_important}
          onChange={(e) => updateField('rituel_important', e.target.value)}
          rows={3}
        />
      </div>
    </div>
  );
}

function FamilleSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="nombre_freres_soeurs">Nombre de frères et sœurs</Label>
          <Input
            id="nombre_freres_soeurs"
            type="number"
            min="0"
            value={data.nombre_freres_soeurs}
            onChange={(e) => updateField('nombre_freres_soeurs', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nombre_enfants">Nombre d'enfants</Label>
          <Input
            id="nombre_enfants"
            type="number"
            min="0"
            value={data.nombre_enfants}
            onChange={(e) => updateField('nombre_enfants', e.target.value)}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="nombre_petits_enfants">Nombre de petits-enfants</Label>
          <Input
            id="nombre_petits_enfants"
            type="number"
            min="0"
            value={data.nombre_petits_enfants}
            onChange={(e) => updateField('nombre_petits_enfants', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nombre_arriere_petits_enfants">Nombre d'arrière-petits-enfants</Label>
          <Input
            id="nombre_arriere_petits_enfants"
            type="number"
            min="0"
            value={data.nombre_arriere_petits_enfants}
            onChange={(e) => updateField('nombre_arriere_petits_enfants', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="situation_couple">Situation de couple</Label>
        <Input
          id="situation_couple"
          placeholder="Marié(e), veuf(ve), célibataire..."
          value={data.situation_couple}
          onChange={(e) => updateField('situation_couple', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="details_couple">Pouvez-vous nous en dire plus sur votre vie de couple ?</Label>
        <Textarea
          id="details_couple"
          placeholder="Parlez-nous de votre couple, vos souvenirs..."
          value={data.details_couple}
          onChange={(e) => updateField('details_couple', e.target.value)}
          rows={4}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contact_prioritaire_nom">Nom de la personne à contacter en priorité</Label>
          <Input
            id="contact_prioritaire_nom"
            value={data.contact_prioritaire_nom}
            onChange={(e) => updateField('contact_prioritaire_nom', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact_prioritaire_relation">Relation</Label>
          <Input
            id="contact_prioritaire_relation"
            placeholder="Conjoint, enfant, ami..."
            value={data.contact_prioritaire_relation}
            onChange={(e) => updateField('contact_prioritaire_relation', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

function VieSocialeSection({ data, updateField }) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label>Appréciez-vous les visites ?</Label>
        <RadioGroup
          value={data.apprecie_visites === null ? "" : data.apprecie_visites ? "oui" : "non"}
          onValueChange={(value) => updateField('apprecie_visites', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="visites-oui" />
            <Label htmlFor="visites-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="visites-non" />
            <Label htmlFor="visites-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Êtes-vous croyant ?</Label>
        <RadioGroup
          value={data.croyant === null ? "" : data.croyant ? "oui" : "non"}
          onValueChange={(value) => updateField('croyant', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="croyant-oui" />
            <Label htmlFor="croyant-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="croyant-non" />
            <Label htmlFor="croyant-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.croyant && (
        <>
          <div className="space-y-3">
            <Label>Êtes-vous pratiquant ?</Label>
            <RadioGroup
              value={data.pratiquant === null ? "" : data.pratiquant ? "oui" : "non"}
              onValueChange={(value) => updateField('pratiquant', value === "oui")}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="oui" id="pratiquant-oui" />
                <Label htmlFor="pratiquant-oui" className="font-normal">Oui</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="non" id="pratiquant-non" />
                <Label htmlFor="pratiquant-non" className="font-normal">Non</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="religion">Quelle religion ?</Label>
            <Input
              id="religion"
              value={data.religion}
              onChange={(e) => updateField('religion', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="habitudes_religieuses">Habitudes particulières en lien avec votre religion</Label>
            <Textarea
              id="habitudes_religieuses"
              value={data.habitudes_religieuses}
              onChange={(e) => updateField('habitudes_religieuses', e.target.value)}
              rows={3}
            />
          </div>
        </>
      )}

      <div className="space-y-3">
        <Label>Souhaitez-vous voter aux élections ?</Label>
        <RadioGroup
          value={data.souhaite_voter === null ? "" : data.souhaite_voter ? "oui" : "non"}
          onValueChange={(value) => updateField('souhaite_voter', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="voter-oui" />
            <Label htmlFor="voter-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="voter-non" />
            <Label htmlFor="voter-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.souhaite_voter && (
        <div className="space-y-3">
          <Label>Souhaitez-vous voter par procuration ?</Label>
          <RadioGroup
            value={data.vote_par_procuration === null ? "" : data.vote_par_procuration ? "oui" : "non"}
            onValueChange={(value) => updateField('vote_par_procuration', value === "oui")}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="oui" id="procuration-oui" />
              <Label htmlFor="procuration-oui" className="font-normal">Oui</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="non" id="procuration-non" />
              <Label htmlFor="procuration-non" className="font-normal">Non</Label>
            </div>
          </RadioGroup>
        </div>
      )}
    </div>
  );
}

function VieProfessionnelleSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="profession_principale">Quelle profession avez-vous exercé avant la retraite ?</Label>
        <Input
          id="profession_principale"
          value={data.profession_principale}
          onChange={(e) => updateField('profession_principale', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="autres_metiers">Avez-vous exercé d'autres métiers avant ?</Label>
        <Textarea
          id="autres_metiers"
          value={data.autres_metiers}
          onChange={(e) => updateField('autres_metiers', e.target.value)}
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="metier_reve">Quel métier auriez-vous rêvé d'exercer ?</Label>
        <Input
          id="metier_reve"
          value={data.metier_reve}
          onChange={(e) => updateField('metier_reve', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="profession_conjoint">Quel métier exerçait votre conjoint ?</Label>
        <Input
          id="profession_conjoint"
          value={data.profession_conjoint}
          onChange={(e) => updateField('profession_conjoint', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="niveau_scolaire">Quel est votre niveau scolaire ?</Label>
        <Input
          id="niveau_scolaire"
          value={data.niveau_scolaire}
          onChange={(e) => updateField('niveau_scolaire', e.target.value)}
        />
      </div>
    </div>
  );
}

function HistoireDeVieSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="evenements_marquants">
          Avez-vous un ou plusieurs événements importants qui ont marqué votre vie et que vous souhaitez signaler ?
        </Label>
        <Textarea
          id="evenements_marquants"
          placeholder="Racontez-nous les moments importants de votre vie..."
          value={data.evenements_marquants}
          onChange={(e) => updateField('evenements_marquants', e.target.value)}
          rows={6}
          className="resize-none"
        />
      </div>
    </div>
  );
}

function HabitudesQuotidiennesSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="heure_lever">Heure de lever</Label>
          <Input
            id="heure_lever"
            type="time"
            value={data.heure_lever}
            onChange={(e) => updateField('heure_lever', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="heure_petit_dejeuner">Heure du petit-déjeuner</Label>
          <Input
            id="heure_petit_dejeuner"
            type="time"
            value={data.heure_petit_dejeuner}
            onChange={(e) => updateField('heure_petit_dejeuner', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="occupations_matin">Vos occupations le matin</Label>
        <Textarea
          id="occupations_matin"
          value={data.occupations_matin}
          onChange={(e) => updateField('occupations_matin', e.target.value)}
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="heure_repas_midi">Heure du repas de midi</Label>
        <Input
          id="heure_repas_midi"
          type="time"
          value={data.heure_repas_midi}
          onChange={(e) => updateField('heure_repas_midi', e.target.value)}
        />
      </div>

      <div className="space-y-3">
        <Label>Faisiez-vous la sieste après manger ?</Label>
        <RadioGroup
          value={data.fait_sieste === null ? "" : data.fait_sieste ? "oui" : "non"}
          onValueChange={(value) => updateField('fait_sieste', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="sieste-oui" />
            <Label htmlFor="sieste-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="sieste-non" />
            <Label htmlFor="sieste-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.fait_sieste && (
        <div className="space-y-2">
          <Label htmlFor="heure_sieste">Heure de sieste</Label>
          <Input
            id="heure_sieste"
            type="time"
            value={data.heure_sieste}
            onChange={(e) => updateField('heure_sieste', e.target.value)}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="occupations_apres_midi">Vos occupations l'après-midi</Label>
        <Textarea
          id="occupations_apres_midi"
          value={data.occupations_apres_midi}
          onChange={(e) => updateField('occupations_apres_midi', e.target.value)}
          rows={2}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="heure_diner">Heure du dîner</Label>
          <Input
            id="heure_diner"
            type="time"
            value={data.heure_diner}
            onChange={(e) => updateField('heure_diner', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="heure_coucher">Heure de coucher</Label>
          <Input
            id="heure_coucher"
            type="time"
            value={data.heure_coucher}
            onChange={(e) => updateField('heure_coucher', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="occupations_apres_diner">Vos occupations après le dîner</Label>
        <Textarea
          id="occupations_apres_diner"
          value={data.occupations_apres_diner}
          onChange={(e) => updateField('occupations_apres_diner', e.target.value)}
          rows={2}
        />
      </div>

      <div className="space-y-3">
        <Label>Dormez-vous bien ?</Label>
        <RadioGroup
          value={data.dort_bien === null ? "" : data.dort_bien ? "oui" : "non"}
          onValueChange={(value) => updateField('dort_bien', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="dort-oui" />
            <Label htmlFor="dort-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="dort-non" />
            <Label htmlFor="dort-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.dort_bien === false && (
        <div className="space-y-2">
          <Label htmlFor="problemes_sommeil">Pouvez-vous préciser vos problèmes de sommeil ?</Label>
          <Textarea
            id="problemes_sommeil"
            value={data.problemes_sommeil}
            onChange={(e) => updateField('problemes_sommeil', e.target.value)}
            rows={2}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Avez-vous une habitude particulière avant de dormir ?</Label>
        <RadioGroup
          value={data.habitude_avant_dormir === null ? "" : data.habitude_avant_dormir ? "oui" : "non"}
          onValueChange={(value) => updateField('habitude_avant_dormir', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="habitude-oui" />
            <Label htmlFor="habitude-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="habitude-non" />
            <Label htmlFor="habitude-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.habitude_avant_dormir && (
        <div className="space-y-2">
          <Label htmlFor="details_habitude_sommeil">Laquelle ?</Label>
          <Textarea
            id="details_habitude_sommeil"
            value={data.details_habitude_sommeil}
            onChange={(e) => updateField('details_habitude_sommeil', e.target.value)}
            rows={2}
          />
        </div>
      )}
    </div>
  );
}

function SortiesHabitudesSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <Label>Aviez-vous l'habitude de sortir ?</Label>
        <RadioGroup
          value={data.frequence_sorties}
          onValueChange={(value) => updateField('frequence_sorties', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Jamais" id="sorties-jamais" />
            <Label htmlFor="sorties-jamais" className="font-normal">Jamais</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Parfois" id="sorties-parfois" />
            <Label htmlFor="sorties-parfois" className="font-normal">Parfois</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Quotidiennement" id="sorties-quotidien" />
            <Label htmlFor="sorties-quotidien" className="font-normal">Quotidiennement</Label>
          </div>
        </RadioGroup>
      </div>

      {data.frequence_sorties === "Parfois" && (
        <div className="space-y-2">
          <Label htmlFor="frequence_details">À quelle fréquence ?</Label>
          <Input
            id="frequence_details"
            placeholder="1 fois par jour / 1 fois par semaine / 1 fois par mois"
            value={data.frequence_details}
            onChange={(e) => updateField('frequence_details', e.target.value)}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Étiez-vous accompagné(e) lors de ces sorties ?</Label>
        <RadioGroup
          value={data.accompagne_sorties === null ? "" : data.accompagne_sorties ? "oui" : "non"}
          onValueChange={(value) => updateField('accompagne_sorties', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="accompagne-oui" />
            <Label htmlFor="accompagne-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="accompagne-non" />
            <Label htmlFor="accompagne-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.accompagne_sorties && (
        <div className="space-y-2">
          <Label htmlFor="accompagne_par">Par qui ?</Label>
          <Input
            id="accompagne_par"
            value={data.accompagne_par}
            onChange={(e) => updateField('accompagne_par', e.target.value)}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Avez-vous plutôt tendance à avoir chaud ou plutôt froid ?</Label>
        <RadioGroup
          value={data.tendance_temperature}
          onValueChange={(value) => updateField('tendance_temperature', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Plutôt chaud" id="temp-chaud" />
            <Label htmlFor="temp-chaud" className="font-normal">Plutôt chaud</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Plutôt froid" id="temp-froid" />
            <Label htmlFor="temp-froid" className="font-normal">Plutôt froid</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Êtes-vous fumeur(se) ?</Label>
        <RadioGroup
          value={data.fumeur === null ? "" : data.fumeur ? "oui" : "non"}
          onValueChange={(value) => updateField('fumeur', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="fumeur-oui" />
            <Label htmlFor="fumeur-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="fumeur-non" />
            <Label htmlFor="fumeur-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.fumeur && (
        <div className="space-y-3">
          <Label>Que fumez-vous ?</Label>
          <div className="space-y-2">
            {["Cigarette", "Pipe", "Cigarillos"].map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={`tabac-${type}`}
                  checked={data.type_tabac.includes(type)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      updateField('type_tabac', [...data.type_tabac, type]);
                    } else {
                      updateField('type_tabac', data.type_tabac.filter(t => t !== type));
                    }
                  }}
                />
                <Label htmlFor={`tabac-${type}`} className="font-normal">{type}</Label>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TachesQuotidiennesSection({ data, updateField }) {
  const taches = [
    "Mettre la table",
    "Cuisiner",
    "Faire les courses",
    "Ranger",
    "Faire le lit",
    "Nettoyer les surfaces",
    "Balayer",
    "Plier le linge",
    "Repasser le linge",
    "Autres"
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <Label>Réalisez-vous encore des tâches du quotidien ?</Label>
        <RadioGroup
          value={data.realise_taches === null ? "" : data.realise_taches ? "oui" : "non"}
          onValueChange={(value) => updateField('realise_taches', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="taches-oui" />
            <Label htmlFor="taches-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="taches-non" />
            <Label htmlFor="taches-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.realise_taches && (
        <>
          <div className="space-y-3">
            <Label>Lesquelles ?</Label>
            <div className="space-y-2">
              {taches.map((tache) => (
                <div key={tache} className="flex items-center space-x-2">
                  <Checkbox
                    id={`tache-${tache}`}
                    checked={data.taches_realisees.includes(tache)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        updateField('taches_realisees', [...data.taches_realisees, tache]);
                      } else {
                        updateField('taches_realisees', data.taches_realisees.filter(t => t !== tache));
                      }
                    }}
                  />
                  <Label htmlFor={`tache-${tache}`} className="font-normal">{tache}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label>Quelles tâches du quotidien souhaiteriez-vous conserver ?</Label>
            <div className="space-y-2">
              {data.taches_realisees.map((tache) => (
                <div key={tache} className="flex items-center space-x-2">
                  <Checkbox
                    id={`conserver-${tache}`}
                    checked={data.taches_a_conserver.includes(tache)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        updateField('taches_a_conserver', [...data.taches_a_conserver, tache]);
                      } else {
                        updateField('taches_a_conserver', data.taches_a_conserver.filter(t => t !== tache));
                      }
                    }}
                  />
                  <Label htmlFor={`conserver-${tache}`} className="font-normal">{tache}</Label>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ActivitesCentresInteretSection({ data, updateField }) {
  const centresInteret = [
    "Promenade, sortie extérieure",
    "Culture (opéra, théâtre, cinéma)",
    "Activités manuelles (jardinage, bricolage)",
    "Activités créatives (peinture, art-thérapie, sculpture, poterie)",
    "Activités musicales (musique, chant, danse)",
    "Lecture",
    "Couture",
    "Tricot",
    "Jeux (société, cartes, mémoire)",
    "Télévision",
    "Sport",
    "Gastronomie (restaurant)",
    "Cuisine",
    "Animaux"
  ];

  const niveaux = ["Beaucoup", "Un peu", "Pas vraiment", "NON"];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label>Quels sont vos centres d'intérêt que vous souhaiteriez retrouver dans l'établissement ?</Label>
        <div className="space-y-2">
          {centresInteret.map((centre) => (
            <div key={centre} className="flex items-center space-x-2">
              <Checkbox
                id={`centre-${centre}`}
                checked={data.centres_interet_souhaites.includes(centre)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    updateField('centres_interet_souhaites', [...data.centres_interet_souhaites, centre]);
                  } else {
                    updateField('centres_interet_souhaites', data.centres_interet_souhaites.filter(c => c !== centre));
                  }
                }}
              />
              <Label htmlFor={`centre-${centre}`} className="font-normal text-sm">{centre}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="centres_interet_actuels">Aujourd'hui, quels sont vos centres d'intérêts et passe-temps ?</Label>
        <Textarea
          id="centres_interet_actuels"
          value={data.centres_interet_actuels}
          onChange={(e) => updateField('centres_interet_actuels', e.target.value)}
          rows={3}
        />
      </div>

      <div className="space-y-3">
        <Label>Aimez-vous le cinéma ?</Label>
        <RadioGroup
          value={data.cinema}
          onValueChange={(value) => updateField('cinema', value)}
        >
          {niveaux.map((niveau) => (
            <div key={niveau} className="flex items-center space-x-2">
              <RadioGroupItem value={niveau} id={`cinema-${niveau}`} />
              <Label htmlFor={`cinema-${niveau}`} className="font-normal">{niveau}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {data.cinema !== "NON" && data.cinema !== "" && (
        <div className="space-y-2">
          <Label htmlFor="genre_films">Quel genre de films aimez-vous ?</Label>
          <Input
            id="genre_films"
            value={data.genre_films}
            onChange={(e) => updateField('genre_films', e.target.value)}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Aimez-vous la musique ?</Label>
        <RadioGroup
          value={data.musique}
          onValueChange={(value) => updateField('musique', value)}
        >
          {niveaux.map((niveau) => (
            <div key={niveau} className="flex items-center space-x-2">
              <RadioGroupItem value={niveau} id={`musique-${niveau}`} />
              <Label htmlFor={`musique-${niveau}`} className="font-normal">{niveau}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {data.musique !== "NON" && data.musique !== "" && (
        <div className="space-y-2">
          <Label htmlFor="genre_musique">Quel genre de musique aimez-vous ?</Label>
          <Input
            id="genre_musique"
            value={data.genre_musique}
            onChange={(e) => updateField('genre_musique', e.target.value)}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Aimez-vous la lecture ?</Label>
        <RadioGroup
          value={data.lecture}
          onValueChange={(value) => updateField('lecture', value)}
        >
          {niveaux.map((niveau) => (
            <div key={niveau} className="flex items-center space-x-2">
              <RadioGroupItem value={niveau} id={`lecture-${niveau}`} />
              <Label htmlFor={`lecture-${niveau}`} className="font-normal">{niveau}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {data.lecture !== "NON" && data.lecture !== "" && (
        <div className="space-y-2">
          <Label htmlFor="genre_lecture">Quel genre de lecture aimez-vous ?</Label>
          <Input
            id="genre_lecture"
            value={data.genre_lecture}
            onChange={(e) => updateField('genre_lecture', e.target.value)}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Avez-vous voyagé ?</Label>
        <RadioGroup
          value={data.a_voyage === null ? "" : data.a_voyage ? "oui" : "non"}
          onValueChange={(value) => updateField('a_voyage', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="voyage-oui" />
            <Label htmlFor="voyage-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="voyage-non" />
            <Label htmlFor="voyage-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.a_voyage && (
        <div className="space-y-2">
          <Label htmlFor="pays_visites">Quels pays avez-vous visités ?</Label>
          <Textarea
            id="pays_visites"
            value={data.pays_visites}
            onChange={(e) => updateField('pays_visites', e.target.value)}
            rows={2}
          />
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <Label>Aimez-vous chanter ?</Label>
          <RadioGroup
            value={data.chant}
            onValueChange={(value) => updateField('chant', value)}
          >
            {niveaux.map((niveau) => (
              <div key={niveau} className="flex items-center space-x-2">
                <RadioGroupItem value={niveau} id={`chant-${niveau}`} />
                <Label htmlFor={`chant-${niveau}`} className="font-normal text-sm">{niveau}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="space-y-3">
          <Label>Aimez-vous danser ?</Label>
          <RadioGroup
            value={data.danse}
            onValueChange={(value) => updateField('danse', value)}
          >
            {niveaux.map((niveau) => (
              <div key={niveau} className="flex items-center space-x-2">
                <RadioGroupItem value={niveau} id={`danse-${niveau}`} />
                <Label htmlFor={`danse-${niveau}`} className="font-normal text-sm">{niveau}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      </div>

      {data.danse !== "NON" && data.danse !== "" && (
        <div className="space-y-2">
          <Label htmlFor="types_danse">Quelles danses pratiquez-vous ?</Label>
          <Input
            id="types_danse"
            value={data.types_danse}
            onChange={(e) => updateField('types_danse', e.target.value)}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Aimez-vous le théâtre ?</Label>
        <RadioGroup
          value={data.theatre}
          onValueChange={(value) => updateField('theatre', value)}
        >
          {niveaux.map((niveau) => (
            <div key={niveau} className="flex items-center space-x-2">
              <RadioGroupItem value={niveau} id={`theatre-${niveau}`} />
              <Label htmlFor={`theatre-${niveau}`} className="font-normal">{niveau}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Aimez-vous jouer ?</Label>
        <RadioGroup
          value={data.jeux}
          onValueChange={(value) => updateField('jeux', value)}
        >
          {niveaux.map((niveau) => (
            <div key={niveau} className="flex items-center space-x-2">
              <RadioGroupItem value={niveau} id={`jeux-${niveau}`} />
              <Label htmlFor={`jeux-${niveau}`} className="font-normal">{niveau}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {data.jeux !== "NON" && data.jeux !== "" && (
        <div className="space-y-2">
          <Label htmlFor="types_jeux">Quels jeux aimez-vous ?</Label>
          <Input
            id="types_jeux"
            placeholder="Jeux de société, jeux de cartes, jeux de mémoire..."
            value={data.types_jeux}
            onChange={(e) => updateField('types_jeux', e.target.value)}
          />
        </div>
      )}
    </div>
  );
}

function RepasSection({ data, updateField }) {
  const aliments = ["Biscotte", "Pain de mie", "Pain", "Gâteaux", "Beurre", "Confiture", "Miel", "Yaourt", "Compote", "Fromage", "Autre"];
  const boissons = ["Café", "Café au lait", "Thé", "Chocolat", "Jus de fruit", "Eau", "Autre"];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label>Qu'appréciez-vous prendre au petit-déjeuner ?</Label>
        <div className="space-y-2">
          {aliments.map((aliment) => (
            <div key={aliment} className="flex items-center space-x-2">
              <Checkbox
                id={`aliment-${aliment}`}
                checked={data.petit_dejeuner_aliments.includes(aliment)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    updateField('petit_dejeuner_aliments', [...data.petit_dejeuner_aliments, aliment]);
                  } else {
                    updateField('petit_dejeuner_aliments', data.petit_dejeuner_aliments.filter(a => a !== aliment));
                  }
                }}
              />
              <Label htmlFor={`aliment-${aliment}`} className="font-normal">{aliment}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Qu'appréciez-vous boire au petit-déjeuner ?</Label>
        <div className="space-y-2">
          {boissons.map((boisson) => (
            <div key={boisson} className="flex items-center space-x-2">
              <Checkbox
                id={`boisson-${boisson}`}
                checked={data.petit_dejeuner_boissons.includes(boisson)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    updateField('petit_dejeuner_boissons', [...data.petit_dejeuner_boissons, boisson]);
                  } else {
                    updateField('petit_dejeuner_boissons', data.petit_dejeuner_boissons.filter(b => b !== boisson));
                  }
                }}
              />
              <Label htmlFor={`boisson-${boisson}`} className="font-normal">{boisson}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="plats_preferes">Quels sont vos plats préférés ?</Label>
        <Textarea
          id="plats_preferes"
          value={data.plats_preferes}
          onChange={(e) => updateField('plats_preferes', e.target.value)}
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="plats_detestes">Quels sont les plats que vous n'aimez pas ?</Label>
        <Textarea
          id="plats_detestes"
          value={data.plats_detestes}
          onChange={(e) => updateField('plats_detestes', e.target.value)}
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="aliments_interdits">Aliments interdits (allergies, régime)</Label>
        <Textarea
          id="aliments_interdits"
          value={data.aliments_interdits}
          onChange={(e) => updateField('aliments_interdits', e.target.value)}
          rows={2}
        />
      </div>

      <div className="space-y-3">
        <Label>Texture des repas</Label>
        <RadioGroup
          value={data.texture_repas}
          onValueChange={(value) => updateField('texture_repas', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Normal" id="texture-normal" />
            <Label htmlFor="texture-normal" className="font-normal">Normal</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Mixé" id="texture-mixe" />
            <Label htmlFor="texture-mixe" className="font-normal">Mixé</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Haché" id="texture-hache" />
            <Label htmlFor="texture-hache" className="font-normal">Haché</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Avez-vous bon appétit ?</Label>
        <RadioGroup
          value={data.bon_appetit === null ? "" : data.bon_appetit ? "oui" : "non"}
          onValueChange={(value) => updateField('bon_appetit', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="appetit-oui" />
            <Label htmlFor="appetit-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="appetit-non" />
            <Label htmlFor="appetit-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.bon_appetit === false && (
        <div className="space-y-2">
          <Label htmlFor="details_appetit">Pouvez-vous préciser ?</Label>
          <Textarea
            id="details_appetit"
            value={data.details_appetit}
            onChange={(e) => updateField('details_appetit', e.target.value)}
            rows={2}
          />
        </div>
      )}
    </div>
  );
}

function DeplacementsSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <Label>Marchez-vous seul(e) ?</Label>
        <RadioGroup
          value={data.marche_seul}
          onValueChange={(value) => updateField('marche_seul', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Oui" id="marche-oui" />
            <Label htmlFor="marche-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Avec aide" id="marche-aide" />
            <Label htmlFor="marche-aide" className="font-normal">Avec aide</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Non" id="marche-non" />
            <Label htmlFor="marche-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.marche_seul !== "" && (
        <div className="space-y-2">
          <Label htmlFor="details_marche">Pouvez-vous préciser ?</Label>
          <Textarea
            id="details_marche"
            placeholder="Utilisation d'une canne, d'un déambulateur..."
            value={data.details_marche}
            onChange={(e) => updateField('details_marche', e.target.value)}
            rows={2}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Utilisez-vous un fauteuil roulant ?</Label>
        <RadioGroup
          value={data.fauteuil_roulant === null ? "" : data.fauteuil_roulant ? "oui" : "non"}
          onValueChange={(value) => updateField('fauteuil_roulant', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="fauteuil-oui" />
            <Label htmlFor="fauteuil-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="fauteuil-non" />
            <Label htmlFor="fauteuil-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.fauteuil_roulant && (
        <div className="space-y-3">
          <Label>Type de fauteuil</Label>
          <RadioGroup
            value={data.type_fauteuil}
            onValueChange={(value) => updateField('type_fauteuil', value)}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Manuel" id="type-manuel" />
              <Label htmlFor="type-manuel" className="font-normal">Manuel</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Électrique" id="type-electrique" />
              <Label htmlFor="type-electrique" className="font-normal">Électrique</Label>
            </div>
          </RadioGroup>
        </div>
      )}

      <div className="space-y-3">
        <Label>Vous levez-vous seul(e) ?</Label>
        <RadioGroup
          value={data.se_leve_seul}
          onValueChange={(value) => updateField('se_leve_seul', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Oui" id="leve-oui" />
            <Label htmlFor="leve-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Avec aide" id="leve-aide" />
            <Label htmlFor="leve-aide" className="font-normal">Avec aide</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Non" id="leve-non" />
            <Label htmlFor="leve-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Montez-vous les escaliers ?</Label>
        <RadioGroup
          value={data.monte_escaliers}
          onValueChange={(value) => updateField('monte_escaliers', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Oui" id="escaliers-oui" />
            <Label htmlFor="escaliers-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Avec aide" id="escaliers-aide" />
            <Label htmlFor="escaliers-aide" className="font-normal">Avec aide</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Non" id="escaliers-non" />
            <Label htmlFor="escaliers-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}

function CapacitesSensoriellesSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <Label>Vue</Label>
        <RadioGroup
          value={data.vue}
          onValueChange={(value) => updateField('vue', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Bonne" id="vue-bonne" />
            <Label htmlFor="vue-bonne" className="font-normal">Bonne</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Moyenne" id="vue-moyenne" />
            <Label htmlFor="vue-moyenne" className="font-normal">Moyenne</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Faible" id="vue-faible" />
            <Label htmlFor="vue-faible" className="font-normal">Faible</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Portez-vous des lunettes ?</Label>
        <RadioGroup
          value={data.porte_lunettes === null ? "" : data.porte_lunettes ? "oui" : "non"}
          onValueChange={(value) => updateField('porte_lunettes', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="lunettes-oui" />
            <Label htmlFor="lunettes-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="lunettes-non" />
            <Label htmlFor="lunettes-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Audition</Label>
        <RadioGroup
          value={data.audition}
          onValueChange={(value) => updateField('audition', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Bonne" id="audition-bonne" />
            <Label htmlFor="audition-bonne" className="font-normal">Bonne</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Moyenne" id="audition-moyenne" />
            <Label htmlFor="audition-moyenne" className="font-normal">Moyenne</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Faible" id="audition-faible" />
            <Label htmlFor="audition-faible" className="font-normal">Faible</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Portez-vous un appareil auditif ?</Label>
        <RadioGroup
          value={data.porte_appareil_auditif === null ? "" : data.porte_appareil_auditif ? "oui" : "non"}
          onValueChange={(value) => updateField('porte_appareil_auditif', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="appareil-oui" />
            <Label htmlFor="appareil-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="appareil-non" />
            <Label htmlFor="appareil-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Communication</Label>
        <RadioGroup
          value={data.communication}
          onValueChange={(value) => updateField('communication', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Aisée" id="comm-aisee" />
            <Label htmlFor="comm-aisee" className="font-normal">Aisée</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Difficultés" id="comm-difficultes" />
            <Label htmlFor="comm-difficultes" className="font-normal">Difficultés</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Impossible" id="comm-impossible" />
            <Label htmlFor="comm-impossible" className="font-normal">Impossible</Label>
          </div>
        </RadioGroup>
      </div>

      {(data.communication === "Difficultés" || data.communication === "Impossible") && (
        <div className="space-y-2">
          <Label htmlFor="details_communication">Pouvez-vous préciser ?</Label>
          <Textarea
            id="details_communication"
            value={data.details_communication}
            onChange={(e) => updateField('details_communication', e.target.value)}
            rows={2}
          />
        </div>
      )}
    </div>
  );
}

function HygieneHabillageSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <Label>Toilette</Label>
        <RadioGroup
          value={data.toilette}
          onValueChange={(value) => updateField('toilette', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Autonome" id="toilette-autonome" />
            <Label htmlFor="toilette-autonome" className="font-normal">Autonome</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Aide partielle" id="toilette-partielle" />
            <Label htmlFor="toilette-partielle" className="font-normal">Aide partielle</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Aide totale" id="toilette-totale" />
            <Label htmlFor="toilette-totale" className="font-normal">Aide totale</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>Préférence de toilette</Label>
        <RadioGroup
          value={data.preference_toilette}
          onValueChange={(value) => updateField('preference_toilette', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Douche" id="pref-douche" />
            <Label htmlFor="pref-douche" className="font-normal">Douche</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Bain" id="pref-bain" />
            <Label htmlFor="pref-bain" className="font-normal">Bain</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Au lavabo" id="pref-lavabo" />
            <Label htmlFor="pref-lavabo" className="font-normal">Au lavabo</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label htmlFor="frequence_toilette">Fréquence de toilette</Label>
        <Input
          id="frequence_toilette"
          placeholder="Tous les jours, tous les 2 jours..."
          value={data.frequence_toilette}
          onChange={(e) => updateField('frequence_toilette', e.target.value)}
        />
      </div>

      <div className="space-y-3">
        <Label>Habillage</Label>
        <RadioGroup
          value={data.habillage}
          onValueChange={(value) => updateField('habillage', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Autonome" id="habillage-autonome" />
            <Label htmlFor="habillage-autonome" className="font-normal">Autonome</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Aide partielle" id="habillage-partielle" />
            <Label htmlFor="habillage-partielle" className="font-normal">Aide partielle</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Aide totale" id="habillage-totale" />
            <Label htmlFor="habillage-totale" className="font-normal">Aide totale</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label htmlFor="preferences_vestimentaires">Préférences vestimentaires</Label>
        <Textarea
          id="preferences_vestimentaires"
          placeholder="Couleurs préférées, style de vêtements..."
          value={data.preferences_vestimentaires}
          onChange={(e) => updateField('preferences_vestimentaires', e.target.value)}
          rows={3}
        />
      </div>
    </div>
  );
}

function SanteSection({ data, updateField }) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <Label>Avez-vous des allergies ?</Label>
        <RadioGroup
          value={data.allergies === null ? "" : data.allergies ? "oui" : "non"}
          onValueChange={(value) => updateField('allergies', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="allergies-oui" />
            <Label htmlFor="allergies-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="allergies-non" />
            <Label htmlFor="allergies-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.allergies && (
        <div className="space-y-2">
          <Label htmlFor="liste_allergies">Lesquelles ?</Label>
          <Textarea
            id="liste_allergies"
            value={data.liste_allergies}
            onChange={(e) => updateField('liste_allergies', e.target.value)}
            rows={2}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Avez-vous des douleurs chroniques ?</Label>
        <RadioGroup
          value={data.douleurs_chroniques === null ? "" : data.douleurs_chroniques ? "oui" : "non"}
          onValueChange={(value) => updateField('douleurs_chroniques', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="douleurs-oui" />
            <Label htmlFor="douleurs-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="douleurs-non" />
            <Label htmlFor="douleurs-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.douleurs_chroniques && (
        <div className="space-y-2">
          <Label htmlFor="localisation_douleurs">Où sont localisées ces douleurs ?</Label>
          <Textarea
            id="localisation_douleurs"
            value={data.localisation_douleurs}
            onChange={(e) => updateField('localisation_douleurs', e.target.value)}
            rows={2}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Avez-vous des troubles de la mémoire ?</Label>
        <RadioGroup
          value={data.troubles_memoire === null ? "" : data.troubles_memoire ? "oui" : "non"}
          onValueChange={(value) => updateField('troubles_memoire', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="memoire-oui" />
            <Label htmlFor="memoire-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="memoire-non" />
            <Label htmlFor="memoire-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.troubles_memoire && (
        <div className="space-y-2">
          <Label htmlFor="details_troubles_memoire">Pouvez-vous préciser ?</Label>
          <Textarea
            id="details_troubles_memoire"
            value={data.details_troubles_memoire}
            onChange={(e) => updateField('details_troubles_memoire', e.target.value)}
            rows={2}
          />
        </div>
      )}

      <div className="space-y-3">
        <Label>Portez-vous des prothèses ?</Label>
        <RadioGroup
          value={data.protheses === null ? "" : data.protheses ? "oui" : "non"}
          onValueChange={(value) => updateField('protheses', value === "oui")}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="oui" id="protheses-oui" />
            <Label htmlFor="protheses-oui" className="font-normal">Oui</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="non" id="protheses-non" />
            <Label htmlFor="protheses-non" className="font-normal">Non</Label>
          </div>
        </RadioGroup>
      </div>

      {data.protheses && (
        <div className="space-y-2">
          <Label htmlFor="types_protheses">Quels types de prothèses ?</Label>
          <Textarea
            id="types_protheses"
            placeholder="Dentaires, auditives, autres..."
            value={data.types_protheses}
            onChange={(e) => updateField('types_protheses', e.target.value)}
            rows={2}
          />
        </div>
      )}
    </div>
  );
}