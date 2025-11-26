import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Send, Plus, X } from "lucide-react";

export default function QuestionnaireSender({ 
  title, 
  description, 
  icon: Icon, 
  iconBgColor, 
  iconColor, 
  onSend,
  singleEmail = false,
  emailPlaceholder = "Email du répondant"
}) {
  const [emails, setEmails] = useState(['']);

  const addEmailField = () => {
    if (!singleEmail) {
      setEmails([...emails, '']);
    }
  };

  const removeEmailField = (index) => {
    if (emails.length > 1 && !singleEmail) {
      const newEmails = emails.filter((_, i) => i !== index);
      setEmails(newEmails);
    }
  };

  const handleEmailChange = (index, value) => {
    const newEmails = [...emails];
    newEmails[index] = value;
    setEmails(newEmails);
  };

  const handleSend = () => {
    const validEmails = emails.filter(email => email.trim() !== '' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
    if (validEmails.length > 0) {
      onSend(validEmails);
      // Reset après envoi
      setEmails(['']);
    } else {
      alert("Veuillez saisir au moins un email valide.");
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-slate-50/50">
      <div className="flex items-start gap-4">
        <div className={`p-2 ${iconBgColor} rounded-lg mt-1 shrink-0`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-slate-800">{title}</h4>
          <p className="text-sm text-slate-500 mb-3">{description}</p>
          
          <div className="space-y-2 mb-3">
            {emails.map((email, index) => (
              <div key={index} className="flex items-center gap-2">
                <Label htmlFor={`email-${title}-${index}`} className="sr-only">
                  {emailPlaceholder} {!singleEmail && index + 1}
                </Label>
                <Input
                  id={`email-${title}-${index}`}
                  type="email"
                  placeholder={singleEmail ? emailPlaceholder : `${emailPlaceholder} ${index + 1}...`}
                  value={email}
                  onChange={(e) => handleEmailChange(index, e.target.value)}
                  className="flex-grow"
                />
                {!singleEmail && emails.length > 1 && (
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => removeEmailField(index)} 
                    className="shrink-0"
                  >
                    <X className="w-4 h-4 text-slate-500" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            {!singleEmail && (
              <Button 
                type="button" 
                variant="link" 
                size="sm" 
                onClick={addEmailField} 
                className="p-0 h-auto text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Ajouter un destinataire
              </Button>
            )}
            {singleEmail && <div></div>}
            <Button variant="outline" size="sm" onClick={handleSend}>
              <Send className="w-4 h-4 mr-2" />
              Envoyer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}