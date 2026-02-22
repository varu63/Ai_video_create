import { Trash2 } from "lucide-react";

export default function ProjectCard({ gen, setGenerations }) {
  const handleDelete = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/projects/${gen.id}`,
        { method: "DELETE" }
      );

      if (!res.ok) throw new Error("Delete failed");

      setGenerations((prev) =>
        prev.filter((item) => item.id !== gen.id)
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-xl overflow-hidden hover:shadow-lg transition mb-6 break-inside-avoid">

      {/* IMAGE */}
      {gen.imageUrl && (
        <img
          src={gen.imageUrl}
          alt={gen.title}
          className="w-full h-48 object-cover"
        />
      )}

      <div className="p-4">
        <h2 className="text-lg font-semibold mb-2">
          {gen.title}
        </h2>

        <p className="text-sm text-gray-600 mb-4 line-clamp-3">
          {gen.description}
        </p>

        <div className="flex items-center justify-between text-xs text-gray-400">
          {/* CREATED TIME */}
          <span>
            {new Date(gen.createdAt).toLocaleString()}
          </span>

          <button
            onClick={handleDelete}
            className="text-red-500 hover:text-red-700 transition"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}