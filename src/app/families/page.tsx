import { getMembersAndFamilies } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import CreateFamilyForm from "@/components/create-family-form"

export default async function FamiliesPage() {
    const { members, families } = await getMembersAndFamilies();

    return (
        <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
            <div className="flex items-center">
                <div>
                    <h1 className="font-headline text-3xl font-semibold tracking-tight">Family Groups</h1>
                    <p className="text-muted-foreground">Manage and view family units within the congregation.</p>
                </div>
            </div>
            
            <div className="grid gap-6 md:grid-cols-12">
                <div className="md:col-span-8">
                     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {families.map(family => {
                            const familyMembers = members.filter(m => m.familyId === family.id);
                            return (
                                <Card key={family.id}>
                                    <CardHeader>
                                        <CardTitle>{family.name}</CardTitle>
                                        <CardDescription>{familyMembers.length} member(s)</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {familyMembers.map((member, index) => (
                                                <div key={member.id} className="flex items-center gap-3">
                                                    <Avatar className="h-9 w-9 border">
                                                        <AvatarImage src={member.avatarUrl} alt={member.name} data-ai-hint={member.avatarHint} />
                                                        <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="text-sm font-medium">{member.name}</span>
                                                </div>
                                            ))}
                                            {familyMembers.length === 0 && (
                                                <p className="text-sm text-muted-foreground">No members in this family yet.</p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                     </div>
                </div>
                <div className="md:col-span-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Create New Family</CardTitle>
                            <CardDescription>Add a new family unit to the directory.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           <CreateFamilyForm />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
