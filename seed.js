module.exports=[
{id:1,cat:"room",area:"Adajan",price:6000,fac:["WiFi","Attached bath"],note:"Single room, 10 min from Adajan Patiya"},
{id:2,cat:"room",area:"Adajan",price:8500,fac:["AC","Furnished","WiFi"],note:"Furnished room, girls or boys"},
{id:3,cat:"room",area:"Vesu",price:7000,fac:["Furnished","Kitchen"],note:"Shared kitchen, quiet lane"},
{id:4,cat:"room",area:"Varachha",price:4500,fac:["Attached bath"],note:"Ground floor, near bus stop"},
{id:5,cat:"room",area:"Piplod",price:6500,fac:["WiFi","Parking"],note:"Near VR Mall"},
{id:6,cat:"bicycle",area:"Adajan",price:2500,fac:[],note:"Hero cycle, 1 year used"},
{id:7,cat:"phone",area:"Vesu",price:12000,fac:[],note:"Redmi Note, with box and charger"},
{id:8,cat:"furniture",area:"Athwa",price:3500,fac:[],note:"3-seater sofa, good condition"},
{id:9,cat:"service",area:"Vesu",price:300,fac:[],note:"Electrician, per visit"},
{id:10,cat:"bicycle",area:"Varachha",price:1800,fac:[],note:"Kids cycle"}].map(l=>({...l,status:"available",photos:[],owner:"seed"}));
