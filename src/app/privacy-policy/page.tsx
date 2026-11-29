import Link from "next/link";
import { ArrowLeft, ShieldCheck, Database, MessageCircle, UserRound } from "lucide-react";

const sections=[
 {title:"Information collected",body:"When you create an account or place an order, we may process your name, email address, mobile number, delivery address, selected items, order amount, payment preference and order status. You may also share additional information when contacting the store."},
 {title:"Account and password security",body:"Customer accounts use Supabase Auth for email-and-password sign-in. Your password is handled by the authentication provider and is not included in your order records. Never share your password, banking PIN, card details or account credentials with anyone."},
 {title:"How we use your information",body:"We use account and order details to provide sign-in, save and display your order history, confirm product availability, coordinate delivery, respond to support requests and maintain store records."},
 {title:"Service providers",body:"Supabase provides authentication and database infrastructure for account and order features. WhatsApp is used when you choose to contact the store or continue an order enquiry; WhatsApp processes that conversation under its own terms and privacy policy."},
 {title:"Storage and protection",body:"Order records are stored with access controls designed to let signed-in customers view only their own orders. Your cart and sign-in session may be retained in your browser so the website can remember your activity. No online system can guarantee absolute security, so please use a unique password and keep your device secure."},
 {title:"Retention and your choices",body:"We keep account and order information for as long as it is needed to operate the service, support orders and meet applicable record-keeping requirements. For questions or requests about information you have shared, contact the store using the details below."},
 {title:"Policy updates",body:"We may update this policy when website features or our information-handling practices change. The current version will be published on this page."},
];

export const metadata={title:"Privacy Policy",description:"How Rashid Mega Mart handles customer account, order and contact information."};

export default function PrivacyPolicyPage(){
 return <main className="min-h-screen bg-[#FAF7EF] px-4 py-8 pb-32 sm:px-6 sm:py-12 text-[#202124]">
  <article className="mx-auto max-w-3xl">
   <Link href="/more" className="inline-flex items-center gap-2 text-xs font-bold text-[#315F35]"><ArrowLeft size={15}/> Back to Help</Link>
   <div className="mt-6 overflow-hidden rounded-[28px] border border-[#E8DFD1] bg-white shadow-[0_18px_55px_rgba(48,37,31,0.06)]">
    <div className="bg-[linear-gradient(135deg,#315F35,#168447)] p-6 text-white sm:p-9">
     <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><ShieldCheck size={24}/></span>
     <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/70">Rashid Mega Mart · Customer information</p>
     <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Privacy Policy</h1>
     <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">A clear explanation of the information used for customer accounts, orders and support.</p>
    </div>
    <div className="p-5 sm:p-9">
     <div className="grid gap-3 sm:grid-cols-3">
      {[{icon:UserRound,title:"Account details"},{icon:Database,title:"Order records"},{icon:MessageCircle,title:"Customer support"}].map(({icon:Icon,title})=><div key={title} className="flex items-center gap-2 rounded-xl bg-[#F5F7F1] p-3 text-xs font-bold text-[#315F35]"><Icon size={17}/>{title}</div>)}
     </div>
     <div className="mt-7 space-y-6">{sections.map((section,index)=><section key={section.title} className="border-t border-[#EEE8DF] pt-5"><h2 className="text-sm font-extrabold text-[#30251F] sm:text-base">{index+1}. {section.title}</h2><p className="mt-2 text-sm leading-7 text-[#716B62]">{section.body}</p></section>)}</div>
     <div className="mt-8 rounded-2xl bg-[#FAF0C8]/70 p-5"><h2 className="text-sm font-extrabold text-[#30251F]">Privacy questions?</h2><p className="mt-1 text-xs leading-5 text-[#81796F]">Contact Rashid Mega Mart at +91 89625 31603.</p><a href="https://wa.me/918962531603" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#168447] px-4 text-xs font-extrabold text-white">Contact us on WhatsApp</a></div>
    </div>
   </div>
  </article>
 </main>;
}
