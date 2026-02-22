import { Heart, Download, Share2 } from "lucide-react";

const posts = [
  {
    id: 1,
    name: "Travel Bag",
    user: "john_doe",
    image: "/images/bag.jpg",
  },
  {
    id: 2,
    name: "Amazing Portrait",
    user: "alex_vision",
    image: "/images/man.jpg",
  },
  {
    id: 3,
    name: "Divine Edit",
    user: "ai_creator",
    image: "/images/god.jpg",
  },
  {
    id: 4,
    name: "Street Fashion",
    user: "style_girl",
    image: "/images/girl.jpg",
  },
  {
    id: 5,
    name: "Minimal Product",
    user: "design_lab",
    image: "/images/watch.jpg",
  },
];

export default function Community() {
  return (
    <div className="min-h-screen w-full  text-black pt-28 pb-20 px-6">

      {/* Container */}
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold mb-3">Community</h1>

          <p className="text-gray-400 max-w-xl mx-auto">
            Explore stunning AI-generated content created by our community.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

          {posts.map((post) => (
            <div
              key={post.id}
              className="group relative overflow-hidden rounded-xl bg-gray-900/60 border border-gray-800 backdrop-blur hover:-translate-y-1 transition-all duration-300"
            >

              {/* Image */}
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={post.image}
                  alt={post.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                />
              </div>

              {/* Overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition" />

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">

                <h3 className="font-semibold text-lg">
                  {post.name}
                </h3>

                <p className="text-sm text-gray-400 mb-3">
                  @{post.user}
                </p>

                

              </div>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}

