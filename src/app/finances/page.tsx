'use client';

import { useState } from 'react';
import { Landmark, PiggyBank, HeartHandshake, Building, Banknote, Smartphone, HandCoins, VenetianMask } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';

type PaymentMethod = {
  type: string;
  details: string;
  icon: React.ElementType;
};

type Location = {
  id: string;
  name: string;
  flag: string;
  methods: PaymentMethod[];
};

const locations: Location[] = [
  {
    id: 'bolivar',
    name: 'Bolívar',
    flag: '🇻🇪',
    methods: [
      { type: 'Transferencia Bancaria', details: 'Banco: [Nombre del Banco]\nNúmero de Cuenta: [Número de Cuenta]\nA Nombre de: Centro de Restauración Puerta del Cielo\nRIF/CI: [Número]', icon: Banknote },
      { type: 'Pago Móvil', details: 'Banco: [Nombre del Banco]\nTeléfono: [Número de Teléfono]\nRIF/CI: [Número]', icon: Smartphone },
      { type: 'En Persona', details: 'Puedes dar tus diezmos y ofrendas durante nuestros cultos de fin de semana en un sobre identificado.', icon: HandCoins }
    ]
  },
  {
    id: 'el-tigre',
    name: 'El Tigre',
    flag: '🇻🇪',
    methods: [
      { type: 'Transferencia Bancaria', details: 'Banco: [Nombre del Banco]\nNúmero de Cuenta: [Número de Cuenta]\nA Nombre de: Centro de Restauración Puerta del Cielo\nRIF/CI: [Número]', icon: Banknote },
      { type: 'Pago Móvil', details: 'Banco: [Nombre del Banco]\nTeléfono: [Número de Teléfono]\nRIF/CI: [Número]', icon: Smartphone },
      { type: 'En Persona', details: 'Puedes dar tus diezmos y ofrendas durante nuestros cultos de fin de semana en un sobre identificado.', icon: HandCoins }
    ]
  },
  {
    id: 'lima',
    name: 'Lima',
    flag: '🇵🇪',
    methods: [
      { type: 'Transferencia Bancaria (BCP/Interbank)', details: 'Banco: [Nombre del Banco]\nNúmero de Cuenta: [Número de Cuenta]\nCCI: [Número de CCI]\nA Nombre de: [Nombre de la Asociación]', icon: Banknote },
      { type: 'Yape / Plin', details: 'Número de Teléfono: [Número de Teléfono]\nA Nombre de: [Nombre del Titular]', icon: Smartphone },
      { type: 'En Persona', details: 'Puedes dar tus diezmos y ofrendas durante nuestros cultos de fin de semana en un sobre identificado.', icon: HandCoins }
    ]
  },
  {
    id: 'houston',
    name: 'Houston',
    flag: '🇺🇸',
    methods: [
      { type: 'Zelle', details: 'Email: [correo@ejemplo.com]\nNombre: [Church Name]', icon: Smartphone },
      { type: 'Cash App', details: '$Cashtag: [$YourCashtag]', icon: Smartphone },
      { type: 'Cheque', details: 'Hacer cheque a nombre de: [Church Name]\nEnviar a: [Dirección Postal]', icon: VenetianMask },
      { type: 'En Persona', details: 'Puedes dar tus diezmos y ofrendas durante nuestros cultos de fin de semana.', icon: HandCoins }
    ]
  }
];


export default function FinancesPage() {
  const [selectedLocation, setSelectedLocation] = useState(locations[0].id);

  const activeLocation = locations.find(loc => loc.id === selectedLocation)!;

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-6">
      <div className="flex flex-col items-center text-center">
        <h1 className="font-headline text-3xl font-semibold tracking-tight">Mayordomía y Ofrendas</h1>
        <p className="mt-2 text-lg text-muted-foreground italic">"Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre." – 2 Corintios 9:7</p>
      </div>

      <Tabs value={selectedLocation} onValueChange={setSelectedLocation} className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          {locations.map((loc) => (
             <TabsTrigger key={loc.id} value={loc.id}>{loc.flag} {loc.name}</TabsTrigger>
          ))}
        </TabsList>
        
        {locations.map((location) => (
             <TabsContent key={location.id} value={location.id}>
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
                                <CardTitle>Cómo Contribuir en {location.name}</CardTitle>
                                <CardDescription>Selecciona un método para dar tu ofrenda de manera segura.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Accordion type="single" collapsible className="w-full">
                                    {location.methods.map((method, index) => (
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
             </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}