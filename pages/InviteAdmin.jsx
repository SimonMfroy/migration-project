import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { User, Establishment } from "@/api/entities";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { createPageUrl } from "@/utils";
import { SendEmail } from "@/api/integrations";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function InviteAdminPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [establishment, setEstablishment] = useState(null);
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);

        if (!currentUser.is_super_admin) {
          navigate(createPageUrl("Dashboard"));
          return;
        }

        const urlParams = new URLSearchParams(window.location.search);
        const establishmentId = urlParams.get('establishment');
        if (!establishmentId) {
          setError("Aucun établissement sélectionné.");
          setIsLoading(false);
          return;
        }

        const est = await Establishment.get(establishmentId);
        setEstablishment(est);
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        setError("Impossible de charger les informations.");
      }
      setIsLoading(false);
    };

    loadData();
  }, [navigate]);

  const handleSendInvitation = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Veuillez saisir une adresse e-mail valide.");
      return;
    }
    if (!establishment) {
      setError("Erreur : l'établissement n'est pas chargé.");
      return;
    }

    setIsSending(true);
    setError(null);
    setSuccess(null);

    try {
      const invitationToken = btoa(`${establishment.id}:${email}`); // Simple token
      const invitationLink = `${window.location.origin}${createPageUrl(`AcceptInvitation?token=${invitationToken}`)}`;

      await SendEmail({
        to: email,
        from_name: "Villa Sérénité - Plateforme de Gestion",
        subject: `Invitation à devenir administrateur de ${establishment.nom}`,
        body: `
          <p>Bonjour,</p>
          <p>Vous avez été invité à devenir administrateur pour l'établissement <strong>${establishment.nom}</strong> sur la plateforme Villa Sérénité.</p>
          <p>Pour créer votre compte et accepter cette invitation, veuillez cliquer sur le lien ci-dessous :</p>
          <p><a href="${invitationLink}" style="background-color: #2563eb; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px;">Créer mon compte administrateur</a></p>
          <p>Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur : ${invitationLink}</p>
          <p>Ce lien est valable 24 heures.</p>
          <p>L'équipe Villa Sérénité</p>
        `
      });

      setSuccess(`L'invitation a été envoyée avec succès à ${email}.`);
      setEmail('');
    } catch (err) {
      console.error("Erreur lors de l'envoi de l'invitation:", err);
      setError("Une erreur s'est produite lors de l'envoi de l'e-mail. Veuillez réessayer.");
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">Chargement...</div>;
  }
  
  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(createPageUrl(`Staff?establishment=${establishment?.id}`))}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Inviter un administrateur</h1>
            <p className="text-slate-600 mt-1">Pour l'établissement : {establishment?.nom || '...'}</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Envoyer une invitation</CardTitle>
            <CardDescription>
              L'utilisateur recevra un e-mail avec un lien pour créer son compte. Son rôle sera défini sur "admin" et il sera automatiquement rattaché à cet établissement.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && (
              <Alert variant="default" className="mb-4 bg-green-50 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">{success}</AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Adresse e-mail</Label>
              <div className="flex gap-2">
                <Input
                  id="email"
                  type="email"
                  placeholder="nom.prenom@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSending}
                />
                <Button
                  onClick={handleSendInvitation}
                  disabled={isSending}
                  className="min-w-[150px]"
                >
                  {isSending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Envoi...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-2" />
                      Envoyer
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}