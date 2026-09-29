import Logo from "./Logo.jsx";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 md:flex-row">
        <Logo />
        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} ProjectPulse. Built for students and developers.
        </p>
      </div>
    </footer>
  );
}