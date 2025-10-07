    import { useCallback, useEffect, useState } from 'react'
    import { supabase } from '@/lib/supabaseClient'
    import type { DailyData } from '@/types/fitness'
    import { useAuth } from './useAuth'

    type DataMap = Record<string, DailyData>

    function dateKey(d: Date) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
    }

    export function useFitnessData() {
    const { user } = useAuth()
    const [data, setData] = useState<DataMap>({})
    // on garde startDate en local pour l’instant (tu pourras le migrer plus tard)
    const [startDate, setStartDate] = useState<string>(() => dateKey(new Date()))

    

const loadMonth = useCallback(
    async (year: number, monthIndex0: number) => {
    if (!user) return
    const start = new Date(year, monthIndex0, 1)
    const end = new Date(year, monthIndex0 + 1, 1)

    const startStr = dateKey(start)
    const endStr = dateKey(end)

    const { data: rows, error } = await supabase
        .from('fitness_data')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', startStr)
        .lt('date', endStr)

    if (error) {
        console.error('loadMonth error:', error)
        return
    }

    const map: DataMap = {}
    for (const r of rows ?? []) {
        map[r.date] = {
        date: r.date,
        steps: r.steps ?? 0,
        protein: r.protein ?? 0,
        workoutType: r.workout_type as DailyData['workoutType'],
        ...(r.weight != null ? { weight: Number(r.weight) } : {}),
        ...(r.comment ? { comment: r.comment } : {}),
        }
    }
    
    // ✅ GARDE les données des autres mois mais remplace celles du mois chargé
    setData(prev => {
        const newData = { ...prev }
        // Supprime les anciennes données du mois courant
        Object.keys(newData).forEach(key => {
            const d = new Date(key)
            if (d.getFullYear() === year && d.getMonth() === monthIndex0) {
                delete newData[key]
            }
        })
        // Ajoute les nouvelles données
        return { ...newData, ...map }
    })
    },
    [user]
)



    

    const saveDay = useCallback(
        async (d: DailyData) => {
        if (!user) return
        const payload = {
            user_id: user.id,
            date: d.date,
            steps: d.steps,
            workout_type: d.workoutType, // 'gym' | 'cardio' | 'rest' 
            protein: d.protein,
            weight: d.weight ?? null,
            comment: d.comment ?? null,
        }

        const { error } = await supabase
            .from('fitness_data')
            .upsert(payload, { onConflict: 'user_id,date' })

        if (error) {
            console.error('saveDay error:', error)
            return
        }
        setData(prev => ({ ...prev, [d.date]: d }))
        },
        [user]
    )

    const deleteDay = useCallback(
        async (dateStr: string) => {
        if (!user) return
        const { error } = await supabase
            .from('fitness_data')
            .delete()
            .eq('user_id', user.id)
            .eq('date', dateStr)

        if (error) {
            console.error('deleteDay error:', error)
            return
        }
        setData(prev => {
            const copy = { ...prev }
            delete copy[dateStr]
            return copy
        })
        },
        [user]
    )

    const getDay = useCallback((dateStr: string) => data[dateStr], [data])

    return {
        data,
        saveDay,
        getDay,
        deleteDay,
        startDate,
        setStartDate,
        loadMonth,
    }
}
