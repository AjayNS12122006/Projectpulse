import { Link } from "react-router-dom";
import {
  Compass, Users, TrendingUp, Rocket, Heart, MessageCircle, ArrowRight, Star,
} from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

const steps = [
  { n: "01", title: "Create your profile", text: "Add your skills, college, and links." },
  { n: "02", title: "Publish a project", text: "Share what you are building with the community." },
  { n: "03", title: "Find your team", text: "Connect with people who have the skills you need." },
  { n: "04", title: "Ship together", text: "Post updates, collect feedback, and grow." },
];

const features = [
  { icon: Compass, title: "Discover Projects", text: "Browse student and developer projects by category, tech, and status." },
  { icon: Users, title: "Find Teammates", text: "Search by skill and invite the right people to your project." },
  { icon: TrendingUp, title: "Share Progress", text: "Publish updates with a progress timeline your followers can track." },
  { icon: Rocket, title: "Build Together", text: "Request to join projects, suggest features, and collaborate." },
];

const featured = [
  { name: "AI Interview Practice System", by: "Ajay N.S.", tags: ["React", "Node.js", "Python"], likes: 124, comments: 23, color: "from-indigo-500 to-violet-500" },
  { name: "Safety Walk", by: "Priya R.", tags: ["Flutter", "Firebase"], likes: 98, comments: 15, color: "from-emerald-500 to-teal-500" },
  { name: "DataLens", by: "Rahul K.", tags: ["Python", "Pandas", "D3"], likes: 76, comments: 11, color: "from-orange-500 to-rose-500" },
];

export default function Landing() {
  return (
    <div className="bg-white">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-white to-white" />
        <div className="mx-auto max-w-4xl px-4 pb-24 pt-20 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700">
            <Star size={14} /> Made for students and developers
          </span>
          <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-slate-900 md:text-7xl">
            Build. Share.{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Collaborate.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            ProjectPulse helps students and developers discover projects, find
            teammates, share progress, and build together.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/register" className="btn-primary !px-7 !py-3 !text-base">
              Start Building <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary !px-7 !py-3 !text-base">
              Explore Projects
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight">How ProjectPulse works</h2>
          <p className="mt-3 text-slate-600">From idea to shipped project in four steps.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n} className="card p-6">
              <span className="text-sm font-bold text-indigo-600">{s.n}</span>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Everything you need to build together</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card p-6 transition hover:-translate-y-1 hover:shadow-md">
                <div className="mb-4 inline-flex rounded-lg bg-indigo-50 p-3 text-indigo-600">
                  <Icon size={22} />
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section id="featured" className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight">Featured projects</h2>
          <p className="mt-3 text-slate-600">A preview of what the community is building.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {featured.map((p) => (
            <div key={p.name} className="card overflow-hidden transition hover:-translate-y-1 hover:shadow-md">
              <div className={`h-40 bg-gradient-to-br ${p.color}`} />
              <div className="p-5">
                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-sm text-slate-500">by {p.by}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{t}</span>
                  ))}
                </div>
                <div className="mt-4 flex gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1"><Heart size={15} /> {p.likes}</span>
                  <span className="flex items-center gap-1"><MessageCircle size={15} /> {p.comments}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20">
        <div className="mx-auto max-w-5xl rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 px-6 py-16 text-center text-white">
          <h2 className="text-3xl font-bold md:text-4xl">Ready to build something great?</h2>
          <p className="mx-auto mt-3 max-w-xl text-indigo-100">
            Join ProjectPulse and turn your ideas into projects people want to be part of.
          </p>
          <Link to="/register" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-7 py-3 font-semibold text-indigo-700 hover:bg-indigo-50">
            Create free account <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}