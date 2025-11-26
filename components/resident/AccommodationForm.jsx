import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Layers, BedDouble } from "lucide-react";

export default function AccommodationForm({ data, onChange, sectors }) {
  return (
    <div className="space-y-8">
      {/* Informations d'hébergement */}
      <div className="bg-blue-50 rounded-lg p-4">
        <h4 className="font-medium text-slate-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          Informations d'admission
        </h4>
        
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <Label htmlFor="date_entree" className="text-sm font-medium text-slate-700">
              Date d'entrée <span className="text-red-500">*</span>
            </Label>
            <Input
              id="date_entree"
              type="date"
              value={data.date_entree}
              onChange={(e) => onChange('date_entree', e.target.value)}
              className="h-11"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="type_hebergement" className="text-sm font-medium text-slate-700 flex items-center gap-1">
                <BedDouble className="w-4 h-4" /> Type d'hébergement <span className="text-red-500">*</span>
            </Label>
            <Select 
              value={data.type_hebergement} 
              onValueChange={(value) => onChange('type_hebergement', value)}
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Sélectionner le type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Permanent">Hébergement permanent</SelectItem>
                <SelectItem value="Temporaire">Hébergement temporaire</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
            <Label htmlFor="sector_id" className="text-sm font-medium text-slate-700 flex items-center gap-1">
              <Layers className="w-4 h-4" /> Secteur d'affectation
            </Label>
            <Select 
              value={data.sector_id || ""}
              onValueChange={(value) => onChange('sector_id', value)}
            >
              <SelectTrigger className="h-11">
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
    </div>
  );
}