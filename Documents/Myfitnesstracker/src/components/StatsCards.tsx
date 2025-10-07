    import { Card } from '@/components/ui/card';
    import { MonthlyStats } from '@/types/fitness';
    import { TrendingUp, Activity, Apple, Dumbbell } from 'lucide-react';

    interface StatsCardsProps {
    stats: MonthlyStats;
    }

    export function StatsCards({ stats }: StatsCardsProps) {
    const cards = [
        {
        title: 'Séances ce mois',
        value: stats.totalWorkouts,
        icon: Dumbbell,
        color: 'success',
        subtitle: `${stats.successDays} jours d'entraînement`
        },
        {
        title: 'Pas moyens/jour',
        value: stats.avgSteps.toLocaleString(),
        icon: Activity,
        color: 'primary',
        subtitle: `Total: ${stats.totalSteps.toLocaleString()}`
        },
        // {
        // title: 'Protéines moy.',
        // value: `${stats.avgProtein}g`,
        // icon: Apple,
        // color: 'rest',
        // subtitle: 'Par jour'
        // },
        {
        title: 'Jours de repos',
        value: stats.restDays,
        icon: TrendingUp,
        color: '#FF5733',
        subtitle: `${stats.restDays} jours repos`
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((card, index) => {
            const Icon = card.icon;
            return (
            <Card 
                key={index} 
                className="p-6 gradient-card hover:shadow-lg transition-smooth"
            >
                <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-1">{card.title}</p>
                    <h3 className="text-3xl font-bold mb-1">{card.value}</h3>
                    <p className="text-xs text-muted-foreground">{card.subtitle}</p>
                </div>
                <div className={`p-3 rounded-lg ${
                    card.color === 'success' ? 'bg-success-light' :
                    card.color === 'rest' ? 'bg-rest-light' :
                    card.color === 'primary' ? 'bg-primary/10' :
                    'bg-muted'
                }`}>
                    <Icon className={`h-6 w-6 ${
                    card.color === 'success' ? 'text-success' :
                    card.color === 'rest' ? 'text-rest' :
                    card.color === 'primary' ? 'text-primary' :
                    'text-muted-foreground'
                    }`} />
                </div>
                </div>
            </Card>
            );
        })}
        </div>
    );
    }
