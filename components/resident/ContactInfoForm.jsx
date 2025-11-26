import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, X, Phone, Mail } from "lucide-react";

export default function ContactInfoForm({ data, onChange }) {
  const addFamilyContact = () => {
    const newContacts = [...(data.contact_famille || []), {
      nom: '',
      prenom: '',
      relation: '',
      telephone: '',
      email: '',
      adresse: '',
      contact_urgence: false
    }];
    onChange('contact_famille', newContacts);
  };

  const updateFamilyContact = (index, field, value) => {
    const newContacts = [...(data.contact_famille || [])];
    newContacts[index] = { ...newContacts[index], [field]: value };
    onChange('contact_famille', newContacts);
  };

  const removeFamilyContact = (index) => {
    const newContacts = (data.contact_famille || []).filter((_, i) => i !== index);
    onChange('contact_famille', newContacts);
  };

  const addIntervenant = () => {
    const newIntervenants = [...(data.intervenants_exterieurs || []), {
      nom: '',
      prenom: '',
      specialite: '',
      telephone: '',
      email: '',
      frequence: ''
    }];
    onChange('intervenants_exterieurs', newIntervenants);
  };

  const updateIntervenant = (index, field, value) => {
    const newIntervenants = [...(data.intervenants_exterieurs || [])];
    newIntervenants[index] = { ...newIntervenants[index], [field]: value };
    onChange('intervenants_exterieurs', newIntervenants);
  };

  const removeIntervenant = (index) => {
    const newIntervenants = (data.intervenants_exterieurs || []).filter((_, i) => i !== index);
    onChange('intervenants_exterieurs', newIntervenants);
  };

  return (
    <div className="space-y-8">
      {/* Coordonnées principales */}
      <div className="bg-blue-50 rounded-lg p-4">
        <h4 className="font-medium text-slate-900 mb-4">Coordonnées du résident</h4>
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <Label htmlFor="telephone_principal" className="text-sm font-medium text-slate-700">
              Téléphone principal
            </Label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <Input
                id="telephone_principal"
                value={data.telephone_principal}
                onChange={(e) => onChange('telephone_principal', e.target.value)}
                placeholder="01 23 45 67 89"
                className="pl-10 h-11"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-slate-700">
              Email
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <Input
                id="email"
                type="email"
                value={data.email}
                onChange={(e) => onChange('email', e.target.value)}
                placeholder="email@exemple.com"
                className="pl-10 h-11"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Contacts famille */}
      <div className="bg-orange-50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium text-slate-900">Contacts famille</h4>
          <Button type="button" variant="outline" size="sm" onClick={addFamilyContact}>
            <Plus className="w-4 h-4 mr-2" />
            Ajouter un contact
          </Button>
        </div>
        
        <div className="space-y-4">
          {(data.contact_famille || []).map((contact, index) => (
            <div key={index} className="bg-white rounded-lg p-4 border">
              <div className="flex items-center justify-between mb-3">
                <h5 className="font-medium text-slate-800">Contact {index + 1}</h5>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="icon"
                  onClick={() => removeFamilyContact(index)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-3 mb-3">
                <Input
                  value={contact.nom}
                  onChange={(e) => updateFamilyContact(index, 'nom', e.target.value)}
                  placeholder="Nom de famille"
                />
                <Input
                  value={contact.prenom}
                  onChange={(e) => updateFamilyContact(index, 'prenom', e.target.value)}
                  placeholder="Prénom"
                />
              </div>
              
              <div className="grid md:grid-cols-2 gap-3 mb-3">
                <Input
                  value={contact.relation}
                  onChange={(e) => updateFamilyContact(index, 'relation', e.target.value)}
                  placeholder="Relation (fils, fille, etc.)"
                />
                <Input
                  value={contact.telephone}
                  onChange={(e) => updateFamilyContact(index, 'telephone', e.target.value)}
                  placeholder="Téléphone"
                />
              </div>
              
              <div className="grid md:grid-cols-2 gap-3 mb-3">
                <Input
                  type="email"
                  value={contact.email}
                  onChange={(e) => updateFamilyContact(index, 'email', e.target.value)}
                  placeholder="Email"
                />
                <Input
                  value={contact.adresse}
                  onChange={(e) => updateFamilyContact(index, 'adresse', e.target.value)}
                  placeholder="Adresse complète"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id={`urgence_${index}`}
                  checked={contact.contact_urgence || false}
                  onCheckedChange={(checked) => updateFamilyContact(index, 'contact_urgence', checked)}
                />
                <Label htmlFor={`urgence_${index}`} className="text-sm">
                  Contact d'urgence prioritaire
                </Label>
              </div>
            </div>
          ))}
          
          {(!data.contact_famille || data.contact_famille.length === 0) && (
            <div className="text-center py-8">
              <p className="text-slate-500 text-sm">Aucun contact famille ajouté</p>
              <p className="text-slate-400 text-xs mt-1">Cliquez sur "Ajouter un contact" pour commencer</p>
            </div>
          )}
        </div>
      </div>

      {/* Médecin traitant */}
      <div className="bg-green-50 rounded-lg p-4">
        <h4 className="font-medium text-slate-900 mb-4">Médecin traitant</h4>
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <Label htmlFor="medecin_nom" className="text-sm font-medium text-slate-700">
              Nom du médecin
            </Label>
            <Input
              id="medecin_nom"
              value={data.medecin_traitant?.nom || ''}
              onChange={(e) => onChange('medecin_traitant.nom', e.target.value)}
              placeholder="Dr. Martin"
              className="h-11"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="medecin_specialite" className="text-sm font-medium text-slate-700">
              Spécialité
            </Label>
            <Input
              id="medecin_specialite"
              value={data.medecin_traitant?.specialite || ''}
              onChange={(e) => onChange('medecin_traitant.specialite', e.target.value)}
              placeholder="Médecin généraliste"
              className="h-11"
            />
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="medecin_telephone" className="text-sm font-medium text-slate-700">
              Téléphone
            </Label>
            <Input
              id="medecin_telephone"
              value={data.medecin_traitant?.telephone || ''}
              onChange={(e) => onChange('medecin_traitant.telephone', e.target.value)}
              placeholder="01 23 45 67 89"
              className="h-11"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="medecin_adresse" className="text-sm font-medium text-slate-700">
              Adresse du cabinet
            </Label>
            <Input
              id="medecin_adresse"
              value={data.medecin_traitant?.adresse || ''}
              onChange={(e) => onChange('medecin_traitant.adresse', e.target.value)}
              placeholder="123 Rue de la Santé, 75000 Paris"
              className="h-11"
            />
          </div>
        </div>
      </div>
      
      {/* Intervenants extérieurs */}
      <div className="bg-yellow-50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium text-slate-900">Intervenants extérieurs</h4>
          <Button type="button" variant="outline" size="sm" onClick={addIntervenant}>
            <Plus className="w-4 h-4 mr-2" />
            Ajouter un intervenant
          </Button>
        </div>
        
        <div className="space-y-4">
          {(data.intervenants_exterieurs || []).map((intervenant, index) => (
            <div key={index} className="bg-white rounded-lg p-4 border">
              <div className="flex items-center justify-between mb-3">
                <h5 className="font-medium text-slate-800">Intervenant {index + 1}</h5>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="icon"
                  onClick={() => removeIntervenant(index)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-3 mb-3">
                <Input
                  value={intervenant.nom}
                  onChange={(e) => updateIntervenant(index, 'nom', e.target.value)}
                  placeholder="Nom de famille"
                />
                <Input
                  value={intervenant.prenom}
                  onChange={(e) => updateIntervenant(index, 'prenom', e.target.value)}
                  placeholder="Prénom"
                />
              </div>
              
              <div className="grid md:grid-cols-2 gap-3 mb-3">
                <Input
                  value={intervenant.specialite}
                  onChange={(e) => updateIntervenant(index, 'specialite', e.target.value)}
                  placeholder="Spécialité (kiné, pédicure...)"
                />
                <Input
                  value={intervenant.telephone}
                  onChange={(e) => updateIntervenant(index, 'telephone', e.target.value)}
                  placeholder="Téléphone"
                />
              </div>
              
              <div className="grid md:grid-cols-2 gap-3">
                <Input
                  type="email"
                  value={intervenant.email}
                  onChange={(e) => updateIntervenant(index, 'email', e.target.value)}
                  placeholder="Email"
                />
                <Input
                  value={intervenant.frequence}
                  onChange={(e) => updateIntervenant(index, 'frequence', e.target.value)}
                  placeholder="Fréquence (1x/semaine...)"
                />
              </div>
            </div>
          ))}
          
          {(!data.intervenants_exterieurs || data.intervenants_exterieurs.length === 0) && (
            <div className="text-center py-8">
              <p className="text-slate-500 text-sm">Aucun intervenant extérieur ajouté</p>
              <p className="text-slate-400 text-xs mt-1">Cliquez sur "Ajouter un intervenant" pour commencer</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}