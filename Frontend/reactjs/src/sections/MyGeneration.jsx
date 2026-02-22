import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

export default function MyGeneration() {
  const [generations, setGenerations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyGenerations = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/projects`);
      const data = await res.json();
      setGenerations(data);
    } catch (error) {
      console.error("Error fetching generations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyGenerations();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="size-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen text-black p-6 md:p-12 my-28">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <h1 className="text-3xl md:text-4xl font-semibold mb-4">
            My Generations
          </h1>
          <p className="text-gray-400">
            View and manage your AI-generated content
          </p>
        </header>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
          {generations.map((gen) => (
            <ProjectCard
              key={gen.id}
              gen={gen}
              setGenerations={setGenerations}
            />
          ))}
        </div>
      </div>
    </div>
  );
}