// ZAR values remain strings until converted into integer cents.
function cents(value){
 const [whole,part='']=value.split('.');
 return BigInt(whole+part.padEnd(2,'0'));
}
function rand(n){
 const digits=(n<0n?-n:n).toString().padStart(3,'0');
 return (n<0n?'−':'')+'R'+digits.slice(0,-2)+'.'+digits.slice(-2);
}
export function totals(items,details){
 let cost=0n, missing=0;
 for(const item of items){
   if(item.supplied)continue;
   if(item.unit_cost==null)missing++;
   else cost+=cents(String(item.unit_cost))*BigInt(item.quantity);
 }
 const summary={'Priced subtotal ex VAT':rand(cost),'Unpriced lines':missing};
 if(details['Selling price ex VAT']){
   const sale=cents(details['Selling price ex VAT']);
   const tax=(sale*cents(details.vat)+5000n)/10000n;
   summary.VAT=rand(tax);
   summary['Contract incl VAT']=rand(sale+tax);
   if(!missing&&items.length)summary['Gross profit on entered lines']=rand(sale-cost);
 }
 return summary;
}
