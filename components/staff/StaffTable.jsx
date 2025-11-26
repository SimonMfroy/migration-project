
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, UserCheck, UserX, Layers } from "lucide-react";

const getRoleLabel = (role) => {
  switch(role) {
    case 'admin': return 'Administrateur';
    case 'doctor': return 'Médecin';
    case 'nurse': return 'Infirmier(ère)';
    case 'caregiver': return 'Aide-soignant(e)';
    case 'animateur': return 'Animateur';
    default: return 'Utilisateur';
  }
};

const getRoleColor = (role) => {
  switch(role) {
    case 'admin': return 'bg-red-100 text-red-800 border-red-200';
    case 'doctor': return 'bg-sky-100 text-sky-800 border-sky-200';
    case 'nurse': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'caregiver': return 'bg-green-100 text-green-800 border-green-200';
    case 'animateur': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function StaffTable({ staff, onEdit, onToggleActive, sectorsMap }) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md overflow-hidden border border-slate-200/50">
      <Table>
        <TableHeader className="bg-slate-50">
          <TableRow>
            <TableHead className="w-[250px]">Nom</TableHead>
            <TableHead>Rôle</TableHead>
            <TableHead>Secteur</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {staff.map((member) => (
            <TableRow key={member.id} className="hover:bg-slate-50/50">
              <TableCell className="font-medium">
                <div className="flex flex-col">
                  <span className="text-slate-900">{member.full_name}</span>
                  <span className="text-xs text-slate-500">{member.email}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={`text-xs ${getRoleColor(member.role)}`}>
                  {getRoleLabel(member.role)}
                </Badge>
              </TableCell>
              <TableCell className="text-slate-600">
                {member.sector_id && sectorsMap[member.sector_id] ? (
                    <Badge variant="secondary" className="font-normal flex items-center gap-1">
                        <Layers className="w-3 h-3" />
                        {sectorsMap[member.sector_id]}
                    </Badge>
                ) : 'N/A'}
              </TableCell>
              <TableCell className="text-slate-600">{member.telephone || 'N/A'}</TableCell>
              <TableCell>
                <Badge variant={member.actif ? "default" : "secondary"} className={member.actif ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}>
                  {member.actif ? 'Actif' : 'Inactif'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Ouvrir le menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(member)}>
                      <Edit className="mr-2 h-4 w-4" />
                      <span>Modifier</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onToggleActive(member)}>
                      {member.actif ? (
                        <>
                          <UserX className="mr-2 h-4 w-4" />
                          <span>Désactiver</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="mr-2 h-4 w-4" />
                          <span>Activer</span>
                        </>
                      )}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
