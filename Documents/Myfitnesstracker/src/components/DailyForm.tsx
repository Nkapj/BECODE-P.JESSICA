    import { useState, useEffect } from 'react';
    import { Card } from '@/components/ui/card';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
    import { DailyData, WorkoutType, WORKOUT_LABELS } from '@/types/fitness';
    import { Save } from 'lucide-react';
    import { toast } from 'sonner';

    interface DailyFormProps {
    selectedDate: string | null;
    existingData?: DailyData;
    onSave: (data: DailyData) => void;
    onDelete: (date: string) => void; 
    }

    export function DailyForm({ selectedDate, existingData, onSave, onDelete }: DailyFormProps) {
    const [steps, setSteps] = useState('');
    const [workoutType, setWorkoutType] = useState<WorkoutType[]>([]);
    const [protein, setProtein] = useState('');
    const [weight, setWeight] = useState('');
    const [comment, setComment] = useState('');


    const isSunday = selectedDate ? new Date(selectedDate).getDay() === 0 : false;

    useEffect(() => {
        if (existingData) {
        setSteps(existingData.steps.toString());
        setWorkoutType(existingData.workoutType || []);
        setProtein(existingData.protein.toString());
        setWeight(existingData.weight?.toString() || '');
        setComment(existingData.comment || '');
        } else {
        setSteps('');
        setWorkoutType([]);
        setProtein('');
        setWeight('');
        setComment(''); 
        }
    }, [existingData, selectedDate]);



    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!selectedDate) {
        toast.error('Veuillez sélectionner une date');
        return;
        }

        const data: DailyData = {
        date: selectedDate,
        steps: parseInt(steps) || 0,
        workoutType,
        protein: parseInt(protein) || 0,
        ...(isSunday && weight ? { weight: parseFloat(weight) } : {}),
        ...(comment ? { comment } : {})
        };

        onSave(data);
        toast.success('Données enregistrées avec succès !');
    };

    if (!selectedDate) {
        return (
        <Card className="p-6">
            <div className="text-center text-muted-foreground py-12">
            Sélectionnez un jour dans le calendrier pour saisir vos données
            </div>
        </Card>
        );
    }

    const formatDisplayDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('fr-FR', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
        });
    };

    return (
        <Card className="p-6">
        <h3 className="text-xl font-bold mb-4">
            {formatDisplayDate(selectedDate)}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
            <Label htmlFor="steps">Nombre de pas</Label>
            <Input
                id="steps"
                type="number"
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                placeholder="10000"
                min="0"
            />
            </div>

            <div className="space-y-3">
                <Label>Type de séance</Label>
                <div className="flex flex-col gap-2">
                    {(Object.keys(WORKOUT_LABELS) as WorkoutType[]).map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                        <input
                        type="checkbox"
                        id={type}
                        checked={workoutType.includes(type)}
                        onChange={() =>
                            setWorkoutType((prev) =>
                            prev.includes(type)
                                ? prev.filter((t) => t !== type)
                                : [...prev, type]
                            )
                        }
                        className="w-4 h-4 accent-green-500"
                        />
                        <Label htmlFor={type} className="cursor-pointer">
                        {WORKOUT_LABELS[type]}
                        </Label>
                    </div>
                    ))}
                </div>
            </div>


            <div className="space-y-2">
            <Label htmlFor="protein">Protéines consommées (g)</Label>
            <Input
                id="protein"
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                placeholder="150"
                min="0"
            />
            </div>

            {isSunday && (
            <div className="space-y-2 p-4 bg-primary/5 rounded-lg border border-primary/20">
                <Label htmlFor="weight" className="flex items-center gap-2">
                Poids corporel (kg)
                <span className="text-xs text-muted-foreground">Dimanche uniquement</span>
                </Label>
                <Input
                id="weight"
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="75.5"
                min="0"
                />
            </div>
            )}
            <div className="space-y-2">
            <Label htmlFor="comment">Commentaire</Label>
            <textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ex: malade, déplacement, repos forcé..."
                className="w-full p-2 border rounded-md bg-background text-foreground"
                rows={3}
            />
            </div>

            <Button type="submit" className="w-full">
            <Save className="h-4 w-4 mr-2" />
            Enregistrer
            </Button>
            
        </form>
        </Card>
    );
    }