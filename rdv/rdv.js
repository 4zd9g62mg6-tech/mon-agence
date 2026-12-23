/* Choix d'un créneau d'estimation sur les tournées de Patrice (règles ci-dessous, créneaux pris dans rdv/occupes.json)
   + réponse automatique immédiate (FormSubmit _autoresponse) avec la fourchette de prix et le créneau choisi.
   Page : <div id="rdv-box"></div>, <input type="hidden" name="Rendez-vous souhaité" id="rdv-val">,
   <input type="hidden" name="_autoresponse" id="auto">, champ e-mail name="email". */
(function(){
var box=document.getElementById("rdv-box"),val=document.getElementById("rdv-val");if(!box||!val)return;
var J=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],M=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function jour(d){var x=new Date(d+"T12:00:00");return J[x.getDay()]+" "+x.getDate()+" "+M[x.getMonth()]}
function heure(h){return h.replace(":"," h ").replace(" h 00"," h")}
function choix(b,txt){box.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});val.value=txt}
/* Règles des tournées (mêmes que creneaux.py) ; occupes.json = créneaux déjà pris, mis à jour par l'agence. */
var TOURNEES={2:["Fougères et alentours",["14:00","14:45","15:30"]],4:["Saint-M'Hervé, Vitré et alentours",["17:00","17:45"]]};
var FERMES=["2026-12-23","2026-12-24","2026-12-25","2026-12-28","2026-12-29","2026-12-30","2026-12-31","2027-01-01","2027-03-29","2027-05-01","2027-05-06","2027-05-08","2027-05-17","2027-07-14","2027-08-15","2027-11-01","2027-11-11","2027-12-24","2027-12-25","2027-12-31","2028-01-01"];
function iso(x){return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")}
function affiche(pris){
 var parJour={},jours=[],t=new Date();t.setHours(12,0,0,0);
 for(var k=2;k<42&&jours.length<6;k++){var x=new Date(t.getTime()+k*864e5),d=iso(x),r=TOURNEES[x.getDay()];
  if(!r||FERMES.indexOf(d)>=0)continue;var l=r[1].filter(function(h){return pris.indexOf(d+"T"+h)<0}).map(function(h){return {d:d,h:h,lieu:r[0]}});
  if(l.length){parJour[d]=l;jours.push(d)}}
 box.textContent="";
 if(!jours.length){box.textContent="Je vous propose un créneau par e-mail.";return}
 jours.forEach(function(d){var t=document.createElement("div");t.className="rdv-jour";t.textContent=jour(d)+" · "+parJour[d][0].lieu;box.appendChild(t);
  var l=document.createElement("div");l.className="chips";parJour[d].forEach(function(c){var b=document.createElement("button");b.type="button";b.textContent=heure(c.h);b.setAttribute("aria-pressed","false");
   b.onclick=function(){choix(b,jour(d)+" à "+heure(c.h)+" ("+c.lieu+")")};l.appendChild(b)});box.appendChild(l)});
 var a=document.createElement("button");a.type="button";a.className="rdv-aucun";a.textContent="Aucun ne me convient : proposez-moi une autre date";a.setAttribute("aria-pressed","false");
 a.onclick=function(){choix(a,"Autre date à proposer")};box.appendChild(a);
}
fetch((window.RDV_URL||"../rdv/occupes.json")+"?v="+Date.now()).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){affiche(Array.isArray(j)?j:[])}).catch(function(){affiche([])});
var f=val.form;if(!f)return;
f.addEventListener("submit",function(){var auto=document.getElementById("auto");if(!auto)return;
 var prix=document.getElementById("c-hidden"),p=prix&&prix.value&&prix.value.indexOf(" : ")>0?prix.value.split(" : ").pop():"";
 var r=val.value,m="Bonjour,\n\nMerci, votre demande est bien arrivée.";
 if(p)m+="\n\nVotre première idée de prix : "+p+". C'est un ordre de grandeur tiré des ventes réelles enregistrées par les notaires ; seule une visite permet un prix juste.";
 if(r&&r!=="Autre date à proposer")m+="\n\nVotre rendez-vous : "+r+", à l'adresse indiquée, pour 45 minutes environ. Je vous le confirme par e-mail dans la journée.";
 else m+="\n\nJe vous écris dans la journée pour convenir d'un rendez-vous qui vous convient.";
 m+="\n\nÀ très bientôt,\nPatrice Gras\nConseiller immobilier indépendant SAFTI\npatrice.gras@safti.fr";
 auto.value=m});
})();
