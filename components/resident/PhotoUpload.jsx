import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, User, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UploadFile } from "@/api/integrations";

export default function PhotoUpload({ currentPhotoUrl, onChange }) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(currentPhotoUrl || null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Vérifications du fichier
    if (!file.type.startsWith('image/')) {
      setError("Veuillez sélectionner un fichier image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setError("La taille du fichier ne doit pas dépasser 5MB.");
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      // Créer une prévisualisation locale
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(file);

      // Upload du fichier via l'intégration Base44
      const result = await UploadFile({ file });
      
      if (result && result.file_url) {
        onChange(result.file_url);
        setPreview(result.file_url);
      } else {
        throw new Error("Échec du téléversement");
      }
    } catch (err) {
      setError("Erreur lors du téléversement de l'image. Veuillez réessayer.");
      console.error("Upload error:", err);
      setPreview(currentPhotoUrl || null);
    }

    setIsUploading(false);
  };

  const handleRemovePhoto = () => {
    setPreview(null);
    onChange(null);
    setError(null);
  };

  return (
    <div className="space-y-4">
      <Label className="text-sm font-medium text-slate-700">
        Photo du résident
      </Label>
      
      <div className="flex items-start gap-6">
        {/* Prévisualisation de la photo */}
        <div className="relative">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-slate-200 bg-slate-50 flex items-center justify-center">
            {preview ? (
              <img
                src={preview}
                alt="Photo du résident"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-8 h-8 text-slate-400" />
            )}
          </div>
          
          {preview && !isUploading && (
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full"
              onClick={handleRemovePhoto}
            >
              <X className="w-3 h-3" />
            </Button>
          )}
          
          {isUploading && (
            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-white animate-spin" />
            </div>
          )}
        </div>

        {/* Upload et controls */}
        <div className="flex-1 space-y-3">
          <div className="relative">
            <Input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              disabled={isUploading}
              className="hidden"
              id="photo-upload"
            />
            <Label
              htmlFor="photo-upload"
              className={`
                cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-sm font-medium 
                border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors
                ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Téléversement...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Choisir une photo
                </>
              )}
            </Label>
          </div>

          <p className="text-xs text-slate-500">
            Formats acceptés: JPG, PNG, GIF (max. 5MB)
          </p>

          {error && (
            <Alert variant="destructive">
              <AlertDescription className="text-sm">{error}</AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}