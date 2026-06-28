import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-nl-border bg-nl-primary text-white">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-extrabold">Nirapod Lenden</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
              বাংলাদেশের সবচেয়ে নিরাপদ লেনদেন প্ল্যাটফর্ম। Escrow-protected payments for buyers and
              sellers across Bangladesh. No one cheats anyone — funds are held safely until delivery is confirmed.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50">Platform</h4>
            <ul className="mt-4 space-y-2 text-sm text-white/80">
              <li><Link to="/marketplace" className="hover:text-white">Marketplace</Link></li>
              <li><Link to="/register" className="hover:text-white">Become a Seller</Link></li>
              <li><Link to="/dashboard" className="hover:text-white">Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50">Payments</h4>
            <ul className="mt-4 space-y-2 text-sm text-white/80">
              <li>bKash</li>
              <li>Nagad</li>
              <li>Rocket</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-white/15 pt-6 text-sm text-white/60">
          © {new Date().getFullYear()} Nirapod Lenden. All transactions are escrow-protected.
        </div>
      </div>
    </footer>
  );
}
