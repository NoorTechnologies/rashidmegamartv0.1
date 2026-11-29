import Link from "next/link";
import { ArrowLeft, FileText, ShoppingBag, ShieldCheck, Truck } from "lucide-react";

const sections=[
 {title:"Website use",body:"You may browse grocery kits, manage your cart, create a customer account and contact Rashid Mega Mart for shopping support. Use the website lawfully and provide accurate information."},
 {title:"Customer accounts",body:"Order placement and order history features require an email address and password account. Keep your password confidential and notify the store if you believe your account has been accessed without permission. Do not use another person's account."},
 {title:"Products, prices and availability",body:"Product images, descriptions, prices and availability are provided for general guidance and may change. Customised kits or extra items may require separate price confirmation. The final item list and amount are confirmed by the store."},
 {title:"Orders and store approval",body:"Submitting checkout details saves an order enquiry and opens WhatsApp so you can communicate with the store. It does not by itself mean that the store has accepted the order. An order becomes confirmed only after Rashid Mega Mart checks availability and confirms the details with you."},
 {title:"Payments",body:"Cash on Delivery and UPI on Delivery may be offered subject to confirmation by the store. The payment preference selected at checkout is not a payment receipt or guarantee that a method is available. Never share a UPI PIN, card PIN, banking password or OTP."},
 {title:"Delivery",body:"Free delivery is available up to 5 km. Delivery beyond that distance, delivery timing and any applicable charges depend on the address and store confirmation. Please review the Shipping & Delivery Policy before placing an order."},
 {title:"Cancellations, returns and refunds",body:"If you need to change or cancel an order, or report a damaged, incorrect or missing item, contact the store promptly. Requests are reviewed according to the product and order details; a request does not automatically guarantee a return or refund. See our Returns & Refunds Policy."},
 {title:"Changes to the website or terms",body:"We may update product listings, website features and these terms when required. The latest version of the terms will be available on this page."},
];

export const metadata={title:"Terms & Conditions",description:"Terms for customer accounts, grocery orders, payment and delivery at Rashid Mega Mart."};

export default function TermsAndConditionsPage(){
 return <main className="min-h-screen bg-[#FAF7EF] px-4 py-8 pb-32 sm:px-6 sm:py-12 text-[#202124]">
  <article className="mx-auto max-w-3xl">
   <Link href="/more" className="inline-flex items-center gap-2 text-xs font-bold text-[#315F35]"><ArrowLeft size={15}/> Back to Help</Link>
   <div className="mt-6 overflow-hidden rounded-[28px] border border-[#E8DFD1] bg-white shadow-[0_18px_55px_rgba(48,37,31,0.06)]">
    <div className="bg-[linear-gradient(135deg,#315F35,#168447)] p-6 text-white sm:p-9">
     <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><FileText size={24}/></span>
     <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/70">Rashid Mega Mart · Store terms</p>
     <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Terms & Conditions</h1>
     <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">Please review these terms before creating an account or submitting an order enquiry.</p>
    </div>
    <div className="p-5 sm:p-9">
     <div className="grid gap-3 sm:grid-cols-3">{[{icon:ShoppingBag,title:"Orders"},{icon:ShieldCheck,title:"Accounts"},{icon:Truck,title:"Delivery"}].map(({icon:Icon,title})=><div key={title} className="flex items-center gap-2 rounded-xl bg-[#F5F7F1] p-3 text-xs font-bold text-[#315F35]"><Icon size={17}/>{title}</div>)}</div>
     <div className="mt-7 space-y-6">{sections.map((section,index)=><section key={section.title} className="border-t border-[#EEE8DF] pt-5"><h2 className="text-sm font-extrabold text-[#30251F] sm:text-base">{index+1}. {section.title}</h2><p className="mt-2 text-sm leading-7 text-[#716B62]">{section.body}</p></section>)}</div>
     <div className="mt-8 flex flex-wrap gap-3"><Link href="/returns-refunds" className="text-xs font-bold text-[#168447] underline underline-offset-4">Returns & Refunds</Link><Link href="/delivery-policy" className="text-xs font-bold text-[#168447] underline underline-offset-4">Shipping & Delivery</Link></div>
    </div>
   </div>
  </article>
 </main>;
}
