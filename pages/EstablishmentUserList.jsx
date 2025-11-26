
import React, { useState, useEffect, useCallback } from "react";
import { Establishment, User } from "@/api/entities";
import { useNavigate, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ArrowLeft, Users, UserPlus, MoreHorizontal, Link2, Link2Off, Frown } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function EstablishmentUserList() {
  const navigate = useNavigate();
  const location = useLocation();

  const [currentUser, setCurrentUser] = useState(null);
  const [establishment, setEstablishment] = useState(null);
  const [attachedUsers, setAttachedUsers] = useState([]);
  const [unattachedUsers, setUnattachedUsers] = useState([]);
  const [selectedUserToAttach, setSelectedUserToAttach] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const getEstablishmentId = useCallback(() => {
    const params = new URLSearchParams(location.search);
    return params.get('id');
  }, [location.search]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    const establishmentId = getEstablishmentId();
    if (!establishmentId) {
      navigate(createPageUrl("SuperAdminDashboard"));
      return;
    }

    try {
      const user = await User.me();
      setCurrentUser(user);

      if (!user.is_super_admin) {
        navigate(createPageUrl("Dashboard"));
        return;
      }

      const [estData, allUsers] = await Promise.all([
        Establishment.get(establishmentId),
        User.list()
      ]);

      setEstablishment(estData);
      setAttachedUsers(allUsers.filter(u => u.establishment_id === establishmentId));
      // Permettre aux super admins de se rattacher à un établissement
      setUnattachedUsers(allUsers.filter(u => !u.establishment_id));

    } catch (error) {
      console.error("Erreur lors du chargement des données:", error);
      navigate(createPageUrl("SuperAdminDashboard"));
    }
    setIsLoading(false);
  }, [navigate, getEstablishmentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAttachUser = async () => {
    if (!selectedUserToAttach) return;
    try {
      await User.update(selectedUserToAttach, { establishment_id: establishment.id });
      setSelectedUserToAttach("");
      await loadData();
    } catch (error) {
      console.error("Erreur lors du rattachement de l'utilisateur:", error);
    }
  };

  const handleDetachUser = async (userId) => {
    try {
      await User.update(userId, { establishment_id: null });
      await loadData();
    } catch (error) {
      console.error("Erreur lors du détachement de l'utilisateur:", error);
    }
  };

  if (isLoading || !currentUser || !establishment) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-slate-600">Chargement des données de l'établissement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(createPageUrl(`EstablishmentDashboard?id=${establishment.id}`))}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-600" />
              Gérer les Utilisateurs
            </h1>
            <p className="text-slate-600 mt-1">Établissement : {establishment.nom}</p>
          </div>
        </div>

        <Card className="mb-8 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-green-600" />
              Rattacher un utilisateur existant
            </CardTitle>
            <CardDescription>
              Sélectionnez un utilisateur sans établissement pour le rattacher à "{establishment.nom}".
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="w-full md:w-auto md:flex-grow space-y-2">
                <Label htmlFor="user-to-attach">Utilisateurs sans établissement</Label>
                <Select value={selectedUserToAttach} onValueChange={setSelectedUserToAttach}>
                  <SelectTrigger id="user-to-attach">
                    <SelectValue placeholder="Sélectionner un utilisateur..." />
                  </SelectTrigger>
                  <SelectContent>
                    {unattachedUsers.length > 0 ? (
                      unattachedUsers.map(user => (
                        <SelectItem key={user.id} value={user.id}>{user.full_name} ({user.email})</SelectItem>
                      ))
                    ) : (
                      <SelectItem value="none" disabled>Aucun utilisateur disponible</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAttachUser} disabled={!selectedUserToAttach}>
                <Link2 className="w-4 h-4 mr-2" />
                Rattacher l'utilisateur
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Utilisateurs rattachés</CardTitle>
          </CardHeader>
          <CardContent>
            {attachedUsers.length === 0 ? (
              <div className="text-center py-12">
                <Frown className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-700">Aucun utilisateur rattaché</h3>
                <p className="text-slate-500 mt-1">Utilisez le formulaire ci-dessus pour commencer.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attachedUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.full_name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{user.role || 'N/A'}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDetachUser(user.id)}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          >
                            <Link2Off className="h-4 w-4 mr-2" />
                            Détacher
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
