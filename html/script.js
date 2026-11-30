const municipisPerProvincia = {
  barcelona: ["Barcelona", "Badalona", "L'Hospitalet", "Sabadell"],
  girona: ["Girona", "Figueres", "Blanes", "Olot"],
  lleida: ["Lleida", "Balaguer", "Tàrrega", "Mollerussa"],
  tarragona: ["Tarragona", "Reus", "Tortosa", "Salou"]
};

const formulari = document.getElementById("formulariAlta");
const provincia = document.getElementById("provincia");
const municipi = document.getElementById("municipi");
const dataNaixement = document.getElementById("dataNaixement");
const missatge = document.getElementById("missatgeFormulari");
const confirmacio = document.getElementById("confirmacioUsuari");
const avui = new Date();

dataNaixement.max = avui.toISOString().slice(0, 10);

function mostrar(camp, valid, textError) {
  camp.classList.toggle("is-valid", valid);
  camp.classList.toggle("is-invalid", !valid);
  camp.setAttribute("aria-invalid", !valid);

  const error = document.getElementById(`${camp.id}Error`);
  if (error) error.textContent = valid ? "" : textError;
  return valid;
}

function dniCorrecte(valor) {
  const lletres = "TRWAGMYFPDXBNJZSQVHLCKE";
  valor = valor.trim().toUpperCase();

  let numero;
  if (/^\d{8}[A-Z]$/.test(valor)) numero = valor.slice(0, 8);
  else if (/^[XYZ]\d{7}[A-Z]$/.test(valor)) {
    numero = { X: "0", Y: "1", Z: "2" }[valor[0]] + valor.slice(1, 8);
  } else return false;

  return lletres[Number(numero) % 23] === valor.at(-1);
}

function calcularEdat(valor) {
  const naixement = new Date(`${valor}T00:00:00`);
  let edat = avui.getFullYear() - naixement.getFullYear();
  if (
    avui.getMonth() < naixement.getMonth() ||
    (avui.getMonth() === naixement.getMonth() && avui.getDate() < naixement.getDate())
  ) edat--;
  return edat;
}

function validarData() {
  if (!dataNaixement.value) {
    return mostrar(dataNaixement, false, "Selecciona la data de naixement.");
  }
  if (dataNaixement.value > dataNaixement.max) {
    return mostrar(dataNaixement, false, "La data no pot ser futura.");
  }
  return mostrar(dataNaixement, calcularEdat(dataNaixement.value) >= 18, "Has de ser major de 18 anys.");
}

function validarContrasenya() {
  const camp = document.getElementById("contrasenya");
  const valid = camp.value.length >= 8 && /[A-Z]/.test(camp.value) && /\d/.test(camp.value);
  return mostrar(camp, valid, "Mínim 8 caràcters, una majúscula i un número.");
}

function validarConfirmacio() {
  const camp = document.getElementById("confirmarContrasenya");
  const contrasenya = document.getElementById("contrasenya").value;
  return mostrar(camp, camp.value !== "" && camp.value === contrasenya, "Les contrassenyes no coincideixen.");
}

provincia.addEventListener("change", () => {
  municipi.replaceChildren();
  municipi.add(new Option("Selecciona un municipi", "", true, true));
  const opcions = municipisPerProvincia[provincia.value];

  if (opcions) {
    opcions.forEach(nom => municipi.add(new Option(nom, nom)));
    municipi.disabled = false;
  } else {
    municipi.disabled = true;
  }

  mostrar(provincia, !!opcions, "Selecciona una província.");
  mostrar(municipi, false, "Selecciona un municipi.");
});

municipi.addEventListener("change", () => {
  mostrar(municipi, !!municipi.value, "Selecciona un municipi.");
});

const camps = [
  ["nom", "input", camp => mostrar(camp, camp.value.trim().length >= 2, "Introdueix un nom vàlid.")],
  ["cognoms", "input", camp => mostrar(camp, camp.value.trim().length >= 2, "Introdueix els cognoms.")],
  ["dni", "input", camp => mostrar(camp, dniCorrecte(camp.value), "El DNI/NIE no és correcte.")],
  ["dataNaixement", "input", validarData],
  ["email", "input", camp => mostrar(camp, camp.validity.valid, "Introdueix un correu vàlid.")],
  ["contrasenya", "input", () => {
    validarContrasenya();
    if (document.getElementById("confirmarContrasenya").value) validarConfirmacio();
  }],
  ["confirmarContrasenya", "input", validarConfirmacio],
  ["condicions", "change", camp => mostrar(camp, camp.checked, "Has d'acceptar els termes.")]
];

camps.forEach(([id, esdeveniment, validacio]) => {
  const camp = document.getElementById(id);
  camp.addEventListener(esdeveniment, () => validacio(camp));
});

function cridaSubmit1(event) {
  event?.preventDefault();
  alert(`Hola ${document.getElementById("nom").value}`);
  return false;
}

formulari.addEventListener("submit", event => {
  event.preventDefault();

  const nom = document.getElementById("nom");
  const cognoms = document.getElementById("cognoms");
  const dni = document.getElementById("dni");
  const email = document.getElementById("email");

  const validacions = [
    mostrar(nom, nom.value.trim().length >= 2, "Introdueix un nom vàlid."),
    mostrar(cognoms, cognoms.value.trim().length >= 2, "Introdueix els cognoms."),
    mostrar(dni, dniCorrecte(dni.value), "El DNI/NIE no és correcte."),
    validarData(),
    mostrar(provincia, !!provincia.value, "Selecciona una província."),
    mostrar(municipi, !!municipi.value, "Selecciona un municipi."),
    mostrar(email, email.validity.valid, "Introdueix un correu vàlid."),
    validarContrasenya(),
    validarConfirmacio(),
    mostrar(document.getElementById("condicions"), document.getElementById("condicions").checked, "Has d'acceptar els termes.")
  ];

  if (validacions.includes(false)) {
    missatge.textContent = "Revisa els camps marcats abans de registrar-te.";
    missatge.hidden = false;
    confirmacio.hidden = true;
    formulari.querySelector(".is-invalid")?.focus();
    return;
  }

  missatge.hidden = true;
  confirmacio.hidden = false;
  const resum = document.createElement("div");
  resum.className = "card-body";

  const titol = document.createElement("h3");
  titol.textContent = "Benvingut/a a Rumboo";
  resum.append(titol);

  const dades = [
    ["Nom", `${nom.value.trim()} ${cognoms.value.trim()}`],
    ["DNI/NIE", dni.value.trim().toUpperCase()],
    ["Data de naixement", dataNaixement.value],
    ["Ubicació", `${municipi.value} (${provincia.options[provincia.selectedIndex].text})`],
    ["Correu", email.value.trim()]
  ];

  dades.forEach(([etiqueta, valor]) => {
    const pargraf = document.createElement("p");
    const etiquetaFort = document.createElement("strong");
    etiquetaFort.textContent = `${etiqueta}: `;
    pargraf.append(etiquetaFort, document.createTextNode(valor));
    resum.append(pargraf);
  });

  confirmacio.replaceChildren(resum);
  formulari.hidden = true;
});
