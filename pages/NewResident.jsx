
import React, { useState, useEffect, useCallback } from "react";
import { Resident, User, Sector } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Save, UserPlus, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

import PersonalInfoForm from "../components/resident/PersonalInfoForm";
import ContactInfoForm from "../components/resident/ContactInfoForm";
import AccommodationForm from "../components/resident/AccommodationForm";
import FormProgress from "../components/resident/FormProgress";

export default function NewResident() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [sectors, setSectors] = useState([]);
  
  const [residentData, setResidentData] = useState({
    establishment_id: "",
    prenom: "",
    nom: "",
    nom_jeune_fille: "",
    date_naissance: "",
    lieu_naissance: "",
    sexe: "",
    photo_url: "", // Added photo_url field
    numero_securite_sociale: "",
    adresse_precedente: { rue: "", code_postal: "", ville: "", departement: "" },
    telephone_principal: "",
    email: "",
    contact_famille: [],
    medecin_traitant: { nom: "", telephone: "", adresse: "", specialite: "" },
    intervenants_exterieurs: [],
    date_entree: "",
    type_hebergement: "",
    sector_id: "",
    pathologies_principales: [],
    allergies: [],
    medicaments_actuels: [],
    regime_alimentaire: {},
    mobilite: {},
    capacites_cognitives: {},
    notes_importantes: "",
    statut: "Actif"
  });

  const loadUserAndSectors = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      if (currentUser.role !== 'admin') {
        navigate(createPageUrl("Dashboard"));
      }

      setResidentData(prev => ({
        ...prev,
        establishment_id: currentUser.establishment_id
      }));

      const establishmentSectors = await Sector.filter({ establishment_id: currentUser.establishment_id });
      setSectors(establishmentSectors);

    } catch (error) {
      console.error("Erreur lors du chargement des données initiales:", error);
    }
  }, [navigate]);

  useEffect(() => {
    loadUserAndSectors();
  }, [loadUserAndSectors]);

  const steps = [
    { number: 1, title: "Informations Personnelles", description: "Identité et état civil" },
    { number: 2, title: "Contacts et Famille", description: "Coordonnées d'urgence" },
    { number: 3, title: "Hébergement", description: "Modalités d'entrée" }
  ];

  const updateResidentData = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setResidentData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setResidentData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return residentData.prenom && residentData.nom && residentData.date_naissance;
      case 2:
        return true; // Étape sans champs obligatoires pour le moment
      case 3:
        return residentData.date_entree && residentData.type_hebergement;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
      setError(null);
    } else {
      setError("Veuillez remplir tous les champs obligatoires.");
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setError(null);
  };

  const handleSubmit = async () => {
    if (!validateCurrentStep()) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await Resident.create(residentData);
      navigate(createPageUrl("Residents"));
    } catch (error) {
      setError("Erreur lors de la création du résident. Veuillez réessayer.");
      console.error("Erreur:", error);
    }

    setIsSubmitting(false);
  };

  if (!user) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4 mx-auto"></div>
        <p className="text-slate-600">Chargement...</p>
      </div>
    );
  }

  const renderCurrentForm = () => {
    switch (currentStep) {
      case 1:
        return (
          <PersonalInfoForm 
            data={residentData} 
            onChange={updateResidentData}
          />
        );
      case 2:
        return (
          <ContactInfoForm 
            data={residentData} 
            onChange={updateResidentData}
          />
        );
      case 3:
        return (
          <AccommodationForm 
            data={residentData} 
            onChange={updateResidentData}
            sectors={sectors}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl("Dashboard"))}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <UserPlus className="w-8 h-8 text-blue-600" />
              Nouveau Résident
            </h1>
            <p className="text-slate-600 mt-1">Ajout d'un nouveau résident à l'établissement</p>
          </div>
        </div>

        <FormProgress steps={steps} currentStep={currentStep} />

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="border-b border-slate-100">
            <CardTitle className="text-xl text-slate-900">
              {steps[currentStep - 1].title}
            </CardTitle>
            <p className="text-slate-600 text-sm mt-1">
              {steps[currentStep - 1].description}
            </p>
          </CardHeader>
          <CardContent className="p-8">
            {renderCurrentForm()}
          </CardContent>
        </Card>

        <div className="flex justify-between items-center mt-8">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="min-w-24"
          >
            Précédent
          </Button>

          <div className="text-sm text-slate-500">
            Étape {currentStep} sur {steps.length}
          </div>

          {currentStep < steps.length ? (
            <Button
              onClick={handleNext}
              className="bg-blue-600 hover:bg-blue-700 min-w-24"
            >
              Suivant
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-green-600 hover:bg-green-700 min-w-24"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Création...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Créer le Résident
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
