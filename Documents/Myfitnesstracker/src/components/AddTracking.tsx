import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function AddTracking() {
  const [steps, setSteps] = useState<number>(0);
  const [workout, setWorkout] = useState<string>("");

  const handleSave = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.error("Pas connecté !");
      return;
    }

    const { error } = await supabase.from("fitness_data").insert([
      {
        user_id: user.id,
        date: new Date().toISOString().split("T")[0],
        steps,
        workout_type: workout,
      },
    ]);

    if (error) {
      console.error("Erreur insert:", error.message);
    } else {
      alert("Tracking enregistré !");
    }
  };

  return (
    <div>
      <input
        type="number"
        placeholder="Nombre de pas"
        value={steps}
        onChange={(e) => setSteps(Number(e.target.value))}
      />
      <input
        type="text"
        placeholder="Type d'entraînement"
        value={workout}
        onChange={(e) => setWorkout(e.target.value)}
      />
      <button onClick={handleSave}>Enregistrer</button>
    </div>
  );
}
