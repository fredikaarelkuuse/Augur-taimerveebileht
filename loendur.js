/*
Loenduri eesmärk on leida lähenev püha, kuvada see ning palju aega selleni veel jäänud on 
Baaskood või loogika põhimõtte pärineb W3Schools õpetusest.
Pealkiri: "How to create a Countdown Timer"
Allikas: https://www.w3schools.com/howto/howto_js_countdown.asp

Täiendused ja kohandused tegi Fredi Kaarel Kuuse, tuginedes teemakohastele juhenditele ja vajadusel Google Geminile.
*/

// impordib funktsiooni teisest failist liikuvate kuupäevade saamiseks
import { getEstonianMovingHolidays } from './liikuvadkuupaevad.js';

// programmi põhifunktsioon
async function kaivitaloendur() {

  // salvestab muutujasse praeguse aasta
  let see_aasta = new Date().getFullYear();

  // erinevate algväärtuste defineerimine
  let taielik_kuupaev = null;
  let lahim_pyha = null;
  let nimi = null;
  let toimub_tana = "Täna ei toimu ühtegi püha";

  // salvestab liikuvate pühade hulga muutujasse, andes funktsioonile parameetriks selle aasta
  let liikuvad = getEstonianMovingHolidays(see_aasta);
  
  // leiab tänase kuupäeva
  let praegu = new Date();

  // loeb failist andmed ja ootab tulemuse ära
  let promise = await fetch("pyhad-ISO.md");
  let tekst = await promise.text();

  // teeb teksti ridadeks lahti ("\n" on reavahetus)
  let read = tekst
    .split("\n");

  // käib iga rea läbi, kus on uus püha ja kuupäev
  for (let rida of read) {
    // jätab tühjad read vahele
    if (!rida.trim()) continue;

    // teeb rea pooleks ja eraldab nime ja kuupäeva
    let [kuupaev, pyha] = rida.split("|");

    // jätab andmete puudumisel rea vahele
    if (!kuupaev || !pyha) continue;

    // lisab failist loetud kuupäevale ka aasta (sest aasta on ainus, mis muutub)
    taielik_kuupaev = see_aasta + "-" + kuupaev.trim();
    // muutuja taielik_kuupaev salvestatakse kuupäevana ja seejärel muudetakse millisekunditeks (getTime())
    lahim_pyha = new Date(taielik_kuupaev).getTime();
    
    // kui püha algusest on möödas vähem kui 24h (86400000ms), siis tuleb kuvada, et see on täna
    if ((lahim_pyha - praegu) > -86400000 && (lahim_pyha - praegu) <= 0) {
      toimub_tana = pyha.trim();
      // kuvab tänase püha nime veebilehele elemendis, mille id on "toimuvpyha"
      document.getElementById("toimuvpyha").innerHTML = `Täna on ${toimub_tana}`;
    }

    // kui lähim püha ei ole minevikus (leidsime esimese püha mis läheneb), lõhutakse tsükkel
    if (lahim_pyha > praegu) {
      nimi = pyha.trim();
      break;
    }
  }

  // kui ühtegi tulevast püha sel aastal enam pole (kõik on minevikus), võtame järgmise aasta esimese püha
  if (lahim_pyha <= praegu) {
    // lähimaks pühaks saab järgmise aasta esimene jaanuar (see_aasta + 1)
    lahim_pyha = new Date(`${see_aasta + 1}-01-01T00:00:00`).getTime();
    nimi = "näärid";
  }

  // pärast fikseeritud pühade läbi käimist tuleb vaadata üle liikuvad pühad
  for (let pyha of liikuvad) {
    // salvestab muutujasse konkreetse liikuva püha aja millisekundites
    let liikuv_pyha = new Date(`${pyha.date}T00:00:00`).getTime();

    // kontrollime, kas mõni liikuv püha toimub just täna (sama kood mis enne)
    if ((liikuv_pyha - praegu) > -86400000 && (liikuv_pyha - praegu) <= 0) {
      toimub_tana = pyha.name.charAt(0).toLowerCase() + pyha.name.slice(1);
      document.getElementById("toimuvpyha").innerHTML = `Täna on ${toimub_tana}`;
    }

    // kui liikuv püha jääb tänase kuupäeva ja seni läheneva püha vahele, siis lähenev püha peab vahetuma
    if (liikuv_pyha > praegu && liikuv_pyha < lahim_pyha) {
      lahim_pyha = liikuv_pyha;
      // liikuvad pühad on väljakutsutud funktsioonis suure esitähega 
      nimi = pyha.name.charAt(0).toLowerCase() + pyha.name.slice(1);
    }
  }
  
  // kuvab läheneva püha veebilehel
  document.getElementById("pyhanimi").innerHTML = `Läheneb ${nimi}`;

  // kui täna toimub püha, suunab nupp tänase püha juurde, muidu järgmise läheneva püha juurde
  const lingiPyha = toimub_tana !== "Täna ei toimu ühtegi püha" ? toimub_tana : nimi;
  const kommeteLink = document.getElementById("kommete-link");
  if (kommeteLink && lingiPyha) {
    kommeteLink.href = `infoleht.html?pyha=${encodeURIComponent(lingiPyha)}`;
  }

  // käivitab taimeri, mis värskendab kella iga natukese aja tagant (250ms)
  let x = setInterval(function() {
    
    // värskendab pidevalt tänast aega
    praegu = new Date();
    // vaatab palju aega selle pühani on (ms)
    let vahe = lahim_pyha - praegu;
    // kui püha on käes jooksutab põhifunktsiooni uuesti ning lahkub tsüklist
    if (vahe < 0) {
      clearInterval(x);
      kaivitaloendur();
      return;
    }
      
    // arvutused päevad, tundide, minutite ja sekundite jaoks (ms teisendused)
    let paev = Math.floor(vahe / (1000 * 60 * 60 * 24));
    let tund = Math.floor((vahe % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    let minut = Math.floor((vahe % (1000 * 60 * 60)) / (1000 * 60));
    let sekund = Math.floor((vahe % (1000 * 60)) / 1000);
      
    // kuvab avalehel vastavalt id-le andmed
    document.getElementById("paev").innerHTML = paev;
    document.getElementById("tund").innerHTML = tund;
    document.getElementById("minut").innerHTML = minut;
    document.getElementById("sekund").innerHTML = sekund;

  }, 250);
}
kaivitaloendur();