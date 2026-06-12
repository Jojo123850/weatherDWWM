
class Weather {
	constructor(nom, temperature, description, longitude, latitude ) {
		this.nom = nom;
        this.temperature = temperature;
        this.description = description;
        this.longitude = longitude;
        this.latitude = latitude;

	}

    getTemperature(){
        return `${this.temperature}°C`;
    }

    getCoordonnees(){
        return `Longitude : ${this.longitude}, Latitude : ${this.latitude}`;
    }
	
}

const weatherDescriptions = {
  0: "🔆 Soleil et ciel bleu",
        1: "🌤️ Soleil, légèrement nuageux",
        2: "⛅ En partie nuageux",
        3: "☁️ Couvert",
        45: "🌫️ Brouillard",
        48: "🧊 Gros brouilard",
        51: "🌦️ Légères averses",
        53: "🌦️ Bruine",
        55: "🌦️ Forte bruine",
        56: "🌧️ Bruine froide",
        57: "🌧️ Bruine glacée",
        61: "🌧️ Pluie légère",
        63: "🌧️ Pluie",
        65: "🌧️ Forte pluie",
        66: "🌧️ Pluie froide",
        67: "🌧️ Pluie glacée",
        71: "🌨️ Neige légère",
        73: "🌨️ Neige",
        75: "🌨️ Forte Neige",
        80: "🌦️ Drache légère",
        81: "🌧️ Drache",
        83: "🌧️ Forte drache",
        86: "🌨️ Pluie de neige",
        95: "⛈️ Orage",
        96: "⛈️ Orages légers avec grêle",
        99: "⛈️ Orages avec grêle"
}


let dernierMeteo = null;

async function getWeather() {
    let ville = document.getElementById('ville').value;

    if(!ville){
        return alert ("Veuillez ajouter une ville")
    }

    try {
        let linkUrl =  `https://geocoding-api.open-meteo.com/v1/search?name=${ville}&count=1&language=fr&format=json`;

        const req = await fetch (linkUrl)
    

           if(!req.ok){
            throw new Error("Erreur lors de la récupération des données");
        }
        const res = await req.json();

        if (!res.results || res.results.length === 0) {
             throw new Error("Ville introuvable");
}
        let latitude = res.results[0].latitude;
        let longitude = res.results[0].longitude;
        let nomVille = res.results[0].name;

            



        let linklonglat = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

        const reqlonglat = await fetch (linklonglat)

        if(!reqlonglat.ok){
            throw new Error("Impossible de récupérer la météo");
        }

        const reslonglat = await reqlonglat.json()

        let codeMeteo = reslonglat.current_weather.weathercode;
        let description = weatherDescriptions[codeMeteo];
        let temperature = reslonglat.current_weather.temperature;

    
    const laMeteo = new Weather(nomVille, temperature, description, longitude, latitude);
    dernierMeteo = laMeteo;  

    afficherMeteo(laMeteo)
    btnfavoris()
        
    } catch(error){
    alert(error.message);
    console.error(error);
}

    
}
 




function afficherMeteo(laMeteo){

    document.getElementById("resultat").innerHTML = `
    <div class="city-row">
        <div>
              <h2 id="city">${laMeteo.nom}</h2>
            <span class="weather-badge">En direct</span>     
        </div>
          
          <p id="temp">Température:${laMeteo.getTemperature()}</p>
          <p id="desc">${laMeteo.description}</p>
        <div>
           <p id="coord">${laMeteo.getCoordonnees()}</p>
        </div>
          
    </div>`;
}


function btnfavoris(){
    const divfavoris = document.getElementById ("fav")
    divfavoris.innerHTML = ""

    const bouton = document.createElement('button')
    bouton.textContent = "Ajouter aux favoris";
    bouton.onclick = function (){
        addFavoris(dernierMeteo)
    }

    divfavoris.appendChild(bouton)



    
}

function addFavoris(laMeteo){
    if(!laMeteo){
        return
    }

    let lesFavs = JSON.parse(localStorage.getItem("favoris")) || [];

    const favexist = lesFavs.some(fav => fav.nom === laMeteo.nom);
     
    if(favexist){
        alert ("Cette ville est déjà dans votre favoris")
    } else{
           lesFavs.push(laMeteo)
           localStorage.setItem("favoris", JSON.stringify(lesFavs));
           displayfav();
           alert(`${laMeteo.nom} est ajouter dans le favoris`);
    }

}


function displayfav(){
        let lesFavs = JSON.parse(localStorage.getItem("favoris")) || [];
        const divfavoris = document.getElementById ("fav")
        divfavoris.innerHTML = " ";

   lesFavs.forEach((fav, index) => {
        const divFav = document.createElement("div");
        
        let p = document.createElement("span");
        p.textContent = `${fav.nom} : ${fav.temperature} °C `;

        const btnDel = document.createElement("button");
        btnDel.textContent = "Supprimer";

        btnDel.onclick = function() {
            lesFavs.splice(index, 1);
            localStorage.setItem("favoris", JSON.stringify(lesFavs));
            displayfav();
        };

       const btnSee = document.createElement("button");
        btnSee.textContent = "Voir";

       btnSee.onclick = function() {
            const meteo = new Weather(
                fav.nom,
                fav.temperature,
                fav.description,
                fav.longitude,
                fav.latitude
            );

            afficherMeteo(meteo);
        };
            

        divFav.appendChild(p);
        divFav.appendChild(btnDel);
        divfavoris.appendChild(divFav);
        divFav.appendChild(btnSee);
    });
}


window.onload = function() {
    displayfav();
}

