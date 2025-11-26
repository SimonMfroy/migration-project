
import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PhotoUpload from "./PhotoUpload";

export default function PersonalInfoForm({ data, onChange }) {

  const handleDateChange = (e) => {
    const rawValue = e.target.value;
    // Supprime tout ce qui n'est pas un chiffre
    const numbersOnly = rawValue.replace(/\D/g, '');
    const truncated = numbersOnly.slice(0, 8); // Limite à 8 chiffres (JJMMYYYY)

    let formatted = truncated;
    if (truncated.length > 4) {
      // Format pour JJ/MM/AAAA
      formatted = `${truncated.slice(0, 2)}/${truncated.slice(2, 4)}/${truncated.slice(4)}`;
    } else if (truncated.length > 2) {
      // Format pour JJ/MM
      formatted = `${truncated.slice(0, 2)}/${truncated.slice(2)}`;
    }

    onChange('date_naissance', formatted);
  };

  return (
    <div className="space-y-6">
      {/* Photo Upload Section */}
      <div className="bg-slate-50 rounded-lg p-4">
        <PhotoUpload
          currentPhotoUrl={data.photo_url}
          onChange={(photoUrl) => onChange('photo_url', photoUrl)}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="prenom" className="text-sm font-medium text-slate-700">
            Prénom <span className="text-red-500">*</span>
          </Label>
          <Input
            id="prenom"
            value={data.prenom}
            onChange={(e) => onChange('prenom', e.target.value)}
            placeholder="Prénom du résident"
            className="h-11"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="nom" className="text-sm font-medium text-slate-700">
            Nom de famille <span className="text-red-500">*</span>
          </Label>
          <Input
            id="nom"
            value={data.nom}
            onChange={(e) => onChange('nom', e.target.value)}
            placeholder="Nom de famille"
            className="h-11"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="nom_jeune_fille" className="text-sm font-medium text-slate-700">
            Nom de jeune fille
          </Label>
          <Input
            id="nom_jeune_fille"
            value={data.nom_jeune_fille}
            onChange={(e) => onChange('nom_jeune_fille', e.target.value)}
            placeholder="Nom de jeune fille (si applicable)"
            className="h-11"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="sexe" className="text-sm font-medium text-slate-700">
            Sexe <span className="text-red-500">*</span>
          </Label>
          <Select value={data.sexe} onValueChange={(value) => onChange('sexe', value)}>
            <SelectTrigger className="h-11">
              <SelectValue placeholder="Sélectionner le sexe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Homme">Homme</SelectItem>
              <SelectItem value="Femme">Femme</SelectItem>
              <SelectItem value="Autre">Autre</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="date_naissance" className="text-sm font-medium text-slate-700">
            Date de naissance <span className="text-red-500">*</span>
          </Label>
          <Input
            id="date_naissance"
            type="text"
            value={data.date_naissance}
            onChange={handleDateChange}
            placeholder="JJ/MM/AAAA"
            className="h-11"
            maxLength={10}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="lieu_naissance" className="text-sm font-medium text-slate-700">
            Lieu de naissance
          </Label>
          <Input
            id="lieu_naissance"
            value={data.lieu_naissance}
            onChange={(e) => onChange('lieu_naissance', e.target.value)}
            placeholder="Ville de naissance"
            className="h-11"
          />
        </div>
      </div>

      <div className="bg-slate-50 rounded-lg p-4">
        <h4 className="font-medium text-slate-900 mb-3">Adresse précédente</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="adresse_rue" className="text-sm font-medium text-slate-700">
              Rue et numéro
            </Label>
            <Input
              id="adresse_rue"
              value={data.adresse_precedente?.rue || ''}
              onChange={(e) => onChange('adresse_precedente.rue', e.target.value)}
              placeholder="Numéro et nom de rue"
              className="h-11"
            />
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="adresse_code_postal" className="text-sm font-medium text-slate-700">
                Code postal
              </Label>
              <Input
                id="adresse_code_postal"
                value={data.adresse_precedente?.code_postal || ''}
                onChange={(e) => onChange('adresse_precedente.code_postal', e.target.value)}
                placeholder="75001"
                maxLength={5}
                className="h-11"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="adresse_ville" className="text-sm font-medium text-slate-700">
                Ville
              </Label>
              <Input
                id="adresse_ville"
                value={data.adresse_precedente?.ville || ''}
                onChange={(e) => onChange('adresse_precedente.ville', e.target.value)}
                placeholder="Paris"
                className="h-11"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="adresse_departement" className="text-sm font-medium text-slate-700">
                Département
              </Label>
              <Input
                id="adresse_departement"
                value={data.adresse_precedente?.departement || ''}
                onChange={(e) => onChange('adresse_precedente.departement', e.target.value)}
                placeholder="Paris"
                className="h-11"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
