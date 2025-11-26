import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Heart, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function AcceptInvitation() {
  const navigate = useNavigate();
  const [invitationData, setInvitationData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    
    if (token) {
      try {
        const decoded = JSON.parse(atob(token));
        setInvitationData(decoded);
      } catch (e) {
        setError("Lien d'invitation invalide ou expiré.");
      }
    } else {
      setError("Aucun token d'invitation trouvé.");
    }
  }, []);

  const handleAcceptInvitation = async () => {
    if (!invitationData) return;

    setIsProcessing(true);
    setError(null);

    try {
      // Vérifier si l'utilisateur est déjà connecté
      let currentUser;
      try {
        currentUser = await User.me();
      } catch (e) {
        // L'utilisateur n'est pas connecté, rediriger vers la connexion
        await User.loginWithRedirect(window.location.href);
        return;
      }

      // Vérifier que l'email correspond
      if (currentUser.email !== invitationData.email) {
        setError(`Cette invitation est destinée à ${invitationData.email}. Vous êtes connecté avec ${currentUser.email}. Veuillez vous déconnecter et vous reconnecter avec le bon compte.`);
        setIsProcessing(false);
        return;
      }

      // Mettre à jour les données utilisateur avec les informations de l'invitation
      await User.updateMyUserData({
        full_name: invitationData.full_name,
        role: invitationData.role,
        establishment_id: invitationData.establishment_id,
        sector_id: invitationData.sector_id,
        telephone: invitationData.telephone,
        actif: true
      });

      setSuccess(true);
      
      // Rediriger vers le dashboard après un délai
      setTimeout(() => {
        navigate(createPageUrl("Dashboard"));
      }, 3000);

    } catch (error) {
      console.error("Erreur lors de l'acceptation de l'invitation:", error);
      setError("Une erreur est survenue lors de l'activation de votre compte. Veuillez réessayer.");
    }

    setIsProcessing(false);
  };

  const getRoleLabel = (role) => {
    const roles = {
      'admin': 'Administrateur',
      'user': 'Utilisateur',
      'doctor': 'Médecin',
      'nurse': 'Infirmier(ère)',
      'caregiver': 'Aide-soignant(e)',
    };
    return roles[role] || 'Utilisateur';
  };

  if (!invitationData && !error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4 mx-auto" />
          <p className="text-slate-600">Chargement de l'invitation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center pb-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto shadow-lg ${
              success ? 'bg-gradient-to-br from-green-500 to-green-600' : 
              error ? 'bg-gradient-to-br from-red-500 to-red-600' :
              'bg-gradient-to-br from-blue-500 to-blue-600'
            }`}>
              {success ? (
                <CheckCircle className="w-8 h-8 text-white" />
              ) : error ? (
                <AlertCircle className="w-8 h-8 text-white" />
              ) : (
                <Heart className="w-8 h-8 text-white" />
              )}
            </div>
            <CardTitle className="text-2xl text-slate-900">
              {success ? "Compte Activé !" :
               error ? "Erreur d'Invitation" :
               "Accepter l'Invitation"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : success ? (
              <div className="text-center space-y-4">
                <p className="text-green-800 font-medium">
                  Votre compte a été activé avec succès !
                </p>
                <p className="text-sm text-slate-600">
                  Vous allez être redirigé vers votre tableau de bord...
                </p>
              </div>
            ) : invitationData ? (
              <>
                <div className="text-center mb-6">
                  <p className="text-slate-800 mb-2">Bonjour <strong>{invitationData.full_name}</strong> !</p>
                  <p className="text-sm text-slate-600">
                    Vous avez été invité à rejoindre la plateforme en tant que :
                  </p>
                  <Badge variant="outline" className="mt-2">
                    {getRoleLabel(invitationData.role)}
                  </Badge>
                </div>
                
                <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600">
                  <p><strong>Email :</strong> {invitationData.email}</p>
                  {invitationData.telephone && (
                    <p><strong>Téléphone :</strong> {invitationData.telephone}</p>
                  )}
                </div>

                <Button 
                  onClick={handleAcceptInvitation}
                  disabled={isProcessing}
                  className="w-full bg-blue-600 hover:bg-blue-700 h-12"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Activation en cours...
                    </>
                  ) : (
                    "Accepter l'Invitation"
                  )}
                </Button>
                
                <p className="text-xs text-slate-500 text-center">
                  En acceptant cette invitation, vous vous connectez avec votre compte Google
                  et acceptez de rejoindre cette organisation.
                </p>
              </>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}