import React, { useState, useEffect, useCallback } from 'react';
import { NoteProfessionnel, SynthesePro, User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  FileText,
  Brain,
  Loader2,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Archive
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";

import { generateNoteSynthesis } from "@/api/functions";

export default function NotesSection({ residentId, currentUser }) {
  const [notes, setNotes] = useState([]);
  const [syntheses, setSyntheses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // États pour la création/édition de notes
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [noteContent, setNoteContent] = useState('');

  // États pour la synthèse IA
  const [isGeneratingSynthesis, setIsGeneratingSynthesis] = useState(false);
  const [synthesisContent, setSynthesisContent] = useState('');
  const [synthesisDialogOpen, setSynthesisDialogOpen] = useState(false);
  const [pendingSynthesis, setPendingSynthesis] = useState(null);
  const [editingSynthesis, setEditingSynthesis] = useState(null);

  // États pour les accordéons
  const [isNotesExpanded, setIsNotesExpanded] = useState(false);
  const [isArchivedSynthesesExpanded, setIsArchivedSynthesesExpanded] = useState(false);

  // États pour la confirmation de validation
  const [showValidationConfirm, setShowValidationConfirm] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [notesData, synthesisData] = await Promise.all([
        NoteProfessionnel.filter({
          resident_id: residentId,
          created_by: currentUser.email
        }, '-created_date'),
        SynthesePro.filter({
          resident_id: residentId,
          created_by: currentUser.email
        }, '-date_synthese')
      ]);

      setNotes(notesData);
      setSyntheses(synthesisData);

      // Ouvrir les notes par défaut s'il n'y a aucune synthèse
      setIsNotesExpanded(synthesisData.length === 0);
    } catch (error) {
      console.error("Erreur lors du chargement des notes:", error);
      toast.error("Erreur lors du chargement des données");
    }
    setIsLoading(false);
  }, [residentId, currentUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveNote = async () => {
    if (!noteContent.trim()) {
      toast.error("Veuillez saisir le contenu de la note");
      return;
    }

    try {
      if (editingNote) {
        await NoteProfessionnel.update(editingNote.id, {
          content: noteContent
        });
        toast.success("Note modifiée avec succès");
      } else {
        await NoteProfessionnel.create({
          establishment_id: currentUser.establishment_id,
          resident_id: residentId,
          content: noteContent
        });
        toast.success("Note ajoutée avec succès");
      }

      setNoteContent('');
      setEditingNote(null);
      setIsAddingNote(false);
      loadData();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      toast.error("Erreur lors de la sauvegarde");
    }
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setNoteContent(note.content);
    setIsAddingNote(true);
  };

  const handleDeleteNote = async (noteId) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette note ?")) return;

    try {
      await NoteProfessionnel.delete(noteId);
      toast.success("Note supprimée");
      loadData();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      toast.error("Erreur lors de la suppression");
    }
  };

  // Trouver la synthèse brouillon et les synthèses validées
  const draftSynthesis = syntheses.find(s => s.status === 'brouillon');
  const validatedSyntheses = syntheses.filter(s => s.status === 'valide');

  const handleGenerateSynthesis = async () => {
    if (notes.length === 0) {
      toast.error("Vous devez avoir au moins une note pour générer une synthèse");
      return;
    }

    setIsGeneratingSynthesis(true);
    try {
      const result = await generateNoteSynthesis({ resident_id: residentId });

      const synthesisData = {
        content: result.data.synthese,
        notes_ids: result.data.notes_ids,
        date_synthese: new Date().toISOString().split('T')[0]
      };

      setPendingSynthesis(synthesisData);
      setSynthesisContent(result.data.synthese);
      setEditingSynthesis(null);

      setTimeout(() => {
        setSynthesisDialogOpen(true);
      }, 100);

    } catch (error) {
      console.error("Erreur lors de la génération:", error);
      toast.error("Erreur lors de la génération de la synthèse");
    }
    setIsGeneratingSynthesis(false);
  };

  const handleEditDraftSynthesis = () => {
    if (!draftSynthesis) return;
    
    setSynthesisContent(draftSynthesis.content);
    setEditingSynthesis(draftSynthesis);
    setPendingSynthesis({
      content: draftSynthesis.content,
      notes_ids: draftSynthesis.notes_references_ids || [],
      date_synthese: draftSynthesis.date_synthese
    });
    setSynthesisDialogOpen(true);
  };

  const handleSaveSynthesis = async (asValidated = false) => {
    if (!synthesisContent || !synthesisContent.trim()) {
      toast.error("Veuillez saisir le contenu de la synthèse");
      return;
    }

    // Si on valide et qu'il y a des notes à supprimer, demander confirmation
    if (asValidated && pendingSynthesis?.notes_ids?.length > 0) {
      setShowValidationConfirm(true);
      return;
    }

    await saveSynthesisInternal(asValidated);
  };

  const saveSynthesisInternal = async (asValidated = false) => {
    try {
      const synthesisPayload = {
        establishment_id: currentUser.establishment_id,
        resident_id: residentId,
        content: synthesisContent,
        status: asValidated ? 'valide' : 'brouillon',
        date_synthese: pendingSynthesis.date_synthese,
        notes_references_ids: pendingSynthesis.notes_ids
      };

      if (editingSynthesis) {
        await SynthesePro.update(editingSynthesis.id, synthesisPayload);
      } else {
        await SynthesePro.create(synthesisPayload);
      }

      // Si on valide définitivement, supprimer les notes référencées
      if (asValidated && pendingSynthesis?.notes_ids?.length > 0) {
        for (const noteId of pendingSynthesis.notes_ids) {
          try {
            await NoteProfessionnel.delete(noteId);
          } catch (error) {
            console.warn(`Erreur lors de la suppression de la note ${noteId}:`, error);
          }
        }
        toast.success("Synthèse validée et notes archivées avec succès");
      } else {
        toast.success(asValidated ? "Synthèse validée avec succès" : "Synthèse sauvegardée en brouillon");
      }

      setSynthesisDialogOpen(false);
      setSynthesisContent('');
      setPendingSynthesis(null);
      setEditingSynthesis(null);
      setShowValidationConfirm(false);
      loadData();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde de la synthèse:", error);
      toast.error("Erreur lors de la sauvegarde");
    }
  };

  const handleDeleteDraftSynthesis = async () => {
    if (!draftSynthesis || !confirm("Êtes-vous sûr de vouloir supprimer ce brouillon ?")) return;

    try {
      await SynthesePro.delete(draftSynthesis.id);
      toast.success("Brouillon supprimé");
      loadData();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      toast.error("Erreur lors de la suppression");
    }
  };

  const cancelNoteEditing = () => {
    setIsAddingNote(false);
    setEditingNote(null);
    setNoteContent('');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-slate-600">Chargement de vos observations...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Section Synthèse Brouillon */}
      {draftSynthesis && (
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-orange-600" />
                Ma Synthèse (Brouillon)
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  onClick={handleEditDraftSynthesis}
                  size="sm"
                  className="bg-orange-600 hover:bg-orange-700"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier
                </Button>
                <Button
                  onClick={handleDeleteDraftSynthesis}
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700 border-red-200"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Card className="border-orange-200 bg-orange-50/50">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm text-slate-600">
                    Créée le {format(new Date(draftSynthesis.date_synthese), 'dd MMMM yyyy', { locale: fr })}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    Brouillon
                  </Badge>
                </div>
                <div className="bg-white rounded-lg p-3 border">
                  <p className="text-slate-700 whitespace-pre-wrap">{draftSynthesis.content}</p>
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      )}

      {/* Section Synthèse IA */}
      {!draftSynthesis && (
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                Synthèse IA
              </CardTitle>
              <Button
                onClick={handleGenerateSynthesis}
                size="sm"
                disabled={notes.length === 0 || isGeneratingSynthesis}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {isGeneratingSynthesis ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Génération...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Générer Synthèse
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {notes.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Vous devez avoir au moins une note pour générer une synthèse IA.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <Brain className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                <p>Aucune synthèse générée</p>
                <p className="text-sm">Cliquez sur "Générer Synthèse" pour créer une synthèse de vos notes</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Section Mes Notes - Collapsible */}
      <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <Collapsible open={isNotesExpanded} onOpenChange={setIsNotesExpanded}>
            <CollapsibleTrigger className="flex items-center justify-between w-full text-left">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Mes Notes Détaillées ({notes.length})
              </CardTitle>
              <div className="flex items-center gap-2">
                {!isNotesExpanded && (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsAddingNote(true);
                      setIsNotesExpanded(true);
                    }}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                    disabled={isAddingNote}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Nouvelle Note
                  </Button>
                )}
                {isNotesExpanded ? (
                  <ChevronDown className="w-5 h-5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                )}
              </div>
            </CollapsibleTrigger>
            
            <CollapsibleContent className="mt-4">
              <div className="space-y-4">
                {/* Bouton d'ajout visible quand développé */}
                {isNotesExpanded && !isAddingNote && (
                  <div className="flex justify-end">
                    <Button
                      onClick={() => setIsAddingNote(true)}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Nouvelle Note
                    </Button>
                  </div>
                )}

                {/* Formulaire d'ajout/édition de note */}
                {isAddingNote && (
                  <Card className="border-blue-200 bg-blue-50/50">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <Textarea
                          placeholder="Saisissez votre observation ou note..."
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          className="min-h-32"
                        />
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={cancelNoteEditing}>
                            <X className="w-4 h-4 mr-1" />
                            Annuler
                          </Button>
                          <Button size="sm" onClick={handleSaveNote}>
                            <Save className="w-4 h-4 mr-1" />
                            {editingNote ? 'Modifier' : 'Enregistrer'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Liste des notes */}
                {notes.length > 0 ? (
                  <div className="space-y-3">
                    {notes.map((note) => (
                      <Card key={note.id} className="border-slate-200">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-sm text-slate-500">
                              {format(new Date(note.created_date), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                              {note.updated_date !== note.created_date && (
                                <span className="ml-2 text-amber-600">
                                  (modifié le {format(new Date(note.updated_date), 'dd/MM/yyyy', { locale: fr })})
                                </span>
                              )}
                            </span>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleEditNote(note)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-500 hover:text-red-700"
                                onClick={() => handleDeleteNote(note.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-slate-700 whitespace-pre-wrap">{note.content}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <FileText className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                    <p>Aucune note pour ce résident</p>
                    <p className="text-sm">Ajoutez une première note pour commencer</p>
                  </div>
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardHeader>
      </Card>

      {/* Section Synthèses Archivées */}
      {validatedSyntheses.length > 0 && (
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <Collapsible open={isArchivedSynthesesExpanded} onOpenChange={setIsArchivedSynthesesExpanded}>
              <CollapsibleTrigger className="flex items-center justify-between w-full text-left">
                <CardTitle className="flex items-center gap-2">
                  <Archive className="w-5 h-5 text-slate-600" />
                  Synthèses Archivées ({validatedSyntheses.length})
                </CardTitle>
                {isArchivedSynthesesExpanded ? (
                  <ChevronDown className="w-5 h-5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                )}
              </CollapsibleTrigger>
              
              <CollapsibleContent className="mt-4">
                <div className="space-y-4">
                  {validatedSyntheses.map((synthesis) => (
                    <Card key={synthesis.id} className="border-slate-200 bg-slate-50/50">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-600">
                              Synthèse du {format(new Date(synthesis.date_synthese), 'dd MMMM yyyy', { locale: fr })}
                            </span>
                            <Badge className="text-xs bg-green-100 text-green-800 border-green-200">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Validée
                            </Badge>
                          </div>
                        </div>
                        <div className="bg-white rounded-lg p-3 border">
                          <p className="text-slate-700 whitespace-pre-wrap">{synthesis.content}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </CardHeader>
        </Card>
      )}

      {/* Dialog pour édition de la synthèse */}
      <Dialog open={synthesisDialogOpen} onOpenChange={setSynthesisDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingSynthesis ? 'Modifier la Synthèse' : 'Nouvelle Synthèse IA'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Alert>
              <Brain className="h-4 w-4" />
              <AlertDescription>
                {editingSynthesis 
                  ? "Modifiez votre synthèse et validez-la définitivement ou sauvegardez vos modifications en brouillon."
                  : "Vous pouvez modifier la synthèse générée par l'IA avant de la valider. Une fois validée, cette synthèse ne pourra plus être modifiée et les notes détaillées seront archivées."
                }
              </AlertDescription>
            </Alert>
            <Textarea
              value={synthesisContent || ''}
              onChange={(e) => setSynthesisContent(e.target.value)}
              className="min-h-96"
              placeholder="Contenu de la synthèse..."
            />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSynthesisDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="outline" onClick={() => handleSaveSynthesis(false)}>
              Sauvegarder en Brouillon
            </Button>
            <Button onClick={() => handleSaveSynthesis(true)} className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="w-4 h-4 mr-2" />
              Valider Définitivement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmation pour la validation */}
      <Dialog open={showValidationConfirm} onOpenChange={setShowValidationConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              Confirmation de validation
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-slate-700 mb-4">
              En validant définitivement cette synthèse, les <strong>{pendingSynthesis?.notes_ids?.length || 0} notes détaillées</strong> qui ont servi à la créer seront automatiquement archivées et supprimées de votre espace de travail.
            </p>
            <p className="text-slate-600 text-sm">
              Cette action permet de nettoyer votre espace pour une nouvelle période d'observations tout en conservant la synthèse validée dans les archives.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowValidationConfirm(false)}>
              Annuler
            </Button>
            <Button onClick={() => saveSynthesisInternal(true)} className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="w-4 h-4 mr-2" />
              Confirmer la validation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}