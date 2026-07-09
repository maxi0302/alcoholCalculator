let drinks = [];
let nextDrinkId = 0;
const userData = {
    gender: null,
    bodyType: null,
    weight: null,
    r: null
};
let currentStatus = "neutral";
let elapsedHours = 0;
const genderButtons = document.querySelectorAll("#genderButtons .select-btn");
const bodyButtons = document.querySelectorAll(".body-card");
const addDrinkBtn = document.getElementById("addDrink");
const drinkContainer = document.getElementById("drinkContainer");
const drinkTemplate = document.getElementById("drinkTemplate");
const emptyState = document.getElementById("emptyState");
const drinkCounter = document.getElementById("drinkCounter");
const timeMinus = document.getElementById("timeMinus");
const timePlus = document.getElementById("timePlus");
const timeInput = document.getElementById("timeInput");
const resultCard = document.getElementById("resultCard");
const resultIcon = document.getElementById("resultIcon");
const resultTitle = document.getElementById("resultTitle");
const resultSubtitle = document.getElementById("resultSubtitle");
const bloodAlcohol = document.getElementById("bloodAlcohol");
const ethanol = document.getElementById("ethanol");
const resultDescription = document.getElementById("resultDescription");
const weightInput = document.getElementById("weightInput");
const calculateBtn = document.getElementById('calculateBtn');
const popup = document.getElementById("popup");
const popupTitle = document.getElementById("popupTitle");
const popupMessage = document.getElementById("popupMessage");
const closePopup = document.getElementById("closePopup");
const infoBtn = document.getElementById("infoBtn");
const resultStatus = document.getElementById("resultStatus");

init();


function init(){
    updateDrinkCounter();
    toggleEmptyState();
}
function calculateRValue(){
    if (userData.gender === 'male'){
        if (userData.bodyType === 'asthenic') return 0.85;
        if (userData.bodyType === 'athletic') return 0.76;
        if (userData.bodyType === 'pyknic') return 0.64;
        if (userData.bodyType === 'other') return 0.75;
    }
    if (userData.gender === "female"){
        if(userData.bodyType === "asthenic") return 0.76;
        if(userData.bodyType === "athletic") return 0.67;
        if(userData.bodyType === "pyknic") return 0.58;
        if(userData.bodyType === "other") return 0.67;
    }
    return null;
}


weightInput.addEventListener("input", () => {
    const value = Number(weightInput.value);
    if (value > 0) {
        userData.weight = value;
    } else {
        userData.weight = null;
    }
});

addDrinkBtn.addEventListener("click", createDrink);
function createDrink(){
    const fragment = drinkTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".drink-card");
    const drink = {
        id: nextDrinkId++,
        type: "beer",
        degree: 5,
        customDegree: null,
        glass: 50,
        percentage: 100,
        quantity: 1
    };
    drinks.push(drink);
    card.dataset.id = drink.id;
    card.querySelector("h3").textContent = `Bebida ${drinks.length}`;
    drinkContainer.appendChild(fragment);
    updateDrinkCounter();
    toggleEmptyState();
}

drinkContainer.addEventListener("input", e=>{
    handleDrinkChange(e);
});

drinkContainer.addEventListener("change", e=>{
    handleDrinkChange(e);
});

drinkContainer.addEventListener("click", e=>{
    const card = e.target.closest(".drink-card");
    if(!card) return;
    const id = Number(card.dataset.id);
    if(e.target.closest(".delete-drink")){
        deleteDrink(id);
        return;
    }
    const drink = getDrink(id);
    if(!drink) return;
    const input = card.querySelector(".quantityInput");

    if(e.target.closest(".plus")){
        drink.quantity++;
        input.value = drink.quantity;
    }

    if(e.target.closest(".minus")){
        if(drink.quantity <= 1) return;
        drink.quantity--;
        input.value = drink.quantity;
    }
});

function handleDrinkChange(e){
    const card = e.target.closest(".drink-card");
    if(!card) return;

    const id = Number(card.dataset.id);

    if(e.target.classList.contains("drink-select")){
        const customField = card.querySelector(".customAlcohol");
        const option = e.target.selectedOptions[0];

        updateDrink(id, "type", option.value);

        if(option.value === "custom"){
            customField.classList.remove("hidden");
            updateDrink(id, "degree", null);
        }else{
            customField.classList.add("hidden");
            updateDrink(id, "degree", Number(option.dataset.degree));
        }
    }

    if(e.target.classList.contains("custom-degree")){
        updateDrink(id, "customDegree", Number(e.target.value));
    }

    if(e.target.classList.contains("glass-select")){
        updateDrink(id, "glass", Number(e.target.value));
    }

    if(e.target.classList.contains("mix-slider")){
        const value = Number(e.target.value);

        card.querySelector(".percentText").textContent = value + "%";

        updateDrink(id, "percentage", value);
    }
}

function deleteDrink(id){
    drinks = drinks.filter(drink => drink.id !== id);
    const card = drinkContainer.querySelector(`[data-id="${id}"]`);
    if(card){
        card.remove();
    }
    renumberDrinks();
    updateDrinkCounter();
    toggleEmptyState();
}


function renumberDrinks(){
    const cards = drinkContainer.querySelectorAll(".drink-card");
    cards.forEach((card,index)=>{
        card.querySelector("h3").textContent = `Bebida ${index+1}`;
    });
}


function updateDrinkCounter(){
    drinkCounter.textContent = drinks.length;
}
function toggleEmptyState(){
    emptyState.style.display = drinks.length ? "none" : "block";
}


function getDrink(id){
    return drinks.find(drink => drink.id === id);
}


function updateDrink(id,key,value){
    const drink = getDrink(id);
    if(!drink) return;
    drink[key] = value;
}


genderButtons.forEach(button=>{
    button.addEventListener("click",()=>{
        genderButtons.forEach(btn=>btn.classList.remove("active"));
        button.classList.add("active");
        userData.gender = button.dataset.value;
        userData.r = calculateRValue();
    });
});


bodyButtons.forEach(button=>{
    button.addEventListener("click",()=>{
        bodyButtons.forEach(btn=>btn.classList.remove("active"));
        button.classList.add("active");
        userData.bodyType = button.dataset.value;
        userData.r = calculateRValue();
    });
});

calculateBtn.addEventListener("click",()=>{
    const error = validateForm();
    if(error){
        showPopup("Falta información", error);
        return;
    }
    updateResults();
});

timePlus.addEventListener("click",()=>{
    elapsedHours += 0.5;
    timeInput.value = elapsedHours;
});


timeMinus.addEventListener("click",()=>{
    if(elapsedHours <= 0) return;
    elapsedHours -= 0.5 ;
    timeInput.value = elapsedHours;
});

function validateForm(){
    if(!userData.gender) return "Seleccioná tu sexo biológico.";
    if(!userData.bodyType) return "Seleccioná tu tipo corporal.";
    if(!userData.weight) return "Ingresá tu peso.";
    if(drinks.length === 0) return "Agregá al menos una bebida.";
    for(const drink of drinks){
        if(!drink.type) return "Completá todas las bebidas.";
        if(!drink.glass) return "Seleccioná un tipo de vaso.";
        if(drink.type === "custom" && !drink.customDegree) return "Ingresá la graduación alcohólica.";
    }
    return null;
}

function showPopup(title, message){
    popupTitle.textContent = title;
    popupMessage.textContent = message;
    popup.classList.remove("hidden");
}


closePopup.addEventListener("click",()=>{
    popup.classList.add("hidden");
});

function updateResults(){
    if(!userData.gender || !userData.bodyType || drinks.length === 0){
        setResult({
            level:0,
            ethanol:null,
            status:"neutral"
        });
        return;
    }
    const totalEthanol = calculateTotalEthanol();
    const bloodAlcoholLevel = calculateBloodAlcohol(totalEthanol, userData.r, elapsedHours, userData.weight);
    let status = 'neutral';
    if (bloodAlcoholLevel > 0 && bloodAlcoholLevel < 1) status = 'green';
    if (bloodAlcoholLevel >= 1 && bloodAlcoholLevel < 2) status = 'yellow';
    if (bloodAlcoholLevel >= 2 && bloodAlcoholLevel < 3) status = 'orange';
    if (bloodAlcoholLevel >= 3) status = 'red';
    setResult({
        level:bloodAlcoholLevel,
        ethanol:totalEthanol,
        status
    });
}


function setResult(result){
    bloodAlcohol.textContent = result.level == null ? "0.00" : result.level.toFixed(2);
    ethanol.textContent = result.ethanol ?? "—";
    resultCard.classList.remove(
        "neutral",
        "green",
        "yellow",
        "orange",
        "red"
    );
    currentStatus = result.status;
    resultCard.classList.add(currentStatus);
    switch(currentStatus){
        case "green":
            resultIcon.textContent = "🙂";
            resultTitle.textContent = "Período I: Inestabilidad emocional";
            resultSubtitle.textContent = "Nivel bajo de alcohol.";
            resultStatus.textContent = "Bajo";
            resultDescription.textContent = "Puede existir una leve alteración del comportamiento.";
            infoBtn.classList.remove("hidden");
            break;
        case "yellow":
            resultIcon.textContent = "⚠️";
            resultTitle.textContent = "Período II: Confusión";
            resultSubtitle.textContent = "Puede afectar coordinación y percepción.";
            resultStatus.textContent = "Precaución";
            resultDescription.textContent = "Puede haber alteraciones en reflejos y movimientos.";
            infoBtn.classList.remove("hidden");
            break;
        case "orange":
            resultIcon.textContent = "🚨";
            resultTitle.textContent = "Período III: Estupor";
            resultSubtitle.textContent = "Nivel elevado de intoxicación.";
            resultStatus.textContent = "Alto";
            resultDescription.textContent = "Puede existir pérdida importante de coordinación.";
            infoBtn.classList.remove("hidden");
            break;
        case "red":
            resultIcon.textContent = "🚫";
            resultTitle.textContent = "Período IV: Coma";
            resultSubtitle.textContent = "Nivel crítico de alcohol.";
            resultStatus.textContent = "Crítico";
            resultDescription.textContent = "Existe riesgo grave para la salud.";
            infoBtn.classList.remove("hidden");
            break;
        default:
            resultIcon.textContent = "🍺";
            resultTitle.textContent = "Esperando datos";
            resultSubtitle.textContent = "Completa la información.";
            resultStatus.textContent = "—";
            resultDescription.textContent = "Todavía no hay suficientes datos.";
            infoBtn.classList.add("hidden");
    }
}


function calculateTotalEthanol(){
    let finalEthanol = 0;
    if(drinks.length === 0) return null;
    drinks.forEach(drink => {
        const degree = drink.degree ?? drink.customDegree;
        const drinkEthanol = ((drink.glass * drink.quantity)*(drink.percentage / 100)*(degree / 100));
        finalEthanol += drinkEthanol;
    });
    finalEthanol *= 0.8;
    return finalEthanol;
}


function calculateBloodAlcohol(totalEthanol, r, elapsedHours, weight){
    let BAC0 = totalEthanol/(weight * r);
    const BACf = Math.max(0, BAC0 - (0.15 * elapsedHours));
    return BACf;
}

const alcoholInfo = {
    green:{
        title:"Período I: Inestabilidad emocional",
        text:"0-1 g/L aproximadamente.\n\nSe afectan los centros corticales: memoria, atención y juicio. Puede existir dificultad para asociar ideas, falta de compostura y pérdida de autocontrol."
    },

    yellow:{
        title:"Período II: Confusión",
        text:"1-2 g/L aproximadamente.\n\nSe afectan los centros subcorticales. Pueden aparecer alteraciones en habla, postura, marcha, visión y falta de autocontrol."
    },

    orange:{
        title:"Período III: Estupor",
        text:"2-3 g/L aproximadamente.\n\nSe deprimen centros nerviosos internos. Puede producir sueño profundo, estupor, pérdida de conciencia e incluso coma."
    },

    red:{
        title:"Período IV: Coma",
        text:"3-4 g/L aproximadamente.\n\nSe afectan centros que controlan la respiración y función cardiovascular. Puede producir coma profundo y riesgo vital."
    }
};

infoBtn.addEventListener("click",()=>{
    const info = alcoholInfo[currentStatus];
    showPopup(info.title, info.text);
});