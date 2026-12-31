const rows=`Dolo 650|Paracetamol|Micro Labs|650mg|15 Tablets|30|34|Tablet|Tablets|0|1|Fever, pain|Nausea
Pacimol 650|Paracetamol|Ipca|650mg|15 Tablets|24|33|Tablet|Tablets|0|1|Fever, pain|Nausea
Pan 40|Pantoprazole|Alkem|40mg|15 Tablets|140|165|Tablet|Tablets|1|1|Acidity, reflux|Headache
Pantocid 40|Pantoprazole|Sun Pharma|40mg|15 Tablets|158|180|Tablet|Tablets|1|1|Acidity, reflux|Headache
Mox 500|Amoxicillin|Sun Pharma|500mg|10 Capsules|78|92|Capsule|Tablets|1|1|Bacterial infections|Diarrhoea
Benadryl|Diphenhydramine|Kenvue|14mg/5ml|150ml Syrup|128|145|Syrup|Syrups|0|1|Cough, cold|Drowsiness
Digene Gel|Antacid|Abbott|As labelled|200ml|135|160|Syrup|Syrups|0|1|Acidity, gas|Constipation
Glycomet 500|Metformin|USV|500mg|20 Tablets|38|46|Tablet|Diabetic Care|1|1|Type 2 diabetes, sugar|Stomach upset
Telma 40|Telmisartan|Glenmark|40mg|30 Tablets|205|245|Tablet|Tablets|1|1|High BP|Dizziness
Thyronorm 50|Levothyroxine|Abbott|50mcg|120 Tablets|170|205|Tablet|Tablets|1|1|Thyroid|Palpitations
Baby Lotion|Emollient|Himalaya|Mild|200ml|165|210|Cream|Baby Care|0|1|Dry baby skin|Rare irritation
Sunscreen SPF 50|UV filters|Cetaphil|SPF 50|50ml|720|899|Cream|Personal Care|0|1|Sun protection|Rare irritation
Betadine Ointment|Povidone Iodine|Win-Medicare|5%|20g|62|70|Cream|First Aid|0|1|Cuts, wounds|Skin irritation
BP Monitor|Digital device|Omron|Automatic|1 Device|1899|2500|Device|Health Devices|0|1|Blood pressure checks|None
Pulse Oximeter|Digital device|Dr Trust|Fingertip|1 Device|999|1999|Device|Health Devices|0|0|Oxygen level checks|None
Ashwagandha|Withania somnifera|Dabur|250mg|60 Capsules|199|240|Capsule|Ayurvedic/OTC|0|1|Stress support|Stomach upset`;
export const meds=rows.split('\n').map((r,i)=>{const [name,salt,brand,strength,pack,price,mrp,form,category,rx,stock,uses,side]=r.split('|');return{id:i+1,name,salt,brand,strength,pack,price:+price,mrp:+mrp,form,category,rx:rx==='1',inStock:stock==='1',uses,side,off:Math.round(100-price/mrp*100)}});
meds.forEach(m=>m.substitutes=meds.filter(x=>x.salt===m.salt&&x.strength===m.strength&&x.id!==m.id&&m.salt!=='Digital device').map(x=>x.id));
export const cats=['Tablets','Syrups','Baby Care','Personal Care','Diabetic Care','First Aid','Health Devices','Ayurvedic/OTC'];
