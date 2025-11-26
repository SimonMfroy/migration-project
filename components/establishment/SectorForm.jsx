import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";

export default function SectorForm({ sector, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: sector?.name || "",
    specifity: sector?.specifity || "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div>
        <Label htmlFor="name">Nom du secteur</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="specifity">Spécificité</Label>
        <Textarea
          id="specifity"
          value={formData.specifity}
          onChange={(e) => setFormData({ ...formData, specifity: e.target.value })}
          placeholder="Description de la spécificité du secteur (ex: unité Alzheimer, soins palliatifs...)"
        />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Enregistrer</Button>
      </DialogFooter>
    </form>
  );
}