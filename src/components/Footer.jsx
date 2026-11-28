import { ArrowUpRight, Mail, MapPin, Phone, Repeat, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-[#2E274B] bg-[#19152B] text-white">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#7C3AED] text-white">
                <Repeat className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg font-extrabold tracking-tight text-white">
                  Rent <span className="text-violet-300">&amp;</span> Return
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Borrow First, Buy Later
                </p>
              </div>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              A trusted neighborhood peer-to-peer rental marketplace for cameras, power tools, outdoor kits, audio rigs, and everyday gear.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Deposit-Protected Local Rentals
            </div>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-300">
              Marketplace
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link to="/explore" className="hover:text-white">Explore Gear</Link></li>
              <li><Link to="/explore?category=cameras-photo" className="hover:text-white">Cameras &amp; Lenses</Link></li>
              <li><Link to="/explore?category=power-tools" className="hover:text-white">Power Tools</Link></li>
              <li><Link to="/explore?category=outdoor-camping" className="hover:text-white">Outdoor Kits</Link></li>
              <li><Link to="/list-item" className="inline-flex items-center gap-1 font-semibold text-violet-300 hover:text-white">List an Item <ArrowUpRight className="h-3.5 w-3.5" /></Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-300">
              Dashboards
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link to="/my-rentals" className="hover:text-white">Borrower Rentals</Link></li>
              <li><Link to="/my-listings" className="hover:text-white">Lender Listings</Link></li>
              <li><Link to="/returns" className="hover:text-white">Return Inspections</Link></li>
              <li><Link to="/wallet" className="hover:text-white">Wallet &amp; Payouts</Link></li>
              <li><Link to="/profile" className="hover:text-white">Profile &amp; ID Trust</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-300">
              Support &amp; HQ
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-violet-400" />
                support@rentandreturn.app
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-violet-400" />
                +1 (512) 555-0188
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-violet-400" />
                Austin, TX &bull; Peer Network
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Rent &amp; Return Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Escrow Deposit Guarantee</span>
            <span>Verified Community</span>
            <span>Terms &amp; Privacy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
