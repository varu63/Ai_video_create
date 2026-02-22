
import { PricingTable } from "@clerk/clerk-react";
import SectionTitle from "../components/section-title";
export default function Plans() {

 return (
     <section id="pricing" className="flex flex-col items-center ">
 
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