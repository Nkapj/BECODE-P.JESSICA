    // src/pages/Index.tsx
import { useState, useMemo, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FitnessCalendar } from '@/components/FitnessCalendar'
import { DailyForm } from '@/components/DailyForm'
import { FitnessCharts } from '@/components/FitnessCharts'
import { StatsCards } from '@/components/StatsCards'
import { useFitnessData } from '@/hooks/useFitnessData'
import { MonthlyStats } from '@/types/fitness'
import { Activity } from 'lucide-react'
import { AuthButton } from '@/components/AuthButton'


    const Index = () => {
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const { data, saveDay, getDay, startDate, deleteDay, loadMonth } =
        useFitnessData()

    // navigation mois
    const handleMonthChange = (direction: 'prev' | 'next') => {
        setCurrentMonth((prev) => {
        const newDate = new Date(prev)
        if (direction === 'prev') {
            newDate.setMonth(newDate.getMonth() - 1)
        } else {
            newDate.setMonth(newDate.getMonth() + 1)
        }
        return newDate
        })
    }

    // charge données du mois affiché
    useEffect(() => {
        loadMonth(currentMonth.getFullYear(), currentMonth.getMonth())
    }, [currentMonth])

    // stats du mois
const monthlyStats = useMemo((): MonthlyStats => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()

    let totalWorkouts = 0
    let totalSteps = 0
    let totalProtein = 0
    let successDays = 0
    let restDays = 0
    let daysWithData = 0

  // Parcourir uniquement les données qui existent
Object.entries(data).forEach(([dateStr, dayData]) => {
    const date = new Date(dateStr + 'T00:00:00')
    
    // Vérifier si c'est le bon mois
    if (date.getFullYear() === year && date.getMonth() === month) {
        daysWithData++
        totalSteps += dayData.steps || 0
        totalProtein += dayData.protein || 0

    const isRest = Array.isArray(dayData.workoutType) 
        ? dayData.workoutType.includes('rest')
        : dayData.workoutType === 'rest'

    if (isRest) {
        restDays++
    } else {
        totalWorkouts++
        successDays++
        }
    }
})

return {
    totalWorkouts,
    totalSteps,
    avgProtein: daysWithData > 0 ? Math.round(totalProtein / daysWithData) : 0,
    avgSteps: daysWithData > 0 ? Math.round(totalSteps / daysWithData) : 0,
    successDays,
    restDays,
    }
}, [data, currentMonth])






    const selectedDayData = selectedDate ? getDay(selectedDate) : undefined

return (
    <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-7xl mx-auto">
            {/* bouton auth en haut à droite */}
            <div className="flex justify-end mb-4">
            <AuthButton />
            </div>

            <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
                <Activity className="h-8 w-8 text-primary" />
                <h1 className="text-4xl font-bold">Fitness Tracker</h1>
            </div>
            <p className="text-muted-foreground">
                Suivez vos entraînements, vos pas et votre progression
            </p>
            </div>

            <StatsCards stats={monthlyStats} />
            
            <Tabs defaultValue="calendar" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="calendar">Calendrier</TabsTrigger>
                <TabsTrigger value="charts">Graphiques</TabsTrigger>
            </TabsList>

            <TabsContent value="calendar" className="space-y-6">
                <FitnessCalendar
                currentMonth={currentMonth}
                onMonthChange={handleMonthChange}
                onDateSelect={setSelectedDate}
                selectedDate={selectedDate}
                data={data}
                startDate={startDate}
                onDelete={deleteDay}
                />

                <DailyForm
                selectedDate={selectedDate}
                existingData={selectedDayData}
                onSave={saveDay}
                onDelete={deleteDay}
                />
            </TabsContent>

            <TabsContent value="charts">
                <FitnessCharts data={data} currentMonth={currentMonth} />
            </TabsContent>
            </Tabs>
        </div>
    </div>
    )
}

    export default Index
