/* Même calcul que l'onglet « Estimation » du site. Prix : « Statistiques DVF », data.gouv.fr (ventes juillet 2021 à juin 2026, fichier du 21/10/2026).
   Mise à jour en avril et en octobre : remplacer prix.json et les tendances T, ici et sur le site. */
(function(){
// Prix des 12 derniers mois comparés aux 5 ans, par département : [maisons, appartements]
var T={22:[1.035,1.088],29:[1.036,1.074],35:[1.009,1.014],53:[1.031,1.051],56:[1.03,1.025]};
// Écarts de prix par DPE, par rapport à D (Notaires de France, ventes 2024). b : Bretagne, p : Pays de la Loire, m : maison, a : appartement
var K={bm:[13,13,6.5,0,-9,-19,-22.5],ba:[13,13,5.5,0,-2.5,-11,-19.5],pm:[11.5,11.5,6,0,-9,-18.5,-24.5],pa:[11,11,4.5,0,-4.5,-10,-15]};
// Nombre de DPE A à G par département (ADEME, décembre 2026)
var N={"22m":[2175,3088,15022,21196,12927,8316,5303],"22a":[255,1038,17146,15394,5288,1397,800],"29m":[2948,3973,21076,28687,15915,10320,5911],"29a":[630,3410,41299,33083,10845,2902,1144],"35m":[3185,4844,24642,26453,11872,6587,3578],"35a":[519,7631,84260,40705,14456,4142,1842],"53m":[689,1349,8504,11402,5693,3285,1611],"53a":[97,817,9708,6990,2697,640,348],"56m":[3181,3984,20384,23840,12913,7168,4200],"56a":[732,4166,44666,23689,7473,2014,908]};
var ET={"À rénover":.78,"Correct":.93,"Bon état":1,"Refait à neuf":1.1},JNP="Je ne l'ai pas";
var O={type:["Maison","Appartement"],etat:Object.keys(ET),dpe:["A","B","C","D","E","F","G",JNP]};
var st={type:"Maison",dpe:JNP,etat:"Bon état"},at={Garage:false,"Plain-pied":false},C=null,panne=false;
var $=function(i){return document.getElementById(i)};
var mil=function(v){return Math.round(v/1000)*1000},eur=function(v){return v.toLocaleString("fr-FR")+"\u00a0€"};
var net=function(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\bst(e?)\b/g,"saint$1").replace(/[^a-z0-9]+/g," ").trim()};
var nom=function(c){return c[0]+" ("+c[1].split(" ")[0]+")"};
function cherche(t){var k=net(t);if(!C||k.length<2)return [];
 return C.map(function(c){var n=net(c[0]);return [k===n||k===net(nom(c))?0:n.indexOf(k)===0||c[1].split(" ").some(function(p){return p.indexOf(k)===0})?1:n.indexOf(" "+k)>=0?2:9,n.length,c]}).filter(function(x){return x[0]<9}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).map(function(x){return x[2]})}
function commune(){var t=$("c-com").value,r=cherche(t);return r.length&&(net(t)===net(nom(r[0]))||r.length===1||r.filter(function(c){return net(c[0])===net(t)}).length===1)?r[0]:null}
function bouton(box,v,on,clic){var b=document.createElement("button");b.type="button";b.textContent=v;b.setAttribute("aria-pressed",on);b.onclick=function(){clic(b);calc()};box.appendChild(b);return b}
document.querySelectorAll(".chips[data-k]").forEach(function(box){var k=box.dataset.k;O[k].forEach(function(v){bouton(box,v,st[k]===v,function(b){st[k]=v;box.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b)})})})});
Object.keys(at).forEach(function(v){var b=bouton($("c-atouts"),v,false,function(b){at[v]=!at[v];b.setAttribute("aria-pressed",at[v])});if(v==="Plain-pied")b.id="c-pp"});
$("c-com").addEventListener("input",function(){$("c-liste").replaceChildren.apply($("c-liste"),cherche($("c-com").value).slice(0,12).map(function(c){var o=document.createElement("option");o.value=nom(c);return o}));calc()});
["c-surf","c-ter"].forEach(function(i){$(i).addEventListener("input",calc)});
function dit(gros,petit,cache){var r=$("c-res");r.style.display="block";r.textContent="";var b=document.createElement("b"),s=document.createElement("small");b.textContent=gros;s.textContent=petit;r.append(b,document.createElement("br"),s);$("c-hidden").value=cache||""}
function calc(){
 var m=st.type==="Maison",s=+$("c-surf").value,r=$("c-res"),saisie=$("c-com").value.trim(),c=commune();
 $("type").value=st.type;if(s)$("surf").value=s;$("c-ter-b").hidden=!m;$("c-pp").hidden=!m;
 $("c-hidden").value="";
 if(!saisie||!s){r.style.display="none";return}
 if(panne)return dit("Le calcul est indisponible.","Remplissez le formulaire ci-dessous : je vous réponds sous 24 heures.",saisie+", "+st.type+", "+s+" m², calcul manuel");
 if(!C)return dit("Un instant…","Chargement des prix.");
 if(!c)return dit("Choisissez votre commune dans la liste.","Le calcul couvre la Bretagne et la Mayenne. Ailleurs, remplissez le formulaire ci-dessous : je vous réponds sous 24 heures.",saisie+", "+st.type+", "+s+" m², commune hors calcul");
 if(!(s>=15&&s<=500))return dit("Indiquez une surface entre 15 et 500 m².","");
 var base=m?c[3]:c[5];
 if(!base)return dit("Je calcule votre prix à la main.","Il y a trop peu de ventes publiques pour ce choix. Remplissez le formulaire ci-dessous : je vous réponds sous 24 heures.",nom(c)+", "+st.type+", "+s+" m², calcul manuel");
 var p=base*T[c[2]][m?0:1]*s,tv=$("c-ter").value;
 if(m){p*=Math.pow(s/100,-.126);if(tv!=="")p*=Math.pow(Math.min(Math.max(+tv,50),5000)/500,.068)}
 var e=Math.log(ET[st.etat]),a=(at.Garage?1.02:1)*(m&&at["Plain-pied"]?1.02:1),sans=p*Math.exp(e)*a,v=sans,l=st.dpe===JNP?null:st.dpe;
 if(l){var k=K[(c[2]==="53"?"p":"b")+(m?"m":"a")],n=N[c[2]+(m?"m":"a")],tot=n.reduce(function(x,y){return x+y},0);
  var d=Math.log((1+k["ABCDEFG".indexOf(l)]/100)/n.reduce(function(x,y,i){return x+y/tot*(1+k[i]/100)},0));
  var g=Math.abs(e)>Math.abs(d)?[e,d]:[d,e];v=p*a*Math.exp(e*d>0?g[0]+g[1]/3:e+d)}
 var lo=mil(v*Math.exp(-.19)),hi=mil(v*Math.exp(.19)),ec=mil(v)-mil(sans);
 r.style.display="block";
 r.innerHTML="<small id=c-t></small><b class=big>"+eur(lo)+" à "+eur(hi)+"</b><div class=bar><i></i></div><small>Prix central : "+eur(mil(v))+". "+(l?"Effet du DPE "+l+" : "+(ec>0?"+ ":ec<0?"− ":"")+eur(Math.abs(ec))+". ":"Vous avez le DPE ? Choisissez sa lettre pour affiner. ")+"Ordre de grandeur calculé sur les ventes publiées de juillet 2021 à juin 2026, ajustées aux 12 derniers mois."+(m?" Dans mon test, environ une maison vendue sur deux tombait dans cette fourchette.":"")+" Seule une visite permet un prix juste.</small><ol><li>Je viens voir votre bien et je vous remets un dossier d'estimation complet.</li><li>Nous fixons ensemble le prix et le plan de vente.</li><li>Vous suivez la vente en direct, sur une page privée.</li></ol>";
 $("c-t").textContent="Première idée pour votre "+st.type.toLowerCase()+" à "+c[0];
 $("c-hidden").value=nom(c)+", "+st.type+", "+s+" m²"+(m&&tv!==""?", terrain "+tv+" m²":"")+", DPE "+(l||"non fourni")+", "+st.etat+(at.Garage?", garage":"")+(m&&at["Plain-pied"]?", plain-pied":"")+" : "+eur(lo)+" à "+eur(hi);
}
fetch(window.PRIX_URL||"prix.json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){C=j;calc()}).catch(function(){panne=true;calc()});
})();
