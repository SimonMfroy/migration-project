
import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Trash2, Layers, UserCog } from "lucide-react";

export default function UserInvitationForm({ invitation, index, sectors, onUpdate, onRemove }) {
  const roles = [
    { value: 'user', label: 'Utilisateur' },
    { value: 'admin', label: 'Administrateur' },
    { value: 'doctor', label: 'Médecin' },
    { value: 'nurse', label: 'Infirmier(ère)' },
    { value: 'caregiver', label: 'Aide-soignant(e)' },
    { value: 'animateur', label: 'Animateur' },
  ];

  return (
    <div className="p-4 border border-slate-200 rounded-lg mb-4 relative bg-slate-50/50">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Prénom */}
        <div className="space-y-1">
          <Label htmlFor={`prenom-${index}`} className="text-xs">Prénom <span className="text-red-500">*</span></Label>
          <Input 
            id={`prenom-${index}`} 
            value={invitation.prenom}
            onChange={(e) => onUpdate(index, 'prenom', e.target.value)}
            placeholder="Jean"
          />
        </div>

        {/* Nom */}
        <div className="space-y-1">
          <Label htmlFor={`nom-${index}`} className="text-xs">Nom <span className="text-red-500">*</span></Label>
          <Input 
            id={`nom-${index}`}
            value={invitation.nom}
            onChange={(e) => onUpdate(index, 'nom', e.target.value)}
            placeholder="Dupont"
          />
        </div>

        {/* Email */}
        <div className="space-y-1">
          <Label htmlFor={`email-${index}`} className="text-xs">Adresse mail <span className="text-red-500">*</span></Label>
          <Input 
            id={`email-${index}`}
            type="email"
            value={invitation.email}
            onChange={(e) => onUpdate(index, 'email', e.target.value)}
            placeholder="jean.dupont@email.com"
          />
        </div>

        {/* Téléphone */}
        <div className="space-y-1">
          <Label htmlFor={`telephone-${index}`} className="text-xs">Téléphone</Label>
          <Input 
            id={`telephone-${index}`}
            value={invitation.telephone}
            onChange={(e) => onUpdate(index, 'telephone', e.target.value)}
            placeholder="06..."
          />
        </div>

        {/* Rôle */}
        <div className="space-y-1">
          <Label htmlFor={`role-${index}`} className="text-xs flex items-center gap-1"><UserCog className="w-3 h-3" /> Rôle <span className="text-red-500">*</span></Label>
          <Select value={invitation.role} onValueChange={(value) => onUpdate(index, 'role', value)}>
            <SelectTrigger id={`role-${index}`}>
              <SelectValue placeholder="Sélectionner un rôle" />
            </SelectTrigger>
            <SelectContent>
              {roles.map(role => (
                <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Secteur */}
        <div className="space-y-1">
          <Label htmlFor={`sector-${index}`} className="text-xs flex items-center gap-1"><Layers className="w-3 h-3" /> Secteur</Label>
          <Select value={invitation.sector_id || ''} onValueChange={(value) => onUpdate(index, 'sector_id', value)}>
            <SelectTrigger id={`sector-${index}`}>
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
      </div>
      <Button 
        variant="ghost" 
        size="icon" 
        className="absolute top-2 right-2 h-7 w-7 text-slate-500 hover:text-red-600 hover:bg-red-50"
        onClick={() => onRemove(index)}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
