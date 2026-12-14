function hele_koden(){
  var $ = function(id){ return document.getElementById(id); };
  var FORMSPREE_URL = "https://formspree.io/f/xgaykzbv";

  // Nedtælling til midnat (1. januar kl. 00.00, lokal tid)
  var now = new Date();
  var target = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
  function tick(){
    var diff = Math.max(0, target - new Date());
    var p = function(n){ return String(n).padStart(2, "0"); };
    $("d").textContent = Math.floor(diff / 864e5);
    $("h").textContent = p(Math.floor(diff / 36e5) % 24);
    $("m").textContent = p(Math.floor(diff / 6e4) % 60);
    $("s").textContent = p(Math.floor(diff / 1e3) % 60);
  }
  tick();
  setInterval(tick, 1000);

  // Antal gæster
  var antal = 1;
  function setAntal(n){
    antal = Math.min(10, Math.max(1, n));
    $("antal").textContent = antal;
    $("navneFelt").hidden = antal < 2;
  }
  $("minus").onclick = function(){ setAntal(antal - 1); };
  $("plus").onclick = function(){ setAntal(antal + 1); };

  // Validering
  function fejl(id, tekst){
    $(id).textContent = tekst;
    return !tekst;
  }

  // Viser bekræftelsen
  function visBekraeftelse(data){
    var dl = $("resume");
    dl.textContent = "";

    var rækker = [
      ["Navn", data.navn],
      ["E-mail", data.email],
      ["Gæster", data.antal]
    ];
    if (data.antal > 1 && data.gaester) {
      rækker.push(["Medgæster", data.gaester]);
    }
    rækker.push(["Hensyn", data.allergi || "Ingen"]);

    rækker.forEach(function(r){
      var dt = document.createElement("dt");
      var dd = document.createElement("dd");
      dt.textContent = r[0];
      dd.textContent = r[1];
      dl.append(dt, dd);
    });

    $("form").hidden = true;
    $("done").hidden = false;
    $("done").focus();
  }

  $("form").addEventListener("submit", function(e){
    e.preventDefault();
    var navn = $("navn").value.trim();
    var mail = $("email").value.trim();
    var ok = true;

    ok = fejl("e-navn", navn ? "" : "Skriv dit navn.") && ok;
    ok = fejl("e-email", /^\S+@\S+\.\S+$/.test(mail) ? "" : "Skriv en gyldig e-mailadresse.") && ok;
    ok = fejl("e-samtykke", $("samtykke").checked ? "" : "Du skal acceptere for at kunne tilmelde dig.") && ok;

    if (!ok) {
      var f = document.querySelector(".err:not(:empty)");
      if (f && f.previousElementSibling && f.previousElementSibling.focus) {
        f.previousElementSibling.focus();
      }
      return;
    }

    var data = {
      navn: navn,
      email: mail,
      telefon: $("tlf").value.trim(),
      antal: antal,
      gaester: antal > 1 ? $("gaester").value.trim() : "",
      allergi: $("allergi").value.trim()
    };

    var knap = document.querySelector(".cta");
    knap.disabled = true;
    knap.textContent = "Sender …";

    fetch(FORMSPREE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(data)
    })
    .then(function(r){
      if (!r.ok) throw new Error("Afsendelse fejlede");
      visBekraeftelse(data);
    })
    .catch(function(){
      fejl("e-email", "Det lykkedes ikke at sende. Prøv igen om lidt.");
    })
    .finally(function(){
      knap.disabled = false;
      knap.textContent = "Send tilmelding";
    });
  });

  $("igen").onclick = function(){
    $("form").reset();
    setAntal(1);
    $("done").hidden = true;
    $("form").hidden = false;
    $("navn").focus();
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", hele_koden);
} else {
  hele_koden();
}
