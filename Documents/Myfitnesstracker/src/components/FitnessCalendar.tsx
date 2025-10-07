import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, Star, Flame } from 'lucide-react';
import { DailyData } from '@/types/fitness';

    interface FitnessCalendarProps {
    currentMonth: Date;
    onMonthChange: (direction: 'prev' | 'next') => void;
    onDateSelect: (date: string) => void;
    selectedDate: string | null;
    data: Record<string, DailyData>;
    startDate: string;
    onDelete: (date: string) => void;
    }

    export function FitnessCalendar({
    currentMonth,
    onMonthChange,
    onDateSelect,
    selectedDate,
    data,
    startDate,
    onDelete,
    }: FitnessCalendarProps) {
    const monthNames = [
        'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];

    const daysOfWeek = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;

        const days: (Date | null)[] = [];

        for (let i = 0; i < startingDayOfWeek; i++) {
        days.push(null);
        }

        for (let i = 1; i <= daysInMonth; i++) {
        days.push(new Date(year, month, i));
        }

        return days;
    };

    const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // ✅ VERSION CORRECTE de getStatusIcon
const getStatusIcon = (date: Date) => {
    const dateStr = formatDate(date);
    const dayData = data[dateStr];

    if (!dayData) return null;

    const types = Array.isArray(dayData.workoutType) ? dayData.workoutType : [dayData.workoutType];
    const icons: JSX.Element[] = [];

    // Si gym ET cardio en même temps, montre les deux
    if (types.includes('gym')) {
        icons.push(<CheckCircle2 key="gym" className="h-5 w-5 text-green-600 fill-green-600" />);
    }

    if (types.includes('cardio')) {
        icons.push(<Flame key="cardio" className="h-5 w-5 text-blue-500" />);
    }

    if (types.includes('rest')) {
        icons.push(<Star key="rest" className="h-5 w-5 text-[#FF5733]" />);
    }

    return <div className="flex gap-1 justify-center">{icons}</div>;
};

    // ✅ PAS D’ACCOLADE ici, tu continues avec getDayStyle :
const getDayStyle = (date: Date) => {
    const dateStr = formatDate(date);
    const dayData = data[dateStr];
    const isSelected = selectedDate === dateStr;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);

    let bgColor = 'bg-card';

    if (isSelected) {
        bgColor = 'bg-primary/10 border-primary';
    } else if (dayData && dayData.workoutType) {
        const types = Array.isArray(dayData.workoutType) ? dayData.workoutType : [dayData.workoutType];
        
        if (types.includes('rest')) {
            bgColor = 'bg-[#FF5733]/20 border-[#FF5733]/50';
        } else if (types.includes('gym') && types.includes('cardio')) {
            // Gym + Cardio = fond violet/mixte
            bgColor = 'bg-purple-100 border-purple-300 dark:bg-purple-900/20 dark:border-purple-700';
        } else if (types.includes('gym')) {
            // Gym uniquement = fond vert
            bgColor = 'bg-green-100 border-green-300 dark:bg-green-900/20 dark:border-green-700';
        } else if (types.includes('cardio')) {
            // Cardio uniquement = fond bleu
            bgColor = 'bg-blue-100 border-blue-300 dark:bg-blue-900/20 dark:border-blue-700';
        }
    }

    return `${bgColor} hover:border-primary cursor-pointer transition-smooth`;
};

    const days = getDaysInMonth(currentMonth);

    return (
        <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h2>
            <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={() => onMonthChange('prev')}>
                <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => onMonthChange('next')}>
                <ChevronRight className="h-4 w-4" />
            </Button>
            </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
            {daysOfWeek.map(day => (
            <div key={day} className="text-center text-sm font-semibold text-muted-foreground p-2">
                {day}
            </div>
            ))}

            {days.map((date, index) => {
            const dateStr = date ? formatDate(date) : null;
            const dayData = dateStr ? data[dateStr] : null;

            return (
                <div
                key={index}
                className={`min-h-[80px] p-2 rounded-lg border-2 ${
                    date ? getDayStyle(date) : 'bg-transparent border-transparent'
                }`}
                onClick={() => date && onDateSelect(formatDate(date))}
                onDoubleClick={() => date && onDelete(formatDate(date))}
                >
                {date && (
                    <div className="flex flex-col items-center justify-between h-full">
                    <span className="text-sm font-medium">{date.getDate()}</span>
                    <div className="mt-1 flex flex-col items-center">
                        {getStatusIcon(date)}

                        {dayData?.comment && (
                        <span className="text-[10px] text-muted-foreground text-center mt-1 truncate w-full">
                            {dayData.comment}
                        </span>
                        )}
                    </div>
                    </div>
                )}
                </div>
            );
            })}
        </div>

        {/* ✅ Légende en bas */}
    <div className="flex gap-6 mt-6 text-sm flex-wrap">
        <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-600 fill-green-600" />
            <span className="text-muted-foreground">Gym</span>
        </div>
        <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-blue-500" />
            <span className="text-muted-foreground">Cardio</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="flex gap-1">
                <CheckCircle2 className="h-4 w-4 text-green-600 fill-green-600" />
                <Flame className="h-4 w-4 text-blue-500" />
            </div>
            <span className="text-muted-foreground">Gym + Cardio</span>
        </div>
        <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-[#FF5733]" />
            <span className="text-muted-foreground">Repos</span>
        </div>
    </div>
        </Card>
    );
}
