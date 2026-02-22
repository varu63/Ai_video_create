import { useState } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronRight,
  Upload,
  Zap,
  Video,
  MinusIcon,
  PlusIcon,
} from "lucide-react";
import {PricingTable} from "@clerk/clerk-react";


/* -------------------------------
   Section Title Component
-------------------------------- */
function SectionTitle({ title, description }) {
  return (
    <div className="text-center max-w-2xl">
      <h2 className="text-3xl font-bold">{title}</h2>
      <p className="mt-3 text-gray-600">{description}</p>
    </div>
  );
}

/* ===============================
   HOME PAGE
================================ */
export default function Home() {
  return (
    <main className="space-y-32">

      <HeroSection />

      <HowItWorksSection />

      <PricingSection />

      <FaqSection />

      <CallToActionSection />

    </main>
  );
}

/* ===============================
   HERO
================================ */
function HeroSection() {
  const features = [
    "No credit card required",
    "Create in seconds",
    "Setup in 10 minutes",
  ];

  return (
    <section className="flex flex-col items-center px-4 md:px-16 lg:px-24">

      <a
        href="#"
        className="mt-32 flex items-center gap-2 rounded-full border bg-gray-50 px-3 py-1 text-sm font-medium hover:bg-gray-100"
      >
        <span>Sign up and create viral content with AI</span>
        <ChevronRight className="size-4" />
      </a>

      <h1 className="mt-6 max-w-3xl text-center text-4xl md:text-6xl font-bold bg-gradient-to-r from-black to-gray-500 bg-clip-text text-transparent">
        Create Viral Content With AI in Seconds
      </h1>

      <p className="mt-4 max-w-xl text-center text-gray-700">
        Upload product images and model photos. Our AI creates professional
        lifestyle images and short-form videos optimized for ads and Reels.
      </p>

      <a
        href="/"
        className="mt-8 flex items-center gap-2 rounded-full bg-gray-900 px-8 py-2.5 text-white hover:opacity-90"
      >
        Get Started — It’s Free
        <ArrowRightIcon className="size-5" />
      </a>

      <div className="mt-12 flex flex-wrap justify-center gap-6 text-gray-600">
        {features.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <CheckIcon className="size-5" />
            {item}
          </div>
        ))}
      </div>

    </section>
  );
}

/* ===============================
   HOW IT WORKS
================================ */
function HowItWorksSection() {
  const steps = [
    {
      title: "Smart Upload",
      desc: "Upload your assets. We auto-optimize size and format.",
      icon: Upload,
    },
    {
      title: "Instant Generation",
      desc: "AI models generate results in seconds.",
      icon: Zap,
    },
    {
      title: "Video Synthesis",
      desc: "Turn images into short-form social videos.",
      icon: Video,
    },
  ];

  return (
    <section className="flex flex-col items-center">

      <SectionTitle
        title="Built for Modern Brands"
        description="Generate professional images and videos instantly."
      />

      <div className="mt-20 flex flex-wrap justify-center gap-10">

        {steps.map((item, i) => (
          <div
            key={i}
            className="rounded-xl bg-gray-200/80 p-0.5 hover:-translate-y-1 transition"
          >
            <div className="relative max-w-80 rounded-xl bg-white p-6 pb-10 text-center">

              <div className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-full bg-gray-800 p-3">
                <item.icon className="size-6 text-white" />
              </div>

              <h3 className="mt-10 font-medium">{item.title}</h3>

              <p className="mt-4 text-gray-500">{item.desc}</p>

            </div>
          </div>
        ))}

      </div>

    </section>
  );
}

/* ===============================
   PRICING
================================ */
function PricingSection() {
 

  return (
    <section id="pricing" className="flex flex-col items-center">

      <SectionTitle
        title="Pricing Plans"
        description="Choose a plan that fits your needs."
      />
      <div className="flex flex-wrap items-centers justify-center gap-8 mt-12 w-full max-w-6xl">
          <PricingTable/>

        </div>

    </section>
  );
}

/* ===============================
   FAQ
================================ */
function FaqSection() {
  const [open, setOpen] = useState(null);

  const faqs = [
    {
      q: "How does AI generation work?",
      a: "We use diffusion models trained on millions of images.",
    },
    {
      q: "Do I own my content?",
      a: "Yes. You get full commercial rights.",
    },
    {
      q: "Can I cancel anytime?",
      a: "Yes. Cancel from your dashboard.",
    },
    {
      q: "What formats are supported?",
      a: "JPG, PNG, WEBP. Output: PNG and MP4.",
    },
  ];

  return (
    <section className="flex flex-col items-center">

      <SectionTitle
        title="FAQs"
        description="Frequently asked questions."
      />

      <div className="mt-12 w-full max-w-xl">

        {faqs.map((item, i) => (
          <div key={i} className="border-b">

            <div
              onClick={() => setOpen(open === i ? null : i)}
              className="flex cursor-pointer justify-between py-4 font-medium"
            >
              {item.q}

              {open === i ? (
                <MinusIcon className="size-5" />
              ) : (
                <PlusIcon className="size-5" />
              )}
            </div>

            {open === i && (
              <p className="pb-4 text-sm text-gray-500">
                {item.a}
              </p>
            )}

          </div>
        ))}

      </div>

    </section>
  );
}
/* ===============================
   CALL TO ACTION
================================ */
function CallToActionSection() {
  return (
    <section className="flex flex-col items-center justify-center py-24 bg-gray-50">

      <SectionTitle
        title="Ready to Transform Your Content?"
        description="Join thousands of brands creating viral UGC with AI. No credit card required."
      />

      <a
        href="/signup"
        className="mt-6 flex items-center gap-2 rounded-full bg-gray-900 px-8 py-3 font-medium text-white hover:opacity-90"
      >
        Start Creating Now
        <ArrowRightIcon className="size-5" />
      </a>

    </section>
  );
}
