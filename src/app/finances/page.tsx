'use client';

import { useState } from 'react';
import { Landmark, PiggyBank, HeartHandshake, Building, Banknote, Smartphone, HandCoins, VenetianMask, ChevronDown, PlusCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import CreateChurchForm from '@/components/create-church-form';

type PaymentMethod = {
  type: string;
  details: string;
  icon: React.ElementType;
};

type Location = {
  id: string;
  city: string;
  country: string;
  methods: PaymentMethod[];
};

const locations: Location[] = [
  {
    id: 'bolivar',
    city: 'Bolívar',
    country: 'Venezuela',
    methods: [
      { type: 'Transferencia Bancaria', details: 'Banco: [Nombre del Banco]\nNúmero de Cuenta: [Número de Cuenta]\nA Nombre de: Centro de Restauración Puerta del Cielo\nRIF/CI: [Número]', icon: Banknote },
      { type: 'Pago Móvil', details: 'Banco: [Nombre del Banco]\nTeléfono: [Número de Teléfono]\nRIF/CI: [Número]', icon: Smartphone },
      { type: 'En Persona', details: 'Puedes dar tus diezmos y ofrendas durante nuestros cultos de fin de semana en un sobre identificado.', icon: HandCoins }
    ]
  },
  {
    id: 'el-tigre',
    city: 'El Tigre',
    country: 'Venezuela',
    methods: [
      { type: 'Transferencia Bancaria', details: 'Banco: [Nombre del Banco]\nNúmero de Cuenta: [Número de Cuenta]\nA Nombre de: Centro de Restauración Puerta del Cielo\nRIF/CI: [Número]', icon: Banknote },
      { type: 'Pago Móvil', details: 'Banco: [Nombre del Banco]\nTeléfono: [Número de Teléfono]\nRIF/CI: [Número]', icon: Smartphone },
      { type: 'En Persona', details: 'Puedes dar tus diezmos y ofrendas durante nuestros cultos de fin de semana en un sobre identificado.', icon: HandCoins }
    ]
  },
  {
    id: 'lima',
    city: 'Lima',
    country: 'Perú',
    methods: [
      { type: 'Transferencia Bancaria (BCP/Interbank)', details: 'Banco: [Nombre del Banco]\nNúmero de Cuenta: [Número de Cuenta]\nCCI: [Número de CCI]\nA Nombre de: [Nombre de la Asociación]', icon: Banknote },
      { type: 'Yape / Plin', details: 'Número de Teléfono: [Número de Teléfono]\nA Nombre de: [Nombre del Titular]', icon: Smartphone },
      { type: 'En Persona', details: 'Puedes dar tus diezmos y ofrendas durante nuestros cultos de fin de semana en un sobre identificado.', icon: HandCoins }
    ]
  },
  {
    id: 'houston',
    city: 'Houston',
    country: 'USA',
    methods: [
      { type: 'Zelle', details: 'Email: [correo@ejemplo.com]\nNombre: [Church Name]', icon: Smartphone },
      { type: 'Cash App', details: '$Cashtag: [$YourCashtag]', icon: Smartphone },
      { type: 'Cheque', details: 'Hacer cheque a nombre de: [Church Name]\nEnviar a: [Dirección Postal]', icon: VenetianMask },
      { type: 'En Persona', details: 'Puedes dar tus diezmos y ofrendas durante nuestros cultos de fin de semana.', icon: HandCoins }
    ]
  }
];


export default function FinancesPage() {
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(locations[0].id);
  const [showAddChurch, setShowAddChurch] = useState(false);

  const activeLocation = locations.find(loc => loc.id === selectedLocationId);

  const handleLocationSelect = (location: Location) => {
    setSelectedLocationId(location.id);
    setShowAddChurch(false);
  };

  const handleAddChurchClick = () => {
    setSelectedLocationId(null);
    setShowAddChurch(true);
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-6">
      <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <h1 className="font-headline text-3xl font-semibold tracking-tight">Mayordomía y Ofrendas</h1>
          <p className="mt-2 text-lg text-muted-foreground italic">"Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre." – 2 Corintios 9:7</p>
        </div>
        <div className="flex items-center gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-[280px] justify-between">
                        {activeLocation ? `${activeLocation.city}, ${activeLocation.country}` : 'Selecciona la Iglesia'}
                        <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[280px]">
                    <DropdownMenuLabel>Ubicaciones de la Iglesia</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {locations.map((location) => (
                        <DropdownMenuItem key={location.id} onSelect={() => handleLocationSelect(location)}>
                            {location.city}, {location.country}
                        </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={handleAddChurchClick}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Añadir Iglesia
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>

      {activeLocation && !showAddChurch && (
        <>
            <div className="mt-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Card className="flex flex-col">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">Diezmos y Ofrendas</CardTitle>
                            <PiggyBank className="h-6 w-6 text-primary" />
                            </div>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <CardDescription>Tu fidelidad en los diezmos y ofrendas impulsa la obra diaria de nuestro ministerio, apoyando el alcance evangelístico y las necesidades operativas de la iglesia.</CardDescription>
                        </CardContent>
                    </Card>
                    <Card className="flex flex-col">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">Ofrendas Especiales</CardTitle>
                            <HeartHandshake className="h-6 w-6 text-primary" />
                            </div>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <CardDescription>Ofrendas para propósitos específicos y ministerios como misiones, ayuda a los necesitados o eventos especiales para bendecir a nuestra comunidad.</CardDescription>
                        </CardContent>
                    </Card>
                    <Card className="flex flex-col">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">Fondo de Construcción</CardTitle>
                            <Building className="h-6 w-6 text-primary" />
                            </div>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <CardDescription>Siembra para el futuro de nuestra congregación. Estos fondos se destinan a la adquisición y mejora de la casa de Dios.</CardDescription>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-5">
                <div className="md:col-span-3">
                    <Card>
                        <CardHeader>
                            <CardTitle>Cómo Contribuir en {activeLocation.city}</CardTitle>
                            <CardDescription>Selecciona un método para dar tu ofrenda de manera segura.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                {activeLocation.methods.map((method, index) => (
                                    <AccordionItem value={`item-${index}`} key={index}>
                                        <AccordionTrigger>
                                            <div className="flex items-center gap-3">
                                                <method.icon className="h-5 w-5 text-primary"/>
                                                <span>{method.type}</span>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className="whitespace-pre-wrap rounded-md bg-muted p-4 text-sm text-muted-foreground">{method.details}</div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-2">
                     <Card className="h-full">
                        <CardHeader>
                            <CardTitle>Transparencia y Rendición de Cuentas</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                En el Centro de Restauración Puerta del Cielo, administramos los recursos que Dios nos confía con integridad y sabiduría. Cada contribución es una semilla sembrada en tierra fértil, utilizada responsablemente para expandir el Reino de Dios, cuidar de Su pueblo y bendecir a las naciones. Agradecemos tu generosidad y confianza en esta visión.
                            </p>
                            <Button className="mt-6 w-full">Sembrar una Semilla</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
      )}

      {showAddChurch && (
        <Card className="mt-6 max-w-md">
            <CardHeader>
                <CardTitle>Añadir Nueva Iglesia</CardTitle>
                <CardDescription>Añade una nueva ubicación de iglesia al directorio.</CardDescription>
            </CardHeader>
            <CardContent>
                <CreateChurchForm />
            </CardContent>
        </Card>
      )}

      {!activeLocation && !showAddChurch && (
        <div className="mt-6 flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm p-12">
            <div className="flex flex-col items-center gap-1 text-center">
                <h3 className="text-2xl font-bold tracking-tight">
                    No has seleccionado una iglesia
                </h3>
                <p className="text-sm text-muted-foreground">
                    Selecciona una iglesia del menú para ver sus detalles de contribución.
                </p>
            </div>
        </div>
      )}
    </div>
  );
}
