import { useState, useMemo } from "react"
import { Card } from "@/components/ui/card"
import { DailyData } from "@/types/fitness"
import {LineChart,PieChart,Cell,Pie,Line,BarChart,Bar,XAxis,YAxis,CartesianGrid,Tooltip,ResponsiveContainer,Legend,} from "recharts"

interface FitnessChartsProps {
  data: Record<string, DailyData>
  currentMonth: Date
}

export function FitnessCharts({ data, currentMonth }: FitnessChartsProps) {
  const [showAnnual, setShowAnnual] = useState(false)

  // --- Données mensuelles ---
  const getMonthData = () => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const monthData: any[] = []

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
      const dayData = data[dateStr]

      monthData.push({
        date: day,
        steps: dayData?.steps || 0,
        protein: dayData?.protein || 0,
        workout: dayData && (Array.isArray(dayData.workoutType) ? !dayData.workoutType.includes("rest") : dayData.workoutType !== "rest") ? 1 : 0,
      })
    }

    return monthData
  }

  const monthData = getMonthData()

  // --- Données poids ---
  const getWeightData = () => {
    const weightData: any[] = []

    Object.entries(data)
      .filter(([_, dayData]) => dayData.weight !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([dateStr, dayData]) => {
        const date = new Date(dateStr)
        weightData.push({
          date: `${date.getDate()}/${date.getMonth() + 1}`,
          weight: dayData.weight,
        })
      })

    return weightData
  }

  const weightData = getWeightData()

  // --- Données mensuelles activités (UNIQUEMENT le mois affiché) ---
  const monthlyActivityData = useMemo(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    
    // Filtrer uniquement les données du mois courant
    const monthlyData = Object.entries(data)
      .filter(([dateStr]) => {
        const date = new Date(dateStr)
        return date.getFullYear() === year && date.getMonth() === month
      })
      .map(([_, dayData]) => dayData)

    return [
      { name: "Gym", value: monthlyData.filter((d) => Array.isArray(d.workoutType) ? d.workoutType.includes("gym") : d.workoutType === "gym").length },
      { name: "Cardio", value: monthlyData.filter((d) => Array.isArray(d.workoutType) ? d.workoutType.includes("cardio") : d.workoutType === "cardio").length },
      { name: "Repos", value: monthlyData.filter((d) => Array.isArray(d.workoutType) ? d.workoutType.includes("rest") : d.workoutType === "rest").length },
    ]
  }, [data, currentMonth])

  // --- Données annuelles (TOUTES les données) ---
// --- Données annuelles ÉVOLUTIVES (depuis le début jusqu'au mois actuel) ---
const annualActivityData = useMemo(() => {
  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  
  // Filtrer toutes les données depuis le début de l'année jusqu'au mois actuel inclus
  const yearToDateData = Object.entries(data)
    .filter(([dateStr]) => {
      const date = new Date(dateStr)
      const entryYear = date.getFullYear()
      const entryMonth = date.getMonth()
      
      // Garder si année inférieure OU (même année ET mois <= mois actuel)
      return entryYear < year || (entryYear === year && entryMonth <= month)
    })
    .map(([_, dayData]) => dayData)
  
  return [
    { name: "Gym", value: yearToDateData.filter((d) => Array.isArray(d.workoutType) ? d.workoutType.includes("gym") : d.workoutType === "gym").length },
    { name: "Cardio", value: yearToDateData.filter((d) => Array.isArray(d.workoutType) ? d.workoutType.includes("cardio") : d.workoutType === "cardio").length },
    { name: "Repos", value: yearToDateData.filter((d) => Array.isArray(d.workoutType) ? d.workoutType.includes("rest") : d.workoutType === "rest").length },
  ]
}, [data, currentMonth])

  const annualSummaryData = useMemo(() => {
    const allYearData = Object.values(data)
    
    return [
      {
        name: "Activité",
        value: allYearData.filter((d) =>
          Array.isArray(d.workoutType)
            ? d.workoutType.includes("gym") || d.workoutType.includes("cardio")
            : d.workoutType === "gym" || d.workoutType === "cardio"
        ).length,
      },
      {
        name: "Repos",
        value: allYearData.filter((d) =>
          Array.isArray(d.workoutType)
            ? d.workoutType.includes("rest")
            : d.workoutType === "rest"
        ).length,
      },
    ]
  }, [data])

  return (
    <div className="space-y-6">
      {/* === Évolution du poids === */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Évolution du poids (dimanches)</h3>
        {weightData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weightData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="date" className="text-xs" />
              <YAxis className="text-xs" domain={["dataMin - 2", "dataMax + 2"]} />
              <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
              <Legend />
              <Line type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2} name="Poids (kg)" dot={{ fill: "hsl(var(--primary))", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            Pesez-vous les dimanches pour voir l'évolution
          </div>
        )}
      </Card>

      {/* === Nombre de pas === */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Nombre de pas par jour</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
            <Legend />
            <Bar dataKey="steps" fill="hsl(var(--success))" name="Pas" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* === Répartition Mensuelle === */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Répartition des activités (Mois)</h3>
        <div className="flex flex-col md:flex-row items-center justify-around gap-12 w-full">
          {/* Camembert Gym/Cardio/Repos */}
          <div className="flex-1 flex flex-col items-center mt-6 md:mt-0">
            <ResponsiveContainer width={300} height={300}>
              <PieChart>
                <Pie data={monthlyActivityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120}>
                  {monthlyActivityData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={["#22c55e", "#3b82f6", "#FF5733"][index]} />
                  ))}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
            <table className="w-full text-sm border-collapse mt-4">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-1 px-2">Activité</th>
                  <th className="text-right py-1 px-2">Nombre</th>
                  <th className="text-right py-1 px-2">%</th>
                </tr>
              </thead>
              <tbody>
                {monthlyActivityData.map((item, index) => {
                  const total = monthlyActivityData.reduce((sum, i) => sum + i.value, 0)
                  const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0
                  return (
                    <tr key={index} className="border-b last:border-0">
                      <td className="flex items-center gap-2 py-1 px-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: ["#22c55e", "#3b82f6", "#FF5733"][index] }} />
                        {item.name}
                      </td>
                      <td className="text-right py-1 px-2">{item.value}</td>
                      <td className="text-right py-1 px-2">{percent}%</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Camembert Activité vs Repos */}
          <div className="flex-[0.5] flex flex-col items-center mt-6 md:mt-12">
            <ResponsiveContainer width={220} height={220}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Activité", value: monthlyActivityData[0].value + monthlyActivityData[1].value },
                    { name: "Repos", value: monthlyActivityData[2].value },
                  ]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                >
                  <Cell fill="#22c55e" />
                  <Cell fill="#FF5733" />
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
            <table className="w-[90%] text-sm border-collapse mt-4">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-1 px-1">Catégorie</th>
                  <th className="text-right py-1 px-1">Nombre</th>
                  <th className="text-right py-1 px-1">%</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Activité", value: monthlyActivityData[0].value + monthlyActivityData[1].value, color: "#22c55e" },
                  { name: "Repos", value: monthlyActivityData[2].value, color: "#FF5733" },
                ].map((item, index, arr) => {
                  const total = arr.reduce((sum, i) => sum + i.value, 0)
                  const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0
                  return (
                    <tr key={index} className="border-b last:border-0">
                      <td className="flex items-center gap-2 py-1 px-1">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        {item.name}
                      </td>
                      <td className="text-right py-1 px-1">{item.value}</td>
                      <td className="text-right py-1 px-1">{percent}%</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* === Bouton Vue annuelle === */}
        <div className="flex justify-center mt-6">
          <button
            onClick={() => setShowAnnual(!showAnnual)}
            className="px-3 py-2 rounded bg-gray-800 text-white text-sm hover:bg-gray-700 transition-colors"
          >
            {showAnnual ? "Masquer Résumé Annuel" : "Voir Résumé Annuel"}
          </button>
        </div>

        {/* === Répartition Annuelle === */}
        {showAnnual && (
          <div className="flex flex-col md:flex-row items-center justify-around gap-12 w-full mt-8">
            {/* Camembert annuel Gym/Cardio/Repos */}
            <div className="flex-1 flex flex-col items-center mt-6 md:mt-0">
              <ResponsiveContainer width={300} height={300}>
                <PieChart>
                  <Pie data={annualActivityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120}>
                    {annualActivityData.map((_, index) => (
                      <Cell key={`annual-cell-${index}`} fill={["#22c55e", "#3b82f6", "#FF5733"][index]} />
                    ))}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
              <table className="w-full text-sm border-collapse mt-4">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-1 px-2">Activité</th>
                    <th className="text-right py-1 px-2">Nombre</th>
                    <th className="text-right py-1 px-2">%</th>
                  </tr>
                </thead>
                <tbody>
                  {annualActivityData.map((item, index) => {
                    const total = annualActivityData.reduce((sum, i) => sum + i.value, 0)
                    const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0
                    return (
                      <tr key={index} className="border-b last:border-0">
                        <td className="flex items-center gap-2 py-1 px-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: ["#22c55e", "#3b82f6", "#FF5733"][index] }} />
                          {item.name}
                        </td>
                        <td className="text-right py-1 px-2">{item.value}</td>
                        <td className="text-right py-1 px-2">{percent}%</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Camembert annuel Activité vs Repos */}
            <div className="flex-[0.5] flex flex-col items-center mt-6 md:mt-12">
              <ResponsiveContainer width={220} height={220}>
                <PieChart>
                  <Pie
                    data={annualSummaryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                  >
                    <Cell fill="#22c55e" />
                    <Cell fill="#FF5733" />
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
              <table className="w-[90%] text-sm border-collapse mt-4">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-1 px-1">Catégorie</th>
                    <th className="text-right py-1 px-1">Nombre</th>
                    <th className="text-right py-1 px-1">%</th>
                  </tr>
                </thead>
                <tbody>
                  {annualSummaryData.map((item, index, arr) => {
                    const total = arr.reduce((sum, i) => sum + i.value, 0)
                    const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0
                    return (
                      <tr key={index} className="border-b last:border-0">
                        <td className="flex items-center gap-2 py-1 px-1">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.name === "Activité" ? "#22c55e" : "#FF5733" }} />
                          {item.name}
                        </td>
                        <td className="text-right py-1 px-1">{item.value}</td>
                        <td className="text-right py-1 px-1">{percent}%</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}