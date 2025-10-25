const API_KEY = "cb8c54e009f74bf186d31571175cebaf";

function getCoordinates() {
    return new Promise((resolve, reject) => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                    let coordinates = [position.coords.latitude, position.coords.longitude];
                    resolve(coordinates);
                },
                (error) => {
                    reject(error);
                }
            );
        } else {
            reject(new Error("Geolocation is not supported by this browser."));
        }
    });
}

async function getCurrentLocationDetails() {
    try {
        const [lat, lon] = await getCoordinates();
        const response = await fetch(`https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&format=json&apiKey=${API_KEY}`);
        const result = await response.json();

        document.getElementById('name').innerHTML += result.results[0].timezone.name;
        document.getElementById('lat').innerHTML += lat;
        document.getElementById('lon').innerHTML += lon;
        document.getElementById('std').innerHTML += result.results[0].timezone.offset_STD;
        document.getElementById('std-seconds').innerHTML += result.results[0].timezone.offset_STD_seconds;
        document.getElementById('dst').innerHTML += result.results[0].timezone.offset_DST;
        document.getElementById('dst-seconds').innerHTML += result.results[0].timezone.offset_DST_seconds;
        document.getElementById('country').innerHTML += result.results[0].country;
        document.getElementById('postcode').innerHTML += result.results[0].postcode;
        document.getElementById('city').innerHTML += (result.results[0].city !== undefined && result.results[0].city) || result.results[0].state_district;
    } catch(error) {
        console.log(error);
    }   
}

window.addEventListener('load', getCurrentLocationDetails());

document.getElementById('submit').addEventListener('click', () => {
    const address = document.getElementById('address').value;
    const resultContainer = document.getElementById('result-container');
    
    document.getElementById('no-address').style.display = "none";
    resultContainer.style.display = "none";
    document.getElementById('invalid-address').style.display = "none";

    if(address.trim() === "") {
        document.getElementById('no-address').style.display = "block";
    } else {
        fetch(`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&apiKey=${API_KEY}`)
        .then((response) => {
            return response.json();
        })
        .then((result) => {
            console.log(result.features[0]);
            document.getElementById('address-details').innerHTML = 
            `<p>Name of Time Zone: ${result.features[0].properties.timezone.name}</p>
            <div class="coordinates">
                <pre class="width50">Lat: ${result.features[0].properties.lat}</pre>
                <pre class="width50">Long: ${result.features[0].properties.lon}</pre>
            </div>
            <p>Offset STD: ${result.features[0].properties.timezone.offset_STD}</p>
            <p>Offset STD Seconds: ${result.features[0].properties.timezone.offset_STD_seconds}</p>
            <p>Offset DST: ${result.features[0].properties.timezone.offset_DST}</p>
            <p>Offset DST Seconds: ${result.features[0].properties.timezone.offset_DST_seconds}</p>
            <p>Country: ${result.features[0].properties.country}</p>
            <p>Postcode: ${result.features[0].properties.postcode}</p>
            <p>City: ${result.features[0].properties.city}</p>`;
            resultContainer.style.display = "block";
        })
        .catch((error) => {
            document.getElementById('invalid-address').style.display = "block";
            console.log(error);
        });
    }
});