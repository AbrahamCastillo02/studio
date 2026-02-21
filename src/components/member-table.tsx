"use client";

import * as React from 'react';
import Link from 'next/link';
import { MoreHorizontal, PlusCircle, Search, Sparkles } from 'lucide-react';
import { format } from 'date-fns';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { MemberWithFamily, Family } from '@/lib/definitions';
import { deleteMember } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { WelcomeMessageGenerator } from './welcome-message-generator';

export default function MemberTable({ members, families }: { members: MemberWithFamily[]; families: Family[] }) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [memberToDelete, setMemberToDelete] = React.useState<MemberWithFamily | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const [welcomeGeneratorState, setWelcomeGeneratorState] = React.useState<{ open: boolean; member: MemberWithFamily | null }>({
    open: false,
    member: null,
  });
  const { toast } = useToast();

  const filteredMembers = React.useMemo(() => {
    return members.filter((member) =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (member.family?.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [members, searchTerm]);

  const handleDelete = () => {
    if (!memberToDelete) return;
    startTransition(async () => {
      const result = await deleteMember(memberToDelete.id);
      if (result.success) {
        toast({
          title: 'Member Deleted',
          description: `Successfully deleted ${memberToDelete.name}.`,
        });
        setMemberToDelete(null);
        setIsDeleteDialogOpen(false);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.message,
        });
      }
    });
  };

  const openDeleteDialog = (member: MemberWithFamily) => {
    setMemberToDelete(member);
    setIsDeleteDialogOpen(true);
  };
  
  const openWelcomeGenerator = (member: MemberWithFamily) => {
    setWelcomeGeneratorState({ open: true, member });
  };

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Congregation Members</CardTitle>
        <CardDescription>
            A list of all members in your congregation.
        </CardDescription>
        <div className="relative mt-2">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name, email, or family..."
              className="w-full rounded-lg bg-background pl-8 md:w-[300px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Avatar</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Family</TableHead>
              <TableHead className="hidden lg:table-cell">Join Date</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredMembers.length > 0 ? (
              filteredMembers.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <Avatar className="h-10 w-10 border">
                      <AvatarImage src={member.avatarUrl} alt={member.name} data-ai-hint={member.avatarHint} />
                      <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-medium">{member.name}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {member.family ? (
                        <Badge variant="secondary">{member.family.name}</Badge>
                    ) : (
                        <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {format(new Date(member.joinDate), 'MMMM d, yyyy')}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col text-sm">
                      <span>{member.email}</span>
                      <span className="text-muted-foreground">{member.phone}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                            <Link href={`/members/${member.id}/edit`}>Edit</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openWelcomeGenerator(member)}>
                            <Sparkles className="mr-2 h-4 w-4"/>
                            Generate Welcome
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => openDeleteDialog(member)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No members found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete {memberToDelete?.name}'s profile.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isPending}>
                {isPending ? 'Deleting...' : 'Continue'}
            </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    
    {welcomeGeneratorState.member && (
        <WelcomeMessageGenerator 
            open={welcomeGeneratorState.open}
            onOpenChange={(open) => setWelcomeGeneratorState({ open, member: open ? welcomeGeneratorState.member : null })}
            member={welcomeGeneratorState.member}
        />
    )}
    </>
  );
}
