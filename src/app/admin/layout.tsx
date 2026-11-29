import type {Metadata} from "next";
export const metadata:Metadata={title:"Admin Panel",robots:{index:false,follow:false}};
export default function AdminLayout({children}:{children:React.ReactNode}){return <div className="min-h-dvh bg-[#F6F0E7] text-[#30251F]">{children}</div>}