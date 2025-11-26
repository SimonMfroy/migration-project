
import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Layers } from "lucide-react";

const roles = [
  { value: 'admin', label: 'Administrateur' },
  { value: 'doctor', label: 'Médecin' },
  { value: 'nurse', label: 'Infirmier(ère)' },
  { value: 'caregiver', label: 'Aide-soignant(e)' },
  { value: 'animateur', label: 'Animateur' },
];

const services = [
  "Administration", "Médical", "Soins", "Animation", "Maintenance", "Cuisine"
];

export default function StaffForm({ staffMember, onSave, onCancel, sectors }) {
  const [formData, setFormData] = useState({
    role: staffMember.role || 'caregiver',
    telephone: staffMember.telephone || '',
    service: staffMember.service || '',
    specialite: staffMember.specialite || '',
    sector_id: staffMember.sector_id || '',
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pt-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Full Name (read-only) */}
        <div className="space-y-2">
          <Label htmlFor="full_name">Nom complet</Label>
          <Input id="full_name" value={staffMember.full_name} readOnly disabled />
        </div>
        
        {/* Email (read-only) */}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={staffMember.email} readOnly disabled />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Role */}
        <div className="space-y-2">
          <Label htmlFor="role">Rôle</Label>
          <Select value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
            <SelectTrigger id="role">
              <SelectValue placeholder="Sélectionner un rôle" />
            </SelectTrigger>
            <SelectContent>
              {roles.map(role => (
                <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        {/* Service */}
        <div className="space-y-2">
          <Label htmlFor="service">Service</Label>
          <Select value={formData.service} onValueChange={(value) => handleInputChange('service', value)}>
            <SelectTrigger id="service">
              <SelectValue placeholder="Sélectionner un service" />
            </SelectTrigger>
            <SelectContent>
              {services.map(service => (
                <SelectItem key={service} value={service}>{service}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Telephone */}
        <div className="space-y-2">
          <Label htmlFor="telephone">Téléphone</Label>
          <Input 
            id="telephone"
            value={formData.telephone}
            onChange={(e) => handleInputChange('telephone', e.target.value)}
            placeholder="06 12 34 56 78"
          />
        </div>

        {/* Speciality */}
        <div className="space-y-2">
          <Label htmlFor="specialite">Spécialité / Fonction</Label>
          <Input 
            id="specialite"
            value={formData.specialite}
            onChange={(e) => handleInputChange('specialite', e.target.value)}
            placeholder="Ex: Cardiologue, Chef de cuisine"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="sector_id" className="flex items-center gap-1">
          <Layers className="w-4 h-4" /> Secteur d'affectation
        </Label>
        <Select value={formData.sector_id || ""} onValueChange={(value) => handleInputChange('sector_id', value)}>
          <SelectTrigger id="sector_id">
            <SelectValue placeholder="Aucun secteur assigné" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Aucun secteur</SelectItem>
            {sectors.map(sector => (
              <SelectItem key={sector.id} value={sector.id}>{sector.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
          <Save className="w-4 h-4 mr-2" />
          Enregistrer les modifications
        </Button>
      </div>
    </form>
  );
}
