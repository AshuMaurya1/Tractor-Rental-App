import { Link } from "react-router-dom";
import { Tractor, PhoneCall, Mail, MapPin, ShieldCheck } from "lucide-react";
import { useAppContext } from "../context/AppContext";

const Footer = () => {
  const { language = "en", user } = useAppContext();

  const handleFooterLinkClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const role = String(user?.role || "").toLowerCase();
  const isOwner = role === "owner";
  const isAdmin = role === "admin";
  const isSuperAdmin = role === "superadmin";

  return (
    <footer className="border-t border-[#DCE2DC] bg-[#26332B] text-stone-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" onClick={handleFooterLinkClick} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#245B36] text-white">
                <Tractor className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">KrishiRent</span>
            </Link>

            <p className="text-xs leading-relaxed text-stone-300">
              {language === "hi"
                ? "भारतीय किसानों और उपकरण मालिकों के लिए एक सरल, भरोसेमंद और पारदर्शी कृषि मशीनरी किराया मंच।"
                : "A practical, transparent agricultural equipment rental marketplace connecting farmers and local equipment owners."}
            </p>

            <div className="flex items-center gap-2 text-xs text-[#E8F1E5]">
              <ShieldCheck className="h-4 w-4 text-[#D6A63C] shrink-0" />
              <span>{language === "hi" ? "सत्यापित मालिक और स्पष्ट किराया दरें" : "Verified Owners & Clear Rental Rates"}</span>
            </div>
          </div>

          {/* Marketplace Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {language === "hi" ? "बाज़ार एवं जानकारी" : "Marketplace"}
            </h4>
            <ul className="space-y-2 text-xs text-stone-300">
              <li>
                <Link to="/tractor" onClick={handleFooterLinkClick} className="hover:text-white transition">
                  {language === "hi" ? "सभी कृषि उपकरण" : "Explore Equipment"}
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-white transition">
                  {language === "hi" ? "किराया प्रक्रिया" : "How Renting Works"}
                </a>
              </li>
              <li>
                <Link to="/about" onClick={handleFooterLinkClick} className="hover:text-white transition">
                  {language === "hi" ? "हमारे बारे में" : "About Us"}
                </Link>
              </li>
              <li>
                <Link to="/help" onClick={handleFooterLinkClick} className="hover:text-white transition">
                  {language === "hi" ? "सहायता एवं प्रश्न" : "Help & Support"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {language === "hi" ? "खाता एवं डैशबोर्ड" : "Account & Portals"}
            </h4>
            <ul className="space-y-2 text-xs text-stone-300">
              {isSuperAdmin ? (
                <>
                  <li>
                    <Link to="/superadmin/dashboard" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      SuperAdmin Console
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin/dashboard" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      Admin Dashboard
                    </Link>
                  </li>
                </>
              ) : isAdmin ? (
                <li>
                  <Link to="/admin/dashboard" onClick={handleFooterLinkClick} className="hover:text-white transition">
                    Admin Dashboard
                  </Link>
                </li>
              ) : isOwner ? (
                <>
                  <li>
                    <Link to="/owner/dashboard" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      {language === "hi" ? "मालिक डैशबोर्ड" : "Owner Dashboard"}
                    </Link>
                  </li>
                  <li>
                    <Link to="/owner/add-tractor" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      {language === "hi" ? "उपकरण जोड़ें" : "Add Equipment"}
                    </Link>
                  </li>
                  <li>
                    <Link to="/owner/manage-tractor" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      {language === "hi" ? "मेरे उपकरण" : "My Equipment"}
                    </Link>
                  </li>
                </>
              ) : user ? (
                <>
                  <li>
                    <Link to="/farmer/dashboard" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      {language === "hi" ? "किसान डैशबोर्ड" : "Farmer Dashboard"}
                    </Link>
                  </li>
                  <li>
                    <Link to="/mybooking" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      {language === "hi" ? "मेरी बुकिंग" : "My Bookings"}
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      {language === "hi" ? "लॉग इन" : "Sign In"}
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      {language === "hi" ? "नया खाता बनाएं" : "Register Account"}
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup?role=owner" onClick={handleFooterLinkClick} className="hover:text-white transition">
                      {language === "hi" ? "उपकरण मालिक के रूप में जुड़ें" : "List Your Equipment"}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {language === "hi" ? "किसान सहायता केंद्र" : "Farmer Support"}
            </h4>
            <div className="space-y-2.5 text-xs text-stone-300">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#D6A63C] shrink-0 mt-0.5" />
                <span>
                  {language === "hi"
                    ? "भारत के प्रमुख कृषि जिलों में सेवा उपलब्ध"
                    : "Serving agricultural districts across India"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-[#D6A63C] shrink-0" />
                <span>1800-889-3276 (Mon–Sat, 7 AM – 8 PM)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#D6A63C] shrink-0" />
                <span>support@tractorental.in</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <p>© {new Date().getFullYear()} KrishiRent. {language === "hi" ? "सर्वाधिकार सुरक्षित।" : "All rights reserved."}</p>
          <div className="flex items-center gap-4">
            <Link to="/help" onClick={handleFooterLinkClick} className="hover:text-white transition">
              {language === "hi" ? "सहायता एवं नीतियां" : "Help & Rental Policies"}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
