'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { DollarSign, ArrowUpCircle, ArrowDownCircle, Landmark, Building, Calendar as CalendarIcon, Wallet, PlusCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell } from 'recharts';

import { getChurches, getTransactions } from '@/lib/data';
import type { Church, Transaction } from '@/lib/definitions';
import AddTransactionForm from '@/components/add-transaction-form';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export default function FinancesPage() {
  const [churches, setChurches] = useState<Church[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedChurch, setSelectedChurch] = useState<Church | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [dataVersion, setDataVersion] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        const [churchData, transactionData] = await Promise.all([
          getChurches(),
          getTransactions(),
        ]);
        setChurches(churchData);
        setTransactions(transactionData);
        if (dataVersion === 0 && churchData.length > 0) { // Only set on initial load
          setSelectedChurch(churchData[0]);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [dataVersion]);

  const handleTransactionAdded = useCallback(() => {
    setIsAddTxOpen(false);
    setDataVersion(v => v + 1);
  }, []);

  const churchTransactions = useMemo(() => {
    if (!selectedChurch) return [];
    return transactions
      .filter(t => t.churchId === selectedChurch.id)
      .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  }, [transactions, selectedChurch]);

  const summaries = useMemo(() => {
    const income = churchTransactions.filter(t => t.type === 'Ingreso').reduce((acc, t) => acc + t.amount, 0);
    const expenses = churchTransactions.filter(t => t.type === 'Egreso').reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expenses;
    const constructionFund = churchTransactions.filter(t => t.category === 'Fondo de Construcción' && t.type === 'Ingreso').reduce((acc, t) => acc + t.amount, 0);
    const eventSavings = churchTransactions.filter(t => t.category === 'Eventos Especiales' && t.type === 'Ingreso').reduce((acc, t) => acc + t.amount, 0) - churchTransactions.filter(t => t.category === 'Eventos Especiales' && t.type === 'Egreso').reduce((acc, t) => acc + t.amount, 0);
    
    return { income, expenses, balance, constructionFund, eventSavings };
  }, [churchTransactions]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };
  
  const expenseByCategory = useMemo(() => {
    const expenseData = churchTransactions.filter(t => t.type === 'Egreso');
    const categoryMap = expenseData.reduce((acc, t) => {
      if (!acc[t.category]) {
        acc[t.category] = 0;
      }
      acc[t.category] += t.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryMap).map(([name, value]) => ({ name, value }));
  }, [churchTransactions]);

  const PIE_COLORS = ["#5B78D4", "#7A92E0", "#99ACEB", "#B8C5F7", "#D7DFFD"];

  if (isLoading && dataVersion === 0) {
    return <div className="p-6"><Skeleton className="h-screen w-full" /></div>;
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-6">
      <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-semibold tracking-tight">Finanzas Internas</h1>
          <p className="text-muted-foreground">Base de datos de entradas y salidas financieras.</p>
        </div>
        <div className="flex items-center gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-[280px] justify-between">
                        {selectedChurch ? selectedChurch.name : 'Selecciona la Iglesia'}
                        <Wallet className="ml-2 h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[280px]">
                    <DropdownMenuLabel>Ubicaciones de la Iglesia</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {churches.map((church) => (
                        <DropdownMenuItem key={church.id} onSelect={() => setSelectedChurch(church)}>
                            {church.name}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
      
      {selectedChurch ? (
        <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
                        <ArrowUpCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(summaries.income)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Egresos Totales</CardTitle>
                        <ArrowDownCircle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(summaries.expenses)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Saldo Actual</CardTitle>
                        <Landmark className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className={cn("text-2xl font-bold", summaries.balance < 0 && "text-red-500")}>
                            {formatCurrency(summaries.balance)}
                        </div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Fondo Construcción</CardTitle>
                        <Building className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(summaries.constructionFund)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Ahorros Eventos</CardTitle>
                        <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(summaries.eventSavings)}</div>
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Historial de Transacciones</CardTitle>
                        <CardDescription>Últimos movimientos financieros de {selectedChurch.name}.</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                         <div className="flex justify-end p-4 pt-0">
                            <Button size="sm" onClick={() => setIsAddTxOpen(true)}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Añadir Transacción
                            </Button>
                        </div>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Descripción</TableHead>
                                    <TableHead>Categoría</TableHead>
                                    <TableHead className="text-right">Monto</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {churchTransactions.slice(0, 10).map(tx => (
                                    <TableRow key={tx.id}>
                                        <TableCell>{format(parseISO(tx.date), 'dd MMM yyyy', {locale: es})}</TableCell>
                                        <TableCell className="font-medium">{tx.description}</TableCell>
                                        <TableCell><Badge variant="outline">{tx.category}</Badge></TableCell>
                                        <TableCell className={cn("text-right font-mono", tx.type === 'Ingreso' ? 'text-green-600' : 'text-red-600')}>
                                            {tx.type === 'Ingreso' ? '+' : '-'}{formatCurrency(tx.amount)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                         {churchTransactions.length === 0 && (
                            <div className="text-center text-muted-foreground p-8">No hay transacciones para esta iglesia.</div>
                        )}
                    </CardContent>
                </Card>
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Desglose de Egresos</CardTitle>
                         <CardDescription>Distribución de los gastos por categoría.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {expenseByCategory.length > 0 ? (
                        <ChartContainer config={{}} className="mx-auto aspect-square max-h-[300px]">
                            <PieChart>
                                <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                                <Pie data={expenseByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                    const RADIAN = Math.PI / 180;
                                    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                    const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                    const y = cy + radius * Math.sin(-midAngle * RADIAN);

                                    return (
                                        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-xs font-bold">
                                            {`${(percent * 100).toFixed(0)}%`}
                                        </text>
                                    );
                                }}>
                                    {expenseByCategory.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                            </PieChart>
                        </ChartContainer>
                        ) : (
                            <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                                No hay egresos registrados.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
            <Dialog open={isAddTxOpen} onOpenChange={setIsAddTxOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Añadir Nueva Transacción en {selectedChurch.name}</DialogTitle>
                        <DialogDescription>
                            Registra un nuevo ingreso o egreso para la iglesia.
                        </DialogDescription>
                    </DialogHeader>
                    <AddTransactionForm church={selectedChurch} onFinished={handleTransactionAdded} />
                </DialogContent>
            </Dialog>
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm p-12">
            <div className="flex flex-col items-center gap-1 text-center">
                <h3 className="text-2xl font-bold tracking-tight">
                    Selecciona una iglesia
                </h3>
                <p className="text-sm text-muted-foreground">
                    Elige una iglesia del menú para ver sus finanzas.
                </p>
            </div>
        </div>
      )}
    </div>
  );
}
