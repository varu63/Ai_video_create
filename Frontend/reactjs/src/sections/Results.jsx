import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../configs/axios"; // Your axios instance
import toast from "react-hot-toast";

const Results = () => {
  const { projectId } = useParams(); // Grabs ID from /result/:projectId
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { data } = await api.get(`/api/project/${projectId}`);
        setProject(data);
      } catch (error) {
        toast.error("Failed to load project");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (projectId) fetchProject();
  }, [projectId]);

  const handleDownload = async () => {
    if (!project?.generatedImage) return;
    try {
      const response = await fetch(project.generatedImage);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `generation-${projectId}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error("Download failed");
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!project) return <div className="min-h-screen flex items-center justify-center">Project not found.</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="flex justify-between items-center max-w-6xl mx-auto mb-6">
        <h1 className="text-2xl font-bold">{project.name || "Generation Result"}</h1>
        <button
          onClick={() => navigate("/generate")}
          className="bg-black text-white px-5 py-2 rounded-lg hover:opacity-80 transition"
        >
          New Generation
        </button>
      </div>

      <div className="flex flex-col items-center">
        <div className="bg-white shadow-lg rounded-2xl p-4 max-w-3xl w-full">
            {/* Check if image is still generating */}
            {project.isGenerating ? (
                <div className="aspect-square flex flex-col items-center justify-center bg-gray-50 rounded-xl">
                    <p className="animate-pulse text-purple-600 font-medium">AI is still cooking...</p>
                    <p className="text-sm text-gray-400">Please refresh in a few seconds</p>
                </div>
            ) : (
                <img
                    src={project.generatedImage}
                    alt="Generated Result"
                    className="w-full h-auto rounded-xl"
                />
            )}
        </div>

        {!project.isGenerating && (
            <button
              onClick={handleDownload}
              className="mt-6 bg-purple-600 text-white px-8 py-3 rounded-xl hover:bg-purple-700 transition font-semibold"
            >
              Download Image
            </button>
        )}
      </div>
    </div>
  );
};

export default Results;