import { Star } from 'lucide-react';

import { useAppContext } from '../context/AppContext';
import { assets } from '../assets/assets';

const Testimonial = () => {
  const { language = 'en' } = useAppContext();

  const testimonials = [
    {
      name: "Rameshwar Yadav",
      location: "Sonbhadra, Uttar Pradesh",
      role: language === 'hi' ? "à¤—à¥‡à¤¹à¥‚à¤‚ à¤µ à¤§à¤¾à¤¨ à¤•à¤¿à¤¸à¤¾à¤¨ (18 à¤à¤•à¤¡à¤¼)" : "Wheat & Paddy Farmer (18 Acres)",
      image: assets.user1,
      rating: 5,
      review: language === 'hi'
        ? "à¤¹à¤®à¤¨à¥‡ 18 à¤à¤•à¤¡à¤¼ à¤–à¥‡à¤¤ à¤•à¥€ à¤œà¥à¤¤à¤¾à¤ˆ à¤•à¥‡ à¤²à¤¿à¤ à¤®à¤¹à¤¿à¤‚à¤¦à¥à¤°à¤¾ à¤…à¤°à¥à¤œà¥à¤¨ 585 à¤•à¤¿à¤°à¤¾à¤ à¤ªà¤° à¤²à¤¿à¤¯à¤¾ à¤¥à¤¾à¥¤ à¤Ÿà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤° à¤¸à¤®à¤¯ à¤ªà¤° à¤¸à¥€à¤§à¥‡ à¤–à¥‡à¤¤ à¤¤à¤• à¤ªà¤¹à¥à¤‚à¤šà¤¾à¥¤ à¤­à¤¾à¤°à¤¤à¥€à¤¯ à¤°à¥à¤ªà¤¯à¥‹à¤‚ à¤®à¥‡à¤‚ à¤ªà¤¾à¤°à¤¦à¤°à¥à¤¶à¥€ à¤¦à¤°à¥‡à¤‚ à¤”à¤° à¤¬à¤¿à¤¨à¤¾ à¤•à¤¿à¤¸à¥€ à¤…à¤—à¥à¤°à¤¿à¤® à¤…à¤®à¤¾à¤¨à¤¤ à¤•à¥‡ à¤•à¤¾à¤® à¤¹à¥à¤†à¥¤"
        : "Rented a Mahindra Arjun 585 for our 18-acre field plowing. The machinery arrived directly at our farm on time. Transparent pricing in Indian Rupees with zero deposit hassle."
    },
    {
      name: "Balwant Singh",
      location: "Gorakhpur, Uttar Pradesh",
      role: language === 'hi' ? "à¤«à¥à¤²à¥€à¤Ÿ à¤®à¤¾à¤²à¤¿à¤• (3 à¤Ÿà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤°)" : "Custom Hiring Fleet Owner (3 Tractors)",
      image: assets.user2,
      rating: 5,
      review: language === 'hi'
        ? "à¤¹à¤®à¤¾à¤°à¥‡ à¤¸à¥à¤µà¤°à¤¾à¤œ à¤”à¤° à¤œà¥‰à¤¨ à¤¡à¥€à¤° à¤Ÿà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤° à¤–à¤¾à¤²à¥€ à¤¸à¤®à¤¯ à¤®à¥‡à¤‚ à¤•à¤¿à¤°à¤¾à¤ à¤ªà¤° à¤¦à¥‡à¤•à¤° à¤¹à¤®à¥‡à¤‚ à¤¹à¤° à¤¸à¥€à¤œà¤¨ à¤®à¥‡à¤‚ â‚¹65,000 à¤•à¥€ à¤…à¤¤à¤¿à¤°à¤¿à¤•à¥à¤¤ à¤†à¤®à¤¦à¤¨à¥€ à¤¹à¥‹à¤¤à¥€ à¤¹à¥ˆà¥¤ à¤­à¥à¤—à¤¤à¤¾à¤¨ à¤¸à¥€à¤§à¥‡ à¤¬à¥ˆà¤‚à¤• à¤–à¤¾à¤¤à¥‡ à¤®à¥‡à¤‚ à¤†à¤¤à¤¾ à¤¹à¥ˆà¥¤"
        : "Listing our Swaraj and John Deere machinery during idle weeks generates over â‚¹65,000 extra income every harvest season. Payouts are credited directly to our bank account."
    },
    {
      name: "Suresh Maurya",
      location: "Varanasi, Uttar Pradesh",
      role: language === 'hi' ? "à¤¸à¤¬à¥à¤œà¥€ à¤µ à¤¨à¤•à¤¦à¥€ à¤«à¤¸à¤² à¤‰à¤¤à¥à¤ªà¤¾à¤¦à¤•" : "Cash Crop & Vegetable Cultivator",
      image: assets.user3,
      rating: 5,
      review: language === 'hi'
        ? "à¤®à¥‹à¤¬à¤¾à¤‡à¤² à¤¸à¥‡ à¤¬à¥à¤•à¤¿à¤‚à¤— à¤¬à¤¹à¥à¤¤ à¤†à¤¸à¤¾à¤¨ à¤°à¤¹à¥€à¥¤ à¤®à¥ˆà¤¸à¥€ à¤«à¤°à¥à¤—à¥à¤¯à¥‚à¤¸à¤¨ à¤Ÿà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤° à¤”à¤° à¤°à¥‹à¤Ÿà¤¾à¤µà¥‡à¤Ÿà¤° à¤•à¥€ à¤®à¤¦à¤¦ à¤¸à¥‡ à¤¹à¤®à¤¾à¤°à¥€ à¤œà¥à¤¤à¤¾à¤ˆ à¤•à¤¾ à¤•à¤¾à¤® à¤†à¤§à¥‡ à¤¸à¤®à¤¯ à¤®à¥‡à¤‚ à¤ªà¥‚à¤°à¤¾ à¤¹à¥‹ à¤—à¤¯à¤¾à¥¤"
        : "Booking via phone was seamless. The Massey Ferguson tractor with rotavator attachment helped us complete our pre-sowing plowing in half the usual time."
    }
  ];

  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 antialiased">
      
      {/* Header */}
      <div className="pb-4 border-b border-stone-200">
        <h2 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">
          {language === 'hi' ? 'à¤•à¤¿à¤¸à¤¾à¤¨ à¤µ à¤«à¥à¤²à¥€à¤Ÿ à¤®à¤¾à¤²à¤¿à¤•à¥‹à¤‚ à¤•à¥‡ à¤…à¤¨à¥à¤­à¤µ' : 'Verified Farmer & Fleet Owner Feedback'}
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          {language === 'hi'
            ? 'à¤œà¤¾à¤¨à¥‡à¤‚ à¤•à¤¿ à¤‰à¤¤à¥à¤¤à¤° à¤ªà¥à¤°à¤¦à¥‡à¤¶ à¤•à¥‡ à¤¸à¥ˆà¤•à¤¡à¤¼à¥‹à¤‚ à¤•à¤¿à¤¸à¤¾à¤¨ à¤”à¤° à¤«à¥à¤²à¥€à¤Ÿ à¤®à¤¾à¤²à¤¿à¤• TractorRental à¤ªà¤° à¤•à¥à¤¯à¥‹à¤‚ à¤­à¤°à¥‹à¤¸à¤¾ à¤•à¤°à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤'
            : 'Operational feedback from agricultural contractors and cultivators across Uttar Pradesh.'}
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
        {testimonials.map((testimonial, index) => (
          <div
            key={index}
            className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex flex-col justify-between"
          >
            <div>
              {/* Star Rating */}
              <div className="flex items-center gap-1 mb-3 text-amber-500">
                {Array(5).fill(0).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                ))}
              </div>

              <p className="text-xs text-stone-600 leading-relaxed italic">
                "{testimonial.review}"
              </p>
            </div>

            <div className="flex items-center gap-3 mt-5 pt-3 border-t border-stone-100">
              <img
                className="w-10 h-10 rounded-full object-cover border border-stone-200"
                src={testimonial.image}
                alt={testimonial.name}
              />
              <div>
                <p className="text-xs font-bold text-stone-900">{testimonial.name}</p>
                <p className="text-[11px] text-emerald-800 font-medium">{testimonial.role}</p>
                <p className="text-[10px] text-stone-400">{testimonial.location}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

    </section>
  );
};

export default Testimonial;
