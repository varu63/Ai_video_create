import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useUser, useAuth } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import api from "../configs/axios";

export default function Generated() {

  const navigate = useNavigate();
  const { user } = useUser();
  const { getToken } = useAuth();

  const [isGenerating, setIsGenerating] = useState(false);
  const [productImage, setProductImage] = useState(null);
  const [modelImage, setModelImage] = useState(null);

  const [formDataState, setFormDataState] = useState({
    projectName: "",
    productName: "",
    description: "",
    prompt: "",
    aspectRatio: "1:1",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormDataState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAspectRatio = (ratio) => {
    setFormDataState((prev) => ({
      ...prev,
      aspectRatio: ratio,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Validations
    if (!user) return toast.error("Please login first");
    
    if (!productImage || !modelImage || !formDataState.projectName || !formDataState.productName) {
      return toast.error("All required fields must be filled");
    }

    try {
      setIsGenerating(true);
      const formData = new FormData();

      // 2. Append Images to the SAME key "images" 
      // This allows Multer's upload.array('images') to pick them up correctly
      formData.append("images", productImage); 
      formData.append("images", modelImage);

      // 3. Append Text Fields (Matching Backend req.body keys)
      formData.append("name", formDataState.projectName);
      formData.append("productName", formDataState.productName);
      formData.append("productDescription", formDataState.description);
      formData.append("userPrompt", formDataState.prompt);
      formData.append("aspectRatio", formDataState.aspectRatio);

      const token = await getToken();
      console.log("token" , token)
      
      const { data } = await api.post("/api/project/create", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          // Note: Do NOT set Content-Type here; Axios/Browser does it for FormData
        },
      });

      toast.success("Generation started!");
      navigate(`/result/${data.projectId}`);
    } catch (error) {
      console.error("Submission Error:", error.response?.data || error.message);
      const errorMessage = error.response?.data?.message || "Generation failed. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-10 bg-gray-50">
      <div className="w-full max-w-6xl">
        <div className="rounded-2xl p-8 shadow-2xl bg-white border border-gray-100">
          <header className="text-center mb-10">
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
              Create In-Context Image
            </h1>
            <p className="text-gray-500 mt-2">Combine your product and model using AI</p>
          </header>

          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-10">
            
            {/* LEFT SIDE: Image Uploads */}
            <div className="space-y-6">
              <UploadBox
                title="Product Image"
                subtitle="Clear shot of the item"
                onFileSelect={setProductImage}
              />
              <UploadBox
                title="Model Image"
                subtitle="Person in desired pose"
                onFileSelect={setModelImage}
              />
            </div>

            {/* RIGHT SIDE: Form Details */}
            <div className="space-y-5 bg-gray-50 p-6 rounded-xl border border-gray-200">
              <Input
                label="Project Name"
                name="projectName"
                placeholder="e.g., Summer Campaign 2024"
                value={formDataState.projectName}
                onChange={handleChange}
              />

              <Input
                label="Product Name"
                name="productName"
                placeholder="e.g., Leather Sneakers"
                value={formDataState.productName}
                onChange={handleChange}
              />

              <TextArea
                label="Product Description"
                name="description"
                placeholder="Describe the product details..."
                value={formDataState.description}
                onChange={handleChange}
              />

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Aspect Ratio</label>
                <div className="flex gap-3">
                  {["1:1", "9:16"].map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => handleAspectRatio(ratio)}
                      className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all border-2 ${
                        formDataState.aspectRatio === ratio
                          ? "bg-purple-600 border-purple-600 text-white shadow-md"
                          : "bg-white border-gray-300 text-gray-600 hover:border-purple-400"
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              <TextArea
                label="User Prompt (AI Instructions)"
                name="prompt"
                placeholder="e.g., Make the background a sunny beach with palm trees..."
                value={formDataState.prompt}
                onChange={handleChange}
              />

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-[0.98]"
              >
                {isGenerating ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Generating Magic...
                  </span>
                ) : (
                  "Generate Image (5 Credits)"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* Helper Components */

function UploadBox({ title, subtitle, onFileSelect }) {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onFileSelect(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div
      onClick={() => fileRef.current.click()}
      className="group relative border-2 border-dashed border-gray-300 rounded-2xl p-4 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-all min-h-[180px] flex flex-col items-center justify-center overflow-hidden"
    >
      {preview ? (
        <div className="absolute inset-0 w-full h-full">
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <p className="text-white font-semibold">Replace Image</p>
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          <div className="bg-purple-100 text-purple-600 p-3 rounded-full w-fit mx-auto mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <p className="font-bold text-gray-700">{title}</p>
          <p className="text-xs text-gray-500">{subtitle}</p>
        </div>
      )}
      <input type="file" ref={fileRef} onChange={handleChange} className="hidden" accept="image/*" />
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-semibold text-gray-700">{label}</label>
      <input
        {...props}
        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
      />
    </div>
  );
}

function TextArea({ label, ...props }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-semibold text-gray-700">{label}</label>
      <textarea
        {...props}
        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all resize-none"
      />
    </div>
  );
}