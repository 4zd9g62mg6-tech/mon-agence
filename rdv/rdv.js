/* Choix d'un créneau d'estimation sur les tournées de Patrice (rdv/creneaux.json, mis à jour chaque jour)
   + réponse automatique immédiate (FormSubmit _autoresponse) avec la fourchette de prix et le créneau choisi.
   Page : <div id="rdv-box"></div>, <input type="hidden" name="Rendez-vous souhaité" id="rdv-val">,
   <input type="hidden" name="_autoresponse" id="auto">, champ e-mail name="email". */
(function(){
var box=document.getElementById("rdv-box"),val=document.getElementById("rdv-val");if(!box||!val)return;
var J=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],M=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function jour(d){var x=new Date(d+"T12:00:00");return J[x.getDay()]+" "+x.getDate()+" "+M[x.getMonth()]}
function heure(h){return h.replace(":"," h ").replace(" h 00"," h")}
function choix(b,txt){box.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});val.value=txt}
fetch(window.RDV_URL||"../rdv/creneaux.json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
 var lim=new Date(Date.now()+36e5*20).toISOString().slice(0,10),parJour={};
 j.creneaux.filter(function(c){return c.d>lim}).forEach(function(c){(parJour[c.d]=parJour[c.d]||[]).push(c)});
 var jours=Object.keys(parJour).sort().slice(0,6);box.textContent="";
 if(!jours.length){box.textContent="Je vous propose un créneau par e-mail.";return}
 jours.forEach(function(d){var t=document.createElement("div");t.className="rdv-jour";t.textContent=jour(d)+" · "+parJour[d][0].lieu;box.appendChild(t);
  var l=document.createElement("div");l.className="chips";parJour[d].forEach(function(c){var b=document.createElement("button");b.type="button";b.textContent=heure(c.h);b.setAttribute("aria-pressed","false");
   b.onclick=function(){choix(b,jour(d)+" à "+heure(c.h)+" ("+c.lieu+")")};l.appendChild(b)});box.appendChild(l)});
 var a=document.createElement("button");a.type="button";a.className="rdv-aucun";a.textContent="Aucun ne me convient : proposez-moi une autre date";a.setAttribute("aria-pressed","false");
 a.onclick=function(){choix(a,"Autre date à proposer")};box.appendChild(a);
}).catch(function(){box.textContent="Je vous propose un créneau par e-mail."});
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
